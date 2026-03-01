import { useState, useEffect, useCallback } from 'react';
import {
  getProducts,
  addProduct as addProductFirebase,
  updateProduct as updateProductFirebase,
  deleteProduct as deleteProductFirebase,
  uploadProductImage,
  initializeDefaultData,
} from '@/services/firebaseService';
import type { Product } from '@/types';

// Precios especiales para Tarta Vasca Clásica
const VASCA_CLASICA_SIZES = [
  { id: 's1', name: '4 pulgadas', price: 7.99, servings: '1-2 personas' },
  { id: 's2', name: '6 pulgadas', price: 21.99, servings: '3-4 personas' },
  { id: 's3', name: '8 pulgadas', price: 32.99, servings: '5-6 personas' },
  { id: 's4', name: '10 pulgadas', price: 49.99, servings: '7-8 personas' },
];

// Precios estándar para otros productos
const STANDARD_SIZES = [
  { id: 's1', name: '4 pulgadas', price: 9.95, servings: '1-2 personas' },
  { id: 's2', name: '6 pulgadas', price: 24.95, servings: '3-4 personas' },
  { id: 's3', name: '8 pulgadas', price: 39.95, servings: '5-6 personas' },
  { id: 's4', name: '10 pulgadas', price: 59.95, servings: '7-8 personas' },
];

// URLs de imágenes locales (fallback si Firebase no está disponible)
const IMAGE_BASE_URL = '/images/products';

