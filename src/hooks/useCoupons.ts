import { useState, useEffect, useCallback } from 'react';
import {
  getCoupons,
  addCoupon as addCouponFirebase,
  updateCoupon as updateCouponFirebase,
  deleteCoupon as deleteCouponFirebase,
} from '@/services/firebaseService';
import type { Coupon } from '@/types';

export function useCoupons() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load coupons from Firebase
  useEffect(() => {
    const loadCoupons = async () => {
      try {
        setLoading(true);
        const firebaseCoupons = await getCoupons();
        setCoupons(firebaseCoupons);
      } catch (error) {
        console.error('Error loading coupons:', error);
        setCoupons([]);
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    };

    loadCoupons();
  }, []);

  const addCoupon = useCallback(async (coupon: Omit<Coupon, 'id' | 'usageCount'>) => {
    try {
      const newCoupon = {
        ...coupon,
        usageCount: 0,
      };
      const createdCoupon = await addCouponFirebase(newCoupon);
      setCoupons(prev => [...prev, createdCoupon]);
      return createdCoupon;
    } catch (error) {
      console.error('Error adding coupon:', error);
      throw error;
    }
  }, []);

  const updateCoupon = useCallback(async (id: string, updates: Partial<Coupon>) => {
    try {
      await updateCouponFirebase(id, updates);
      setCoupons(prev =>
        prev.map(c => (c.id === id ? { ...c, ...updates } : c))
      );
    } catch (error) {
      console.error('Error updating coupon:', error);
      throw error;
    }
  }, []);

  const deleteCoupon = useCallback(async (id: string) => {
    try {
      await deleteCouponFirebase(id);
      setCoupons(prev => prev.filter(c => c.id !== id));
    } catch (error) {
      console.error('Error deleting coupon:', error);
      throw error;
    }
  }, []);

  const validateCoupon = useCallback((code: string, subtotal: number): { valid: boolean; discount: number; discountType: 'percentage' | 'fixed' | null; message?: string } => {
    const coupon = coupons.find(c => c.code.toLowerCase() === code.toLowerCase() && c.active);
    
    if (!coupon) {
      return { valid: false, discount: 0, discountType: null, message: 'Cupón no encontrado' };
    }

    const now = new Date();
    const validFrom = new Date(coupon.validFrom);
    const validUntil = new Date(coupon.validUntil);
    
    // Check if coupon is not yet valid
    if (now < validFrom) {
      return { valid: false, discount: 0, discountType: null, message: `Cupón válido desde: ${validFrom.toLocaleDateString('es-PA')}` };
    }
    
    if (now > validUntil) {
      return { valid: false, discount: 0, discountType: null, message: 'Cupón expirado' };
    }

    if (coupon.usageLimit > 0 && coupon.usageCount >= coupon.usageLimit) {
      return { valid: false, discount: 0, discountType: null, message: 'Cupón agotado' };
    }

    if (subtotal < coupon.minPurchase) {
      return { valid: false, discount: 0, discountType: null, message: `Mínimo de compra: $${coupon.minPurchase}` };
    }

    return { valid: true, discount: coupon.discount, discountType: coupon.discountType };
  }, [coupons]);

  const useCoupon = useCallback(async (code: string) => {
    try {
      const coupon = coupons.find(c => c.code.toLowerCase() === code.toLowerCase());
      if (coupon) {
        const newUsageCount = coupon.usageCount + 1;
        await updateCouponFirebase(coupon.id, { usageCount: newUsageCount });
        setCoupons(prev =>
          prev.map(c =>
            c.code.toLowerCase() === code.toLowerCase()
              ? { ...c, usageCount: newUsageCount }
              : c
          )
        );
      }
    } catch (error) {
      console.error('Error using coupon:', error);
      throw error;
    }
  }, [coupons]);

  return {
    coupons,
    initialized,
    loading,
    addCoupon,
    updateCoupon,
    deleteCoupon,
    validateCoupon,
    useCoupon,
  };
}
