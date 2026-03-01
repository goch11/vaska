import { useState } from 'react';
import { Plus, Edit2, Trash2, Percent, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Coupon } from '@/types';

interface CouponsSectionProps {
  coupons: Coupon[];
  onAdd: (coupon: Omit<Coupon, 'id' | 'usageCount'>) => void;
  onUpdate: (id: string, updates: Partial<Coupon>) => void;
  onDelete: (id: string) => void;
}

export function CouponsSection({ coupons, onAdd, onUpdate, onDelete }: CouponsSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);

  const handleSave = (coupon: Omit<Coupon, 'id' | 'usageCount'>) => {
    if (editingCoupon) {
      onUpdate(editingCoupon.id, coupon);
      setEditingCoupon(null);
    } else {
      onAdd(coupon);
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={() => setIsAdding(true)} className="bg-black hover:bg-gray-800"><Plus className="w-4 h-4 mr-2" />Agregar cupón</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map(coupon => (
          <div key={coupon.id} className="bg-white rounded-lg shadow overflow-hidden border">
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-lg">{coupon.code}</h3>
                  <div className="flex items-center gap-1 text-gray-500 text-sm">
                    {coupon.discountType === 'percentage' ? (<><Percent className="w-3 h-3" />{coupon.discount}% de descuento</>) : (<><DollarSign className="w-3 h-3" />${coupon.discount} de descuento</>)}
                  </div>
                </div>
                <Switch checked={coupon.active} onCheckedChange={(checked: boolean) => onUpdate(coupon.id, { active: checked })} />
              </div>
              <div className="space-y-1 text-sm text-gray-600 mb-4">
                <p>Compra mínima: ${coupon.minPurchase}</p>
                <p>Válido hasta: {new Date(coupon.validUntil).toLocaleDateString('es-PA')}</p>
                <p>Usos: {coupon.usageCount}/{coupon.usageLimit || '∞'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingCoupon(coupon)} className="flex-1 py-2 border rounded-lg hover:bg-gray-50 flex items-center justify-center gap-1"><Edit2 className="w-4 h-4" />Editar</button>
                <button onClick={() => onDelete(coupon.id)} className="flex-1 py-2 border rounded-lg hover:bg-red-50 text-red-500 flex items-center justify-center gap-1"><Trash2 className="w-4 h-4" />Eliminar</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <CouponDialog coupon={editingCoupon} isOpen={isAdding || !!editingCoupon} onClose={() => { setIsAdding(false); setEditingCoupon(null); }} onSave={handleSave} />
    </div>
  );
}

interface CouponDialogProps {
  coupon: Coupon | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (coupon: Omit<Coupon, 'id' | 'usageCount'>) => void;
}

function CouponDialog({ coupon, isOpen, onClose, onSave }: CouponDialogProps) {
  const today = new Date().toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    code: coupon?.code || '',
    discount: coupon?.discount || 10,
    discountType: coupon?.discountType || 'percentage' as 'percentage' | 'fixed',
    minPurchase: coupon?.minPurchase || 0,
    validFrom: coupon?.validFrom ? new Date(coupon.validFrom).toISOString().split('T')[0] : today,
    validUntil: coupon?.validUntil ? new Date(coupon.validUntil).toISOString().split('T')[0] : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    usageLimit: coupon?.usageLimit || 0,
    active: coupon?.active ?? true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ 
      ...formData, 
      validFrom: new Date(formData.validFrom).toISOString(),
      validUntil: new Date(formData.validUntil).toISOString() 
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader><DialogTitle>{coupon ? 'Editar cupón' : 'Agregar cupón'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>Código</Label><Input value={formData.code} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, code: e.target.value.toUpperCase() }))} placeholder="VASKA10" required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Descuento</Label><Input type="number" value={formData.discount} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, discount: parseFloat(e.target.value) }))} required /></div>
            <div><Label>Tipo</Label><Select value={formData.discountType} onValueChange={(v: string) => setFormData(prev => ({ ...prev, discountType: v as 'percentage' | 'fixed' }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="percentage">Porcentaje (%)</SelectItem><SelectItem value="fixed">Fijo ($)</SelectItem></SelectContent></Select></div>
          </div>
          <div><Label>Compra mínima ($)</Label><Input type="number" value={formData.minPurchase} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, minPurchase: parseFloat(e.target.value) }))} required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Válido desde</Label><Input type="date" value={formData.validFrom} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, validFrom: e.target.value }))} required /></div>
            <div><Label>Válido hasta</Label><Input type="date" value={formData.validUntil} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, validUntil: e.target.value }))} required /></div>
          </div>
          <div><Label>Límite de usos (0 = ilimitado)</Label><Input type="number" value={formData.usageLimit} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, usageLimit: parseInt(e.target.value) }))} /></div>
          <div className="flex items-center gap-2"><Switch checked={formData.active} onCheckedChange={(checked: boolean) => setFormData(prev => ({ ...prev, active: checked }))} /><Label>Activo</Label></div>
          <div className="flex gap-3 pt-4"><Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancelar</Button><Button type="submit" className="flex-1 bg-black hover:bg-gray-800">Guardar</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
