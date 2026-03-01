import { useState, useEffect, useCallback } from 'react';
import {
  getUsers,
  getUserByPhone,
  addUser as addUserFirebase,
  updateUser as updateUserFirebase,
  deleteUser as deleteUserFirebase,
} from '@/services/firebaseService';
import type { User } from '@/types';

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load users from Firebase
  useEffect(() => {
    const loadUsers = async () => {
      try {
        setLoading(true);
        const firebaseUsers = await getUsers();
        setUsers(firebaseUsers);
      } catch (error) {
        console.error('Error loading users:', error);
        setUsers([]);
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    };

    loadUsers();
  }, []);

  const addUser = useCallback(async (user: Omit<User, 'id' | 'registeredAt' | 'ordersCount' | 'stamps' | 'freeTartClaimed'>) => {
    try {
      const newUser: User = {
        ...user,
        id: '', // Will be set by Firebase
        registeredAt: new Date().toISOString(),
        ordersCount: 0,
        stamps: 0,
        freeTartClaimed: false,
      };
      const createdUser = await addUserFirebase(newUser);
      setUsers(prev => [...prev, createdUser]);
      return createdUser;
    } catch (error) {
      console.error('Error adding user:', error);
      throw error;
    }
  }, []);

  const updateUser = useCallback(async (id: string, updates: Partial<User>) => {
    try {
      await updateUserFirebase(id, updates);
      setUsers(prev =>
        prev.map(u => (u.id === id ? { ...u, ...updates } : u))
      );
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }, []);

  const deleteUser = useCallback(async (id: string) => {
    try {
      await deleteUserFirebase(id);
      setUsers(prev => prev.filter(u => u.id !== id));
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }, []);

  const findUserByPhone = useCallback((phone: string) => {
    return users.find(u => u.phone === phone);
  }, [users]);

  const checkPhoneExists = useCallback(async (phone: string): Promise<boolean> => {
    try {
      const existingUser = await getUserByPhone(phone);
      return existingUser !== null;
    } catch (error) {
      console.error('Error checking phone:', error);
      return false;
    }
  }, []);

  const addStamp = useCallback(async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      if (user) {
        const newStamps = user.stamps + 1;
        await updateUserFirebase(userId, { stamps: newStamps });
        setUsers(prev =>
          prev.map(u => (u.id === userId ? { ...u, stamps: newStamps } : u))
        );
      }
    } catch (error) {
      console.error('Error adding stamp:', error);
      throw error;
    }
  }, [users]);

  const claimFreeTart = useCallback(async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      if (user && user.stamps >= 10) {
        await updateUserFirebase(userId, { stamps: 0, freeTartClaimed: false });
        setUsers(prev =>
          prev.map(u => (u.id === userId ? { ...u, stamps: 0, freeTartClaimed: false } : u))
        );
      }
    } catch (error) {
      console.error('Error claiming free tart:', error);
      throw error;
    }
  }, [users]);

  const incrementOrderCount = useCallback(async (userId: string) => {
    try {
      const user = users.find(u => u.id === userId);
      if (user) {
        const newCount = user.ordersCount + 1;
        await updateUserFirebase(userId, { ordersCount: newCount });
        setUsers(prev =>
          prev.map(u => (u.id === userId ? { ...u, ordersCount: newCount } : u))
        );
      }
    } catch (error) {
      console.error('Error incrementing order count:', error);
      throw error;
    }
  }, [users]);

  return {
    users,
    initialized,
    loading,
    addUser,
    updateUser,
    deleteUser,
    findUserByPhone,
    checkPhoneExists,
    addStamp,
    claimFreeTart,
    incrementOrderCount,
  };
}
