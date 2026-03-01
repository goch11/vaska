import {
  collection,
  doc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  Timestamp,
  setDoc,
} from 'firebase/firestore';
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { db, storage } from '@/config/firebase';
import type { Product, User, Invoice, Coupon } from '@/types';

// Products
export async function getProducts(): Promise<Product[]> {
  try {
    const productsRef = collection(db, 'products');
    const q = query(productsRef, orderBy('name'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Product[];
  } catch (error) {
    console.error('Error getting products:', error);
    return [];
  }
}

export async function addProduct(product: Omit<Product, 'id'>): Promise<Product> {
  try {
    const productsRef = collection(db, 'products');
    const docRef = await addDoc(productsRef, {
      ...product,
      createdAt: Timestamp.now(),
    });
    
    return {
      id: docRef.id,
      ...product,
    };
  } catch (error) {
    console.error('Error adding product:', error);
    throw error;
  }
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<void> {
  try {
    const productRef = doc(db, 'products', id);
    await updateDoc(productRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
}

export async function deleteProduct(id: string): Promise<void> {
  try {
    const productRef = doc(db, 'products', id);
    await deleteDoc(productRef);
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
}

// Users
export async function getUsers(): Promise<User[]> {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('name'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as User[];
  } catch (error) {
    console.error('Error getting users:', error);
    return [];
  }
}

export async function getUserByPhone(phone: string): Promise<User | null> {
  try {
    const users = await getUsers();
    return users.find(u => u.phone === phone) || null;
  } catch (error) {
    console.error('Error getting user by phone:', error);
    return null;
  }
}

export async function addUser(user: Omit<User, 'id'>): Promise<User> {
  try {
    const usersRef = collection(db, 'users');
    const docRef = await addDoc(usersRef, {
      ...user,
      createdAt: Timestamp.now(),
    });
    
    return {
      id: docRef.id,
      ...user,
    };
  } catch (error) {
    console.error('Error adding user:', error);
    throw error;
  }
}

export async function updateUser(id: string, updates: Partial<User>): Promise<void> {
  try {
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

export async function deleteUser(id: string): Promise<void> {
  try {
    const userRef = doc(db, 'users', id);
    await deleteDoc(userRef);
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
}

// Invoices
export async function getInvoices(): Promise<Invoice[]> {
  try {
    const invoicesRef = collection(db, 'invoices');
    const q = query(invoicesRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Invoice[];
  } catch (error) {
    console.error('Error getting invoices:', error);
    return [];
  }
}

export async function createInvoice(invoice: Omit<Invoice, 'id'>): Promise<Invoice> {
  try {
    const invoicesRef = collection(db, 'invoices');
    const docRef = await addDoc(invoicesRef, {
      ...invoice,
      createdAt: Timestamp.now(),
    });
    
    return {
      id: docRef.id,
      ...invoice,
    };
  } catch (error) {
    console.error('Error creating invoice:', error);
    throw error;
  }
}

export async function updateInvoiceStatus(id: string, status: string): Promise<void> {
  try {
    const invoiceRef = doc(db, 'invoices', id);
    await updateDoc(invoiceRef, {
      status,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating invoice status:', error);
    throw error;
  }
}

export async function deleteInvoice(id: string): Promise<void> {
  try {
    const invoiceRef = doc(db, 'invoices', id);
    await deleteDoc(invoiceRef);
  } catch (error) {
    console.error('Error deleting invoice:', error);
    throw error;
  }
}

// Coupons
export async function getCoupons(): Promise<Coupon[]> {
  try {
    const couponsRef = collection(db, 'coupons');
    const q = query(couponsRef, orderBy('code'));
    const snapshot = await getDocs(q);
    
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Coupon[];
  } catch (error) {
    console.error('Error getting coupons:', error);
    return [];
  }
}

export async function addCoupon(coupon: Omit<Coupon, 'id'>): Promise<Coupon> {
  try {
    const couponsRef = collection(db, 'coupons');
    const docRef = await addDoc(couponsRef, {
      ...coupon,
      createdAt: Timestamp.now(),
    });
    
    return {
      id: docRef.id,
      ...coupon,
    };
  } catch (error) {
    console.error('Error adding coupon:', error);
    throw error;
  }
}

export async function updateCoupon(id: string, updates: Partial<Coupon>): Promise<void> {
  try {
    const couponRef = doc(db, 'coupons', id);
    await updateDoc(couponRef, {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating coupon:', error);
    throw error;
  }
}

export async function deleteCoupon(id: string): Promise<void> {
  try {
    const couponRef = doc(db, 'coupons', id);
    await deleteDoc(couponRef);
  } catch (error) {
    console.error('Error deleting coupon:', error);
    throw error;
  }
}

// Image Storage
export async function uploadProductImage(productId: string, file: File): Promise<string> {
  try {
    const timestamp = Date.now();
    const filename = `${timestamp}_${file.name}`;
    const storageRef = ref(storage, `products/${productId}/${filename}`);
    
    await uploadBytes(storageRef, file);
    const downloadURL = await getDownloadURL(storageRef);
    
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    throw error;
  }
}

export async function deleteProductImage(imageUrl: string): Promise<void> {
  try {
    const storageRef = ref(storage, imageUrl);
    await deleteObject(storageRef);
  } catch (error) {
    console.error('Error deleting image:', error);
  }
}

// Initialize default data - creates products with specific IDs
export async function initializeDefaultData(defaultProducts: Product[]): Promise<void> {
  try {
    const productsRef = collection(db, 'products');
    const snapshot = await getDocs(productsRef);
    
    if (snapshot.empty) {
      // Add default products if collection is empty
      for (const product of defaultProducts) {
        const productRef = doc(db, 'products', product.id);
        await setDoc(productRef, {
          ...product,
          createdAt: Timestamp.now(),
        });
      }
      console.log('Default products initialized');
    }
  } catch (error) {
    console.error('Error initializing default data:', error);
  }
}
