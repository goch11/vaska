import { useState, useEffect, useCallback } from 'react';
import {
  getInvoices,
  createInvoice as createInvoiceFirebase,
  updateInvoiceStatus as updateInvoiceStatusFirebase,
  deleteInvoice as deleteInvoiceFirebase,
} from '@/services/firebaseService';
import type { Invoice, CartItem } from '@/types';

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load invoices from Firebase
  useEffect(() => {
    const loadInvoices = async () => {
      try {
        setLoading(true);
        const firebaseInvoices = await getInvoices();
        setInvoices(firebaseInvoices);
      } catch (error) {
        console.error('Error loading invoices:', error);
        setInvoices([]);
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    };

    loadInvoices();
  }, []);

  const generateOrderNumber = useCallback(() => {
    const date = new Date();
    const prefix = 'VASKA';
    const timestamp = date.getTime().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}-${timestamp}-${random}`;
  }, []);

  const createInvoice = useCallback(async (data: {
    customerName: string;
    customerPhone: string;
    customerAddress: string;
    items: CartItem[];
    subtotal: number;
    discount: number;
    deliveryFee: number;
    total: number;
    couponCode?: string;
    paymentMethod: 'cash' | 'card' | 'transfer';
    notes?: string;
    source?: 'web' | 'mobile';
  }): Promise<Invoice> => {
    try {
      const now = new Date().toISOString();
      const newInvoiceData = {
        orderNumber: generateOrderNumber(),
        ...data,
        status: 'pending' as const,
        source: data.source || 'web' as const,
        createdAt: now,
        updatedAt: now,
      };
      const createdInvoice = await createInvoiceFirebase(newInvoiceData);
      setInvoices(prev => [createdInvoice, ...prev]);
      return createdInvoice;
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  }, [generateOrderNumber]);

  const updateInvoiceStatus = useCallback(async (id: string, status: Invoice['status']) => {
    try {
      await updateInvoiceStatusFirebase(id, status);
      setInvoices(prev =>
        prev.map(inv =>
          inv.id === id
            ? { ...inv, status, updatedAt: new Date().toISOString() }
            : inv
        )
      );
    } catch (error) {
      console.error('Error updating invoice status:', error);
      throw error;
    }
  }, []);

  const deleteInvoice = useCallback(async (id: string) => {
    try {
      await deleteInvoiceFirebase(id);
      setInvoices(prev => prev.filter(inv => inv.id !== id));
    } catch (error) {
      console.error('Error deleting invoice:', error);
      throw error;
    }
  }, []);

  const getInvoiceById = useCallback((id: string) => {
    return invoices.find(inv => inv.id === id);
  }, [invoices]);

  const getInvoicesByStatus = useCallback((status: Invoice['status']) => {
    return invoices.filter(inv => inv.status === status);
  }, [invoices]);

  const getTodayInvoices = useCallback(() => {
    const today = new Date().toDateString();
    return invoices.filter(inv => new Date(inv.createdAt).toDateString() === today);
  }, [invoices]);

  const getDailySales = useCallback(() => {
    const sales: Record<string, number> = {};
    invoices.forEach(inv => {
      if (inv.status !== 'cancelled') {
        const date = new Date(inv.createdAt).toDateString();
        sales[date] = (sales[date] || 0) + inv.total;
      }
    });
    return sales;
  }, [invoices]);

  const getMonthlySales = useCallback(() => {
    const sales: Record<string, number> = {};
    invoices.forEach(inv => {
      if (inv.status !== 'cancelled') {
        const date = new Date(inv.createdAt);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        sales[monthKey] = (sales[monthKey] || 0) + inv.total;
      }
    });
    return sales;
  }, [invoices]);

  return {
    invoices,
    initialized,
    loading,
    createInvoice,
    updateInvoiceStatus,
    deleteInvoice,
    getInvoiceById,
    getInvoicesByStatus,
    getTodayInvoices,
    getDailySales,
    getMonthlySales,
  };
}
