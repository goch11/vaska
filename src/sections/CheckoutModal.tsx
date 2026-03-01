import { useState } from 'react';
import { Phone, User as UserIcon, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { Cart, User } from '@/types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Cart;
  subtotal: number;
  deliveryType: 'delivery' | 'pickup';
  calculatedDelivery: { distance: number; price: number; address: string } | null;
  onSubmit: (data: {
    name: string;
    phone: string;
    address: string;
    paymentMethod: 'cash' | 'card' | 'transfer';
    deliveryType: 'delivery' | 'pickup';
    notes: string;
  }) => void;
  onLookupUser: (phone: string) => User | undefined;
}

export function CheckoutModal({
  isOpen,
  onClose,
  cart,
  subtotal,
  deliveryType,
  calculatedDelivery,
  onSubmit,
  onLookupUser,
}: CheckoutModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    notes: '',
  });

  const handlePhoneBlur = () => {
    if (formData.phone) {
      const user = onLookupUser(formData.phone);
      if (user) {
        setFormData(prev => ({
          ...prev,
          name: user.name,
          address: user.address || '',
        }));
      }
    }
  };

  const handleSubmit = () => {
    onSubmit({
      ...formData,
      paymentMethod: 'transfer', // Default to transfer for Yappy
      deliveryType,
    });
    setFormData({
      name: '',
      phone: '',
      address: '',
      notes: '',
    });
  };

  const finalTotal = deliveryType === 'delivery' 
    ? subtotal + (calculatedDelivery?.price || 0) - (subtotal * cart.discount / 100)
    : subtotal - (subtotal * cart.discount / 100);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle>Información de entrega</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Delivery Type Summary */}
          <div className={`p-3 rounded-lg ${deliveryType === 'delivery' ? 'bg-blue-50 border border-blue-200' : 'bg-amber-50 border border-amber-200'}`}>
            <p className={`text-sm ${deliveryType === 'delivery' ? 'text-blue-800' : 'text-amber-800'}`}>
              <strong>{deliveryType === 'delivery' ? '🚚 Delivery' : '🛍️ Pickup'}</strong><br />
              {deliveryType === 'delivery' 
                ? `Distancia: ${calculatedDelivery?.distance.toFixed(2) || 0} km - Costo: $${calculatedDelivery?.price.toFixed(2) || 0}`
                : 'Centro Comercial Cárdenas, Vía Ciudad del Saber, Ancón'}
            </p>
          </div>

          {/* Name */}
          <div>
            <Label htmlFor="checkout-name" className="flex items-center gap-1 mb-2">
              <UserIcon className="w-4 h-4" />
              Nombre completo <span className="text-red-500">*</span>
            </Label>
            <Input
              id="checkout-name"
              placeholder="Tu nombre"
              value={formData.name}
              onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>

          {/* Phone */}
          <div>
            <Label htmlFor="checkout-phone" className="flex items-center gap-1 mb-2">
              <Phone className="w-4 h-4" />
              Número de WhatsApp <span className="text-red-500">*</span>
            </Label>
            <Input
              id="checkout-phone"
              type="tel"
              placeholder="6XXX-XXXX"
              value={formData.phone}
              onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              onBlur={handlePhoneBlur}
              required
            />
          </div>

          {/* Notes */}
          <div>
            <Label htmlFor="checkout-notes" className="flex items-center gap-1 mb-2">
              <MessageSquare className="w-4 h-4" />
              Notas adicionales
            </Label>
            <Textarea
              id="checkout-notes"
              placeholder="Instrucciones especiales, alergias, etc."
              value={formData.notes}
              onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            />
          </div>

          {/* Yappy Info Box */}
          <div 
            className="p-[15px] rounded-lg text-sm text-white flex items-start gap-3"
            style={{
              background: 'rgba(0, 100, 200, 0.6)',
              border: '2px solid #FFA500',
              borderRadius: '8px',
            }}
          >
            <span className="text-2xl flex-shrink-0">📱</span>
            <p>
              Búscanos en el directorio de YAPPY como <strong>Vaska Baking</strong> y envíanos tu comprobante una vez confirmemos tu pedido por whatsapp
            </p>
          </div>

          {/* Order Summary */}
          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {deliveryType === 'delivery' && calculatedDelivery && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery</span>
                <span>${calculatedDelivery.price.toFixed(2)}</span>
              </div>
            )}
            {cart.discount > 0 && (
              <div className="flex justify-between text-sm text-emerald-600">
                <span>Descuento ({cart.discount}%)</span>
                <span>-${(subtotal * cart.discount / 100).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-semibold pt-2 border-t">
              <span>Total</span>
              <span>${finalTotal.toFixed(2)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              disabled={!formData.name || !formData.phone}
            >
              Confirmar pedido
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
