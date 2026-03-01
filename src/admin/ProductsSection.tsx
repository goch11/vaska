import { useState, useRef } from 'react';
import { Search, Plus, Edit2, Trash2, Image as ImageIcon, X, Upload, ChevronLeft, ChevronRight, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import type { Product, ProductSize } from '@/types';

interface ProductsSectionProps {
  products: Product[];
  onUpdate: (id: string, updates: Partial<Product>) => void;
  onAdd: (product: Omit<Product, 'id'>) => void;
  onDelete: (id: string) => void;
}

export function ProductsSection({ products, onUpdate, onAdd, onDelete }: ProductsSectionProps) {
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<Partial<Product>>({});
  const [tempImages, setTempImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredProducts = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({ ...product });
    setTempImages([...product.images]);
  };

  const handleAdd = () => {
    setIsAdding(true);
    setFormData({
      name: '',
      description: '',
      images: [],
      sizes: [
        { id: '1', name: '4 pulgadas', price: 9.95, servings: '1-2 personas' },
        { id: '2', name: '6 pulgadas', price: 24.95, servings: '3-4 personas' },
        { id: '3', name: '8 pulgadas', price: 39.95, servings: '5-6 personas' },
        { id: '4', name: '10 pulgadas', price: 59.95, servings: '7-8 personas' },
      ],
      category: 'traditional',
      active: true,
    });
    setTempImages([]);
  };

  const handleSave = () => {
    const productData = { ...formData, images: tempImages } as Omit<Product, 'id'>;
    
    if (editingProduct) {
      onUpdate(editingProduct.id, productData);
      toast.success('Producto actualizado');
    } else if (isAdding) {
      onAdd(productData);
      toast.success('Producto agregado');
    }
    
    closeDialog();
  };

  const closeDialog = () => {
    setEditingProduct(null);
    setIsAdding(false);
    setFormData({});
    setTempImages([]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Limit to 3 images total
    const remainingSlots = 3 - tempImages.length;
    const filesToProcess = Math.min(files.length, remainingSlots);

    if (files.length > remainingSlots) {
      toast.warning(`Solo se pueden subir ${remainingSlots} imagen(es) más (máximo 3)`);
    }

    Array.from(files).slice(0, filesToProcess).forEach(file => {
      // Compress image before saving
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Max dimensions 800x800
        const maxSize = 800;
        let width = img.width;
        let height = img.height;

        if (width > height && width > maxSize) {
          height = (height * maxSize) / width;
          width = maxSize;
        } else if (height > maxSize) {
          width = (width * maxSize) / height;
          height = maxSize;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to JPEG with 0.8 quality
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setTempImages(prev => [...prev, compressedDataUrl]);
      };

      const reader = new FileReader();
      reader.onloadend = () => {
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setTempImages(prev => prev.filter((_, i) => i !== index));
  };

  const moveImage = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= tempImages.length) return;
    
    const newImages = [...tempImages];
    [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
    setTempImages(newImages);
  };

  const updateSize = (index: number, field: keyof ProductSize, value: string | number) => {
    const newSizes = [...(formData.sizes || [])];
    newSizes[index] = { ...newSizes[index], [field]: value };
    setFormData(prev => ({ ...prev, sizes: newSizes }));
  };

  const addSize = () => {
    setFormData(prev => ({
      ...prev,
      sizes: [...(prev.sizes || []), { id: Date.now().toString(), name: '', price: 0, servings: '' }]
    }));
  };

  const removeSize = (index: number) => {
    setFormData(prev => ({
      ...prev,
      sizes: prev.sizes?.filter((_, i) => i !== index)
    }));
  };

  const isEditing = editingProduct || isAdding;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Buscar productos..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="pl-10" 
          />
        </div>
        <Button onClick={handleAdd} className="bg-black hover:bg-gray-800">
          <Plus className="w-4 h-4 mr-2" />
          Agregar producto
        </Button>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map(product => (
          <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden border">
            {/* Image */}
            <div className="aspect-square bg-gray-100 relative">
              {product.images.length > 0 ? (
                <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <ImageIcon className="w-12 h-12" />
                </div>
              )}
              <div className="absolute top-2 right-2 flex gap-2">
                <button 
                  onClick={() => handleEdit(product)} 
                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow hover:bg-gray-100"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => onDelete(product.id)} 
                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow hover:bg-red-50 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {!product.active && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                  <span className="text-white font-bold">INACTIVO</span>
                </div>
              )}
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold">{product.name}</h3>
                <Switch 
                  checked={product.active} 
                  onCheckedChange={(checked) => onUpdate(product.id, { active: checked })} 
                />
              </div>
              <p className="text-sm text-gray-500 line-clamp-2 mb-3">{product.description}</p>
              <div className="flex flex-wrap gap-1 mb-3">
                {product.sizes.map(size => (
                  <Badge key={size.id} variant="secondary" className="text-xs">
                    {size.name}: ${size.price}
                  </Badge>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <ImageIcon className="w-3 h-3" />
                {product.images.length} imagen(es)
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit/Add Dialog */}
      <Dialog open={!!isEditing} onOpenChange={closeDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Editar Producto' : 'Agregar Producto'}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <Label>Nombre del producto</Label>
                <Input 
                  value={formData.name || ''} 
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: Tarta Vasca Tradicional"
                />
              </div>
              
              <div>
                <Label>Descripción</Label>
                <textarea 
                  value={formData.description || ''} 
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descripción del producto..."
                  className="w-full min-h-[80px] p-3 border rounded-md text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Categoría</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(v) => setFormData(prev => ({ ...prev, category: v as 'traditional' | 'special' }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="traditional">Tradicional</SelectItem>
                      <SelectItem value="special">Especial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <Switch 
                    checked={formData.isPromo || false} 
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPromo: checked }))}
                  />
                  <Label>Es promoción</Label>
                </div>
              </div>
            </div>

            {/* Images Section */}
            <div className="border rounded-lg p-4">
              <Label className="mb-3 block">Imágenes (máximo 3)</Label>
              
              {/* Image Preview Grid */}
              {tempImages.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {tempImages.map((img, i) => (
                    <div key={i} className="relative aspect-square border rounded-lg overflow-hidden">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                        <button 
                          onClick={() => moveImage(i, 'up')} 
                          disabled={i === 0}
                          className="w-7 h-7 bg-white rounded flex items-center justify-center disabled:opacity-50"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => removeImage(i)}
                          className="w-7 h-7 bg-red-500 text-white rounded flex items-center justify-center"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => moveImage(i, 'down')} 
                          disabled={i === tempImages.length - 1}
                          className="w-7 h-7 bg-white rounded flex items-center justify-center disabled:opacity-50"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                      {i === 0 && (
                        <div className="absolute top-1 left-1 bg-black text-white text-xs px-2 py-0.5 rounded">
                          Principal
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Button */}
              {tempImages.length < 3 && (
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    multiple
                    className="hidden"
                  />
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Subir imágenes ({3 - tempImages.length} restantes)
                  </Button>
                </div>
              )}
            </div>

            {/* Sizes Section */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <Label className="mb-0">Tamaños y precios</Label>
                <Button type="button" size="sm" variant="outline" onClick={addSize}>
                  <Plus className="w-3 h-3 mr-1" />
                  Agregar
                </Button>
              </div>
              
              <div className="space-y-2">
                {(formData.sizes || []).map((size, i) => (
                  <div key={size.id} className="flex gap-2 items-center">
                    <Input 
                      value={size.name} 
                      onChange={(e) => updateSize(i, 'name', e.target.value)}
                      placeholder="Tamaño"
                      className="flex-1"
                    />
                    <Input 
                      type="number"
                      value={size.price} 
                      onChange={(e) => updateSize(i, 'price', parseFloat(e.target.value))}
                      placeholder="Precio"
                      className="w-24"
                    />
                    <Input 
                      value={size.servings} 
                      onChange={(e) => updateSize(i, 'servings', e.target.value)}
                      placeholder="Porciones"
                      className="w-28"
                    />
                    <button 
                      onClick={() => removeSize(i)}
                      className="w-8 h-8 flex items-center justify-center text-red-500 hover:bg-red-50 rounded"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <Button 
              onClick={handleSave} 
              className="w-full bg-black hover:bg-gray-800"
              disabled={!formData.name}
            >
              <Save className="w-4 h-4 mr-2" />
              Guardar cambios
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
