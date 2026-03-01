import { useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Product } from '@/types';

interface ProductsProps {
  products: Product[];
  onAddToCart: (product: Product, sizeId: string, quantity: number) => void;
  promoMessage?: string;
}

export function Products({ products, onAddToCart, promoMessage }: ProductsProps) {
  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-3xl sm:text-4xl font-bold text-center text-black mb-8">
          Nuestros Productos
        </h2>

        {/* Banner de publicidad entre título y productos */}
        {promoMessage && (
          <div className="mb-8 py-3 px-4 text-center text-sm bg-black text-white rounded-lg">
            <span className="font-medium">{promoMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map(product => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, sizeId: string, quantity: number) => void;
}

function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [selectedSizeId, setSelectedSizeId] = useState(product.sizes[0]?.id || '');
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const selectedSize = product.sizes.find(s => s.id === selectedSizeId);
  const price = selectedSize?.price || 0;
  const servings = selectedSize?.servings || '';

  const handlePrevImage = () => {
    setCurrentImageIndex(prev => 
      prev === 0 ? product.images.length - 1 : prev - 1
    );
  };

  const handleNextImage = () => {
    setCurrentImageIndex(prev => 
      prev === product.images.length - 1 ? 0 : prev + 1
    );
  };

  const handleAddToCart = () => {
    onAddToCart(product, selectedSizeId, quantity);
    setQuantity(1);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      {/* Top Section: Image + Text side by side on desktop, stacked on mobile */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
        {/* Image - 2:3 aspect ratio on all devices */}
        <div className="relative aspect-[2/3] bg-gray-100">
          {product.images.length > 0 ? (
            <>
              <img
                src={product.images[currentImageIndex]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-colors z-10"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-colors z-10"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
              {product.isPromo && (
                <div className="absolute top-3 left-3 bg-black text-white px-2 py-1 text-xs font-medium rounded z-10">
                  Especial
                </div>
              )}
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
              Sin imagen
            </div>
          )}
        </div>

        {/* Text content - Below image on mobile, right side on desktop */}
        <div className="p-4 sm:p-4 flex flex-col justify-center">
          <h3 className="text-lg sm:text-base font-bold text-black mb-2">{product.name}</h3>
          <p className="text-gray-600 text-sm leading-relaxed mb-3 text-justify">
            {product.description}
          </p>
          <p className="text-xl sm:text-lg font-bold text-black">${price.toFixed(2)}</p>
          {servings && (
            <p className="text-xs text-gray-500 mt-1">{servings}</p>
          )}
        </div>
      </div>

      {/* Bottom Section: Sizes, Quantity, Add to Cart */}
      <div className="p-4 border-t border-gray-100">
        {/* Size Selector */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tamaños:
          </label>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map(size => (
              <button
                key={size.id}
                onClick={() => setSelectedSizeId(size.id)}
                className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                  selectedSizeId === size.id
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
                }`}
              >
                {size.name}
              </button>
            ))}
          </div>
        </div>

        {/* Quantity and Add to Cart */}
        <div className="flex items-center gap-3">
          <div className="flex items-center border border-gray-300 rounded-md">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-10 text-center font-medium">{quantity}</span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <Button
            onClick={handleAddToCart}
            className="flex-1 bg-black hover:bg-gray-800 text-white py-3 h-auto rounded-md font-medium transition-colors"
          >
            Agregar
          </Button>
        </div>
      </div>
    </div>
  );
}
