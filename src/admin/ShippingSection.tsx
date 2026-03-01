import { useState } from 'react';
import { Truck, DollarSign, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { SiteConfig } from '@/types';

interface ShippingSectionProps {
  config: SiteConfig;
  onUpdate: (updates: Partial<SiteConfig>) => void;
}

export function ShippingSection({ config, onUpdate }: ShippingSectionProps) {
  const [deliveryEnabled, setDeliveryEnabled] = useState(config.deliveryEnabled);
  const [deliveryFee, setDeliveryFee] = useState(config.deliveryFee);
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState(config.freeDeliveryThreshold);

  const handleSave = () => {
    onUpdate({ deliveryEnabled, deliveryFee, freeDeliveryThreshold });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Truck className="w-5 h-5" />Configuración de Envío</h3>
        <div className="space-y-6">
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium">Servicio de Delivery</p>
              <p className="text-sm text-gray-500">Activar o desactivar el servicio de entrega a domicilio</p>
            </div>
            <Switch checked={deliveryEnabled} onCheckedChange={setDeliveryEnabled} />
          </div>
          {deliveryEnabled && (
            <>
              <div>
                <Label className="flex items-center gap-2"><DollarSign className="w-4 h-4" />Costo de delivery ($)</Label>
                <Input type="number" step="0.01" value={deliveryFee} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDeliveryFee(parseFloat(e.target.value))} />
              </div>
              <div>
                <Label className="flex items-center gap-2"><Gift className="w-4 h-4" />Delivery gratis desde ($)</Label>
                <Input type="number" step="0.01" value={freeDeliveryThreshold} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFreeDeliveryThreshold(parseFloat(e.target.value))} />
                <p className="text-sm text-gray-500 mt-1">Los clientes con compras mayores a este monto no pagarán delivery</p>
              </div>
            </>
          )}
          <Button onClick={handleSave} className="bg-black hover:bg-gray-800">Guardar cambios</Button>
        </div>
      </div>
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium mb-2">Resumen actual:</h4>
        <ul className="space-y-1 text-sm text-gray-600">
          <li>Delivery: {config.deliveryEnabled ? 'Activado' : 'Desactivado'}</li>
          {config.deliveryEnabled && (<><li>Costo: ${config.deliveryFee.toFixed(2)}</li><li>Gratis desde: ${config.freeDeliveryThreshold.toFixed(2)}</li></>)}
        </ul>
      </div>
    </div>
  );
}
