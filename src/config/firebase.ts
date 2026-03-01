// Firebase Configuration - VASKA BAKING
// Actualizado con credenciales reales

import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
export const firebaseConfig = {
  apiKey: "AIzaSyAU9VD6ChL8Is_JmUIT8pJgTHk87Kr1fbg",
  authDomain: "vaska-baking.firebaseapp.com",
  projectId: "vaska-baking",
  storageBucket: "vaska-baking.firebasestorage.app",
  messagingSenderId: "110847888855",
  appId: "1:110847888855:web:d3b77130fd048169c18f92",
  measurementId: "G-TFLK6RYBDX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const analytics = getAnalytics(app);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;

// INSTRUCCIONES PARA FIREBASE CONSOLE:
//
// 1. Ve a https://console.firebase.google.com/project/vaska-baking
// 2. En el menú lateral, haz clic en "Firestore Database"
// 3. Haz clic en "Crear base de datos"
// 4. Selecciona "Iniciar en modo de prueba" y haz clic en "Siguiente"
// 5. Selecciona la ubicación "nam5 (us-central)" y haz clic en "Habilitar"
//
// Estructura de la base de datos (Firestore):
//
// /products/{productId}
//   - id: string
//   - name: string
//   - description: string
//   - images: string[]
//   - sizes: array [{id, name, price, servings}]
//   - category: 'traditional' | 'special'
//   - active: boolean
//   - isPromo: boolean
//
// /users/{userId}
//   - id: string
//   - name: string
//   - phone: string
//   - stamps: number
//   - orderCount: number
//   - createdAt: timestamp
//
// /invoices/{invoiceId}
//   - id: string
//   - orderNumber: string
//   - customerName: string
//   - customerPhone: string
//   - items: array
//   - total: number
//   - status: string
//   - source: 'web' | 'mobile'
//   - createdAt: timestamp
//
// /coupons/{couponId}
//   - id: string
//   - code: string
//   - discount: number
//   - discountType: 'percentage' | 'fixed'
//   - active: boolean
//   - validFrom: timestamp
//   - validUntil: timestamp
//
// COSTO: Firebase tiene plan gratuito (Spark) que incluye:
// - 50,000 lecturas/día
// - 20,000 escrituras/día
// - 1GB de almacenamiento
//
// Para más información: https://firebase.google.com/pricing
