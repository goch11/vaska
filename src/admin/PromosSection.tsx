import { useState, useRef } from 'react';
import { Eye, EyeOff, Image as ImageIcon, Upload, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import type { PromoBanner } from '@/types';

interface PromosSectionProps {
  promoBanner: PromoBanner;
  onUpdate: (updates: Partial<PromoBanner>) => void;
}

export function PromosSection({ promoBanner, onUpdate }: PromosSectionProps) {
  const [message, setMessage] = useState(promoBanner.message);
  const [bgColor, setBgColor] = useState(promoBanner.bgColor);
  const [textColor, setTextColor] = useState(promoBanner.textColor);
  const [active, setActive] = useState(promoBanner.active);
  const [imageUrl, setImageUrl] = useState(promoBanner.imageUrl || '');
  const [useImage, setUseImage] = useState(promoBanner.useImage || false);
  const [newImageUrl, setNewImageUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    onUpdate({ message, bgColor, textColor, active, imageUrl, useImage });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
        setUseImage(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddImageUrl = () => {
    if (newImageUrl) {
      setImageUrl(newImageUrl);
      setUseImage(true);
      setNewImageUrl('');
    }
  };

  const removeImage = () => {
    setImageUrl('');
    setUseImage(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-4">Banner Promocional</h3>
        
        <div className="space-y-6">
          {/* Image Banner Section */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <Label className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4" />
                Banner con Imagen
              </Label>
              <Switch checked={useImage} onCheckedChange={setUseImage} />
            </div>
            
            {useImage && (
              <div className="space-y-4">
                <p className="text-xs text-gray-500">
                  Dimensiones recomendadas: 1200x200px (ancho x alto)
                </p>
                
                {/* Current Image */}
                {imageUrl && (
                  <div className="relative">
                    <img 
                      src={imageUrl} 
                      alt="Banner preview" 
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    <button
                      onClick={removeImage}
                      className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
                
                {/* Add Image Options */}
                {!imageUrl && (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="URL de la imagen"
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                      />
                      <Button onClick={handleAddImageUrl} type="button">
                        <Check className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-px bg-gray-200" />
                      <span className="text-xs text-gray-400">o</span>
                      <div className="flex-1 h-px bg-gray-200" />
                    </div>
                    
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Subir imagen desde dispositivo
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Text Banner Section */}
          {!useImage && (
            <div className="space-y-4">
              <div>
                <Label>Mensaje</Label>
                <Input 
                  value={message} 
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setMessage(e.target.value)} 
                  placeholder="Escribe el mensaje del banner..." 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Color de fondo</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="color" 
                      value={bgColor} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBgColor(e.target.value)} 
                      className="w-16 h-10 p-1" 
                    />
                    <Input 
                      value={bgColor} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBgColor(e.target.value)} 
                      placeholder="#000000" 
                    />
                  </div>
                </div>
                <div>
                  <Label>Color de texto</Label>
                  <div className="flex gap-2">
                    <Input 
                      type="color" 
                      value={textColor} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTextColor(e.target.value)} 
                      className="w-16 h-10 p-1" 
                    />
                    <Input 
                      value={textColor} 
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTextColor(e.target.value)} 
                      placeholder="#FFFFFF" 
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Active Toggle */}
          <div className="flex items-center gap-2">
            <Switch checked={active} onCheckedChange={setActive} />
            <Label className="flex items-center gap-2">
              {active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              Banner {active ? 'visible' : 'oculto'}
            </Label>
          </div>

          <Button onClick={handleSave} className="bg-black hover:bg-gray-800">
            Guardar cambios
          </Button>
        </div>
      </div>

      {/* Preview */}
      <div>
        <h4 className="text-sm font-medium text-gray-500 mb-2">Vista previa:</h4>
        {useImage && imageUrl ? (
          <div className="w-full h-32 rounded-lg overflow-hidden">
            <img src={imageUrl} alt="Banner" className="w-full h-full object-cover" />
          </div>
        ) : (
          <div 
            className="py-3 px-4 text-center rounded-lg" 
            style={{ backgroundColor: bgColor, color: textColor }}
          >
            <span className="text-sm font-medium">{message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