// Productos con imágenes asignadas - ORDEN CORRECTO:
// 1. Tarta de Temporada
// 2. Tarta Vasca Clásica
// 3. Vasca Lotus Biscoff
// 4. Vasca Pistacho
// 5. Vasca Brownie
// 6. Vasca Lemon Blueberry
const defaultProducts: Product[] = [
  {
    id: 'temporada',
    name: 'Tarta de Temporada',
    description: '3 Tartas Vascas Clásicas de 4 pulgadas por solo $20. La promoción perfecta para compartir con amigos y familia.',
    images: [
      `${IMAGE_BASE_URL}/temporada-1.png`,
      `${IMAGE_BASE_URL}/temporada-2.jpg`,
      `${IMAGE_BASE_URL}/temporada-3.jpg`,
    ],
    sizes: [
      { id: 's1', name: '3 Tartas 4 pulgadas', price: 20.00, servings: '6-9 personas' },
    ],
    category: 'special',
    isPromo: true,
    promoPrice: 20.00,
    promoDescription: '3 Tartas Vascas Clásicas de 4 pulgadas',
    active: true,
  },
  {
    id: 'clasica',
    name: 'Tarta Vasca Clásica',
    description: 'Nuestra clásica tarta vasca de queso, horneada a alta temperatura para lograr su exterior caramelizado y su centro cremoso y suave. Sabor intenso a queso, textura sedosa y ese toque tostado que la hace simplemente perfecta. Un clásico que nunca falla.',
    images: [
      `${IMAGE_BASE_URL}/clasica-1.jpeg`,
      `${IMAGE_BASE_URL}/clasica-2.jpeg`,
      `${IMAGE_BASE_URL}/clasica-3.png`,
    ],
    sizes: VASCA_CLASICA_SIZES,
    category: 'traditional',
    active: true,
  },
  {
    id: 'lotus',
    name: 'Vasca Lotus Biscoff',
    description: 'Una combinación adictiva. Base cremosa de tarta vasca fusionada con la suavidad especiada de Lotus Biscoff, coronada con crema y trocitos de galleta caramelizada. Dulce, cremosa y con el balance perfecto entre intensidad y suavidad.',
    images: [
      `${IMAGE_BASE_URL}/lotus-1.jpeg`,
      `${IMAGE_BASE_URL}/lotus-2.jpeg`,
      `${IMAGE_BASE_URL}/lotus-3.jpeg`,
    ],
    sizes: STANDARD_SIZES,
    category: 'special',
    active: true,
  },
  {
    id: 'pistacho',
    name: 'Vasca Pistacho',
    description: 'Elegante y diferente. Cremosa tarta vasca infusionada con pistacho natural, de sabor delicado pero profundo. Cada bocado es suave, ligeramente tostado por fuera y con un corazón cremoso que resalta el sabor auténtico del pistacho.',
    images: [
      `${IMAGE_BASE_URL}/pistacho-1.jpeg`,
      `${IMAGE_BASE_URL}/pistacho-2.jpeg`,
      `${IMAGE_BASE_URL}/pistacho-3.jpeg`,
    ],
    sizes: STANDARD_SIZES,
    category: 'special',
    active: true,
  },
  {
    id: 'brownie',
    name: 'Vasca Brownie',
    description: 'La mezcla perfecta entre dos mundos. Base intensa de brownie de chocolate húmedo y fudgy, cubierta con una capa cremosa de tarta de queso horneada al estilo vasco. Densa, cremosa y absolutamente irresistible.',
    images: [
      `${IMAGE_BASE_URL}/brownie-1.jpeg`,
      `${IMAGE_BASE_URL}/brownie-2.jpg`,
    ],
    sizes: [
      { id: 's1', name: '4 pulgadas', price: 9.95, servings: '1-2 personas' },
      { id: 's2', name: '6 pulgadas', price: 24.95, servings: '3-4 personas' },
      { id: 's3', name: '8 pulgadas', price: 39.95, servings: '5-6 personas' },
      { id: 's4', name: '10 pulgadas', price: 59.95, servings: '7-8 personas' },
      { id: 's5', name: 'Barra Brownie 500 gramos', price: 12.95, servings: '2 personas, 500g' },
    ],
    category: 'special',
    active: true,
  },
  {
    id: 'lemon',
    name: 'Vasca Lemon Blueberry',
    description: 'Fresca y vibrante. La cremosidad clásica de nuestra tarta vasca combinada con el toque cítrico del limón y el contraste dulce-ácido del blueberry. Refrescante, equilibrada y perfecta para quienes aman los sabores frutales.',
    images: [
      `${IMAGE_BASE_URL}/lemon-1.jpeg`,
    ],
    sizes: STANDARD_SIZES,
    category: 'special',
    active: true,
  },
];

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load products from Firebase
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        // Initialize default data if needed
        await initializeDefaultData(defaultProducts);
        
        // Get products from Firebase
        const firebaseProducts = await getProducts();
        
        if (firebaseProducts.length > 0) {
          setProducts(firebaseProducts);
        } else {
          setProducts(defaultProducts);
        }
      } catch (error) {
        console.error('Error loading products:', error);
        setProducts(defaultProducts);
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    };

    loadProducts();
  }, []);

  const addProduct = useCallback(async (product: Omit<Product, 'id'>) => {
    try {
      const newProduct = await addProductFirebase(product);
      setProducts(prev => [...prev, newProduct]);
      return newProduct;
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  }, []);

  const updateProduct = useCallback(async (id: string, updates: Partial<Product>) => {
    try {
      await updateProductFirebase(id, updates);
      setProducts(prev =>
        prev.map(p => (p.id === id ? { ...p, ...updates } : p))
      );
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  }, []);

  const deleteProduct = useCallback(async (id: string) => {
    try {
      await deleteProductFirebase(id);
      setProducts(prev => prev.filter(p => p.id !== id));
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  }, []);

  const reorderProductImages = useCallback(async (productId: string, images: string[]) => {
    try {
      await updateProductFirebase(productId, { images });
      setProducts(prev =>
        prev.map(p => (p.id === productId ? { ...p, images } : p))
      );
    } catch (error) {
      console.error('Error reordering images:', error);
      throw error;
    }
  }, []);

  const addProductImage = useCallback(async (productId: string, file: File) => {
    try {
      const imageUrl = await uploadProductImage(productId, file);
      const product = products.find(p => p.id === productId);
      if (product) {
        const newImages = [...product.images, imageUrl];
        await updateProductFirebase(productId, { images: newImages });
        setProducts(prev =>
          prev.map(p => (p.id === productId ? { ...p, images: newImages } : p))
        );
      }
      return imageUrl;
    } catch (error) {
      console.error('Error adding product image:', error);
      throw error;
    }
  }, [products]);

  const removeProductImage = useCallback(async (productId: string, imageIndex: number) => {
    try {
      const product = products.find(p => p.id === productId);
      if (product) {
        const newImages = product.images.filter((_, i) => i !== imageIndex);
        await updateProductFirebase(productId, { images: newImages });
        setProducts(prev =>
          prev.map(p => (p.id === productId ? { ...p, images: newImages } : p))
        );
      }
    } catch (error) {
      console.error('Error removing product image:', error);
      throw error;
    }
  }, [products]);

  const getActiveProducts = useCallback(() => {
    return products.filter(p => p.active);
  }, [products]);

  return {
    products,
    initialized,
    loading,
    addProduct,
    updateProduct,
    deleteProduct,
    reorderProductImages,
    addProductImage,
    removeProductImage,
    getActiveProducts,
  };
}
