import { Minus, Plus, ShoppingBag, ArrowLeft, Trash2, MapPin, Store } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import type { Cart, CartItem } from '@/types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Cart;
  onUpdateQuantity: (productId: string, sizeId: string, quantity: number) => void;
  onRemoveItem: (productId: string, sizeId: string) => void;
  onCheckout: () => void;
  onOpenDeliveryMap?: () => void;
  subtotal: number;
  deliveryFee: number;
  total: number;
  itemCount: number;
  calculatedDelivery?: { distance: number; price: number; address: string } | null;
  deliveryType?: 'delivery' | 'pickup';
  onDeliveryTypeChange?: (type: 'delivery' | 'pickup') => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
  onOpenDeliveryMap,
  subtotal,
  itemCount,
  calculatedDelivery,
  deliveryType = 'delivery',
  onDeliveryTypeChange,
}: CartDrawerProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-lg font-semibold flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" />
              Tu Carrito ({itemCount})
            </SheetTitle>
          </div>
        </SheetHeader>

        {cart.items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <ShoppingBag className="w-16 h-16 text-gray-300 mb-4" />
            <p className="text-gray-500 mb-2">Tu carrito está vacío</p>
            <p className="text-gray-400 text-sm">Agrega productos para comenzar tu pedido</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-auto p-6 space-y-4">
              {cart.items.map((item, index) => (
                <CartItemRow
                  key={`${item.productId}-${item.sizeId}`}
                  item={item}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                  isLast={index === cart.items.length - 1}
                />
              ))}
            </div>

            <div className="border-t border-gray-200 p-6 space-y-4 bg-gray-50">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                {calculatedDelivery && (
                  <div className="flex justify-between text-blue-600">
                    <span>Delivery ({calculatedDelivery.distance.toFixed(2)} km)</span>
                    <span>${calculatedDelivery.price.toFixed(2)}</span>
                  </div>
                )}
                {cart.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>
                      Descuento 
                      {cart.discountType === 'percentage' 
                        ? `(${cart.discount}%)` 
                        : `($${cart.discount})`
                      }
                      {cart.couponCode && ` - ${cart.couponCode}`}
                    </span>
                    <span>-
                      {cart.discountType === 'percentage' 
                        ? (subtotal * cart.discount / 100).toFixed(2)
                        : Math.min(cart.discount, subtotal).toFixed(2)
                      }
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-lg font-semibold pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>${(
                    subtotal + 
                    (deliveryType === 'delivery' ? (calculatedDelivery?.price || 0) : 0) - 
                    (cart.discountType === 'percentage' 
                      ? (subtotal * cart.discount / 100)
                      : Math.min(cart.discount, subtotal)
                    )
                  ).toFixed(2)}</span>
                </div>
                {deliveryType === 'delivery' && !calculatedDelivery && (
                  <p className="text-xs text-gray-500 text-center pt-1">
                    Calcula el costo de delivery con el mapa
                  </p>
                )}
              </div>

              {/* Delivery Type Selection */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Tipo de entrega</Label>
                <RadioGroup
                  value={deliveryType}
                  onValueChange={(v) => onDeliveryTypeChange?.(v as 'delivery' | 'pickup')}
                  className="space-y-2"
                >
                  <div className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <RadioGroupItem value="delivery" id="delivery" />
                    <Label htmlFor="delivery" className="flex items-center gap-2 cursor-pointer flex-1">
                      <MapPin className="w-4 h-4 text-blue-600" />
                      Delivery
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <RadioGroupItem value="pickup" id="pickup" />
                    <Label htmlFor="pickup" className="flex items-center gap-2 cursor-pointer flex-1">
                      <Store className="w-4 h-4 text-amber-600" />
                      🛍️ Recoger en Centro Comercial Cárdenas (Sin costo de envío)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Pickup Address */}
              {deliveryType === 'pickup' && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800 mb-2">
                    <strong>📍 Dirección de recogida:</strong><br />
                    Centro Comercial Cárdenas<br />
                    Vía Ciudad del Saber, Ancón
                  </p>
                  <a
                    href="https://maps.google.com/?q=XCPG%2B323%2C+Panam%C3%A1%2C+Provincia+de+Panam%C3%A1"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm underline"
                  >
                    <MapPin className="w-3 h-3" />
                    Ver en Google Maps
                  </a>
                </div>
              )}

              {/* Delivery Map Button */}
              {onOpenDeliveryMap && deliveryType === 'delivery' && (
                <Button
                  onClick={onOpenDeliveryMap}
                  variant="outline"
                  className="w-full border-blue-300 text-blue-700 hover:bg-blue-50 py-3 h-auto rounded-md font-medium flex items-center justify-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  {calculatedDelivery ? 'Cambiar ubicación de delivery' : 'Calcular costo de delivery'}
                </Button>
              )}

              <div className="space-y-2">
                <Button
                  onClick={onCheckout}
                  className="w-full bg-black hover:bg-gray-800 text-white py-3 h-auto rounded-md font-medium"
                  disabled={deliveryType === 'delivery' && !calculatedDelivery}
                >
                  {deliveryType === 'delivery' && !calculatedDelivery 
                    ? 'Calcula el delivery primero' 
                    : 'Siguiente'}
                </Button>
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="w-full border-gray-300 hover:bg-gray-100 py-3 h-auto rounded-md font-medium flex items-center justify-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Seguir comprando
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (productId: string, sizeId: string, quantity: number) => void;
  onRemove: (productId: string, sizeId: string) => void;
  isLast: boolean;
}

function CartItemRow({ item, onUpdateQuantity, onRemove, isLast }: CartItemRowProps) {
  return (
    <div className={`flex gap-4 pb-4 ${!isLast ? 'border-b border-gray-100' : ''}`}>
      <img
        src={item.image}
        alt={item.productName}
        className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="font-medium text-black truncate">{item.productName}</h4>
            <p className="text-sm text-gray-500">{item.sizeName}</p>
          </div>
          <button
            onClick={() => onRemove(item.productId, item.sizeId)}
            className="text-gray-400 hover:text-red-500 transition-colors p-1"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center border border-gray-300 rounded-md">
            <button
              onClick={() => onUpdateQuantity(item.productId, item.sizeId, item.quantity - 1)}
              className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.productId, item.sizeId, item.quantity + 1)}
              className="w-7 h-7 flex items-center justify-center hover:bg-gray-100 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
          <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
