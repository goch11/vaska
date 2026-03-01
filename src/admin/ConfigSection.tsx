import { useState, useRef } from 'react';
import { Phone, Instagram, MapPin, Clock, Save, Store, Image as ImageIcon, Upload, X, Facebook, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import type { SiteConfig } from '@/types';

interface ConfigSectionProps {
  config: SiteConfig;
  onUpdate: (updates: Partial<SiteConfig>) => void;
}

export function ConfigSection({ config, onUpdate }: ConfigSectionProps) {
  const [formData, setFormData] = useState({
    businessName: config.businessName || 'VASKA BAKING',
    description: config.description || 'Tartas Vascas artesanales hechas con amor en Panamá.',
    logo: config.logo || '',
    phone: config.phone || '',
    whatsappNumber: config.whatsappNumber || '',
    instagramUrl: config.instagramUrl || '',
    facebookUrl: config.facebookUrl || '',
    websiteUrl: config.websiteUrl || '',
    address: config.address || '',
    businessHours: config.businessHours || '',
  });
  
  const [newLogoUrl, setNewLogoUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    onUpdate(formData);
    toast.success('Configuración guardada exitosamente');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddLogoUrl = () => {
    if (newLogoUrl) {
      setFormData(prev => ({ ...prev, logo: newLogoUrl }));
      setNewLogoUrl('');
    }
  };

  const removeLogo = () => {
    setFormData(prev => ({ ...prev, logo: '' }));
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-semibold mb-6 text-center">Configuración General</h3>
        
        <div className="space-y-8">
          {/* Business Info */}
          <section>
            <h4 className="font-medium mb-4 flex items-center gap-2 text-gray-700 border-b pb-2">
              <Store className="w-5 h-5" />
              Información del Negocio
            </h4>
            <div className="space-y-4">
              <div>
                <Label htmlFor="businessName">Nombre del negocio</Label>
                <Input 
                  id="businessName"
                  value={formData.businessName} 
                  onChange={(e) => setFormData(prev => ({ ...prev, businessName: e.target.value }))}
                  placeholder="VASKA BAKING" 
                />
              </div>
              <div>
                <Label htmlFor="description">Descripción corta (SEO y redes)</Label>
                <Input 
                  id="description"
                  value={formData.description} 
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descripción para SEO y redes sociales..."
                />
              </div>
              
              {/* Logo */}
              <div>
                <Label className="flex items-center gap-2 mb-2">
                  <ImageIcon className="w-4 h-4" />
                  Logo
                </Label>
                
                {formData.logo ? (
                  <div className="relative inline-block">
                    <img 
                      src={formData.logo} 
                      alt="Logo" 
                      className="w-24 h-24 object-contain border rounded-lg"
                    />
                    <button
                      onClick={removeLogo}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        placeholder="URL del logo"
                        value={newLogoUrl}
                        onChange={(e) => setNewLogoUrl(e.target.value)}
                      />
                      <Button onClick={handleAddLogoUrl} type="button" size="sm">
                        Agregar
                      </Button>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleLogoUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full"
                      size="sm"
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Subir logo
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Contact Info */}
          <section>
            <h4 className="font-medium mb-4 flex items-center gap-2 text-gray-700 border-b pb-2">
              <Phone className="w-5 h-5" />
              Información de Contacto
            </h4>
            <div className="space-y-4">
              <div>
                <Label htmlFor="phone">Teléfono de contacto</Label>
                <Input 
                  id="phone"
                  value={formData.phone} 
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+507 6804-8792" 
                />
              </div>
              <div>
                <Label htmlFor="whatsapp" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Número de WhatsApp
                </Label>
                <Input 
                  id="whatsapp"
                  value={formData.whatsappNumber} 
                  onChange={(e) => setFormData(prev => ({ ...prev, whatsappNumber: e.target.value }))}
                  placeholder="50768048792" 
                />
                <p className="text-sm text-gray-500 mt-1">Formato: código de país + número (sin +)</p>
              </div>
            </div>
          </section>

          {/* Location & Hours */}
          <section>
            <h4 className="font-medium mb-4 flex items-center gap-2 text-gray-700 border-b pb-2">
              <MapPin className="w-5 h-5" />
              Ubicación y Horarios
            </h4>
            <div className="space-y-4">
              <div>
                <Label htmlFor="address" className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Dirección
                </Label>
                <Input 
                  id="address"
                  value={formData.address} 
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Av Omar Torrijos Herrera, Panamá" 
                />
              </div>
              <div>
                <Label htmlFor="hours" className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Horario de atención
                </Label>
                <Input 
                  id="hours"
                  value={formData.businessHours} 
                  onChange={(e) => setFormData(prev => ({ ...prev, businessHours: e.target.value }))}
                  placeholder="Lun - Dom: 4:30 PM - 10:00 PM" 
                />
              </div>
            </div>
          </section>

          {/* Social Media */}
          <section>
            <h4 className="font-medium mb-4 flex items-center gap-2 text-gray-700 border-b pb-2">
              <Globe className="w-5 h-5" />
              Redes Sociales
            </h4>
            <div className="space-y-4">
              <div>
                <Label htmlFor="instagram" className="flex items-center gap-2">
                  <Instagram className="w-4 h-4" />
                  URL de Instagram
                </Label>
                <Input 
                  id="instagram"
                  value={formData.instagramUrl} 
                  onChange={(e) => setFormData(prev => ({ ...prev, instagramUrl: e.target.value }))}
                  placeholder="https://instagram.com/vaskabaking" 
                />
              </div>
              <div>
                <Label htmlFor="facebook" className="flex items-center gap-2">
                  <Facebook className="w-4 h-4" />
                  URL de Facebook
                </Label>
                <Input 
                  id="facebook"
                  value={formData.facebookUrl} 
                  onChange={(e) => setFormData(prev => ({ ...prev, facebookUrl: e.target.value }))}
                  placeholder="https://facebook.com/vaskabaking" 
                />
              </div>
              <div>
                <Label htmlFor="website" className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Sitio web
                </Label>
                <Input 
                  id="website"
                  value={formData.websiteUrl} 
                  onChange={(e) => setFormData(prev => ({ ...prev, websiteUrl: e.target.value }))}
                  placeholder="https://vaskabaking.com" 
                />
              </div>
            </div>
          </section>

          {/* Save Button */}
          <Button 
            onClick={handleSave} 
            className="w-full bg-black hover:bg-gray-800 py-3"
            size="lg"
          >
            <Save className="w-5 h-5 mr-2" />
            Guardar configuración
          </Button>
        </div>
      </div>

      {/* Current Config Preview */}
      <div className="bg-gray-50 rounded-lg p-6 mt-6">
        <h4 className="font-medium mb-4 text-gray-700">Configuración actual</h4>
        <div className="space-y-2 text-sm">
          <p><span className="text-gray-500">Negocio:</span> {config.businessName || 'VASKA BAKING'}</p>
          <p><span className="text-gray-500">Teléfono:</span> {config.phone || 'No configurado'}</p>
          <p><span className="text-gray-500">WhatsApp:</span> {config.whatsappNumber || 'No configurado'}</p>
          <p><span className="text-gray-500">Instagram:</span> {config.instagramUrl || 'No configurado'}</p>
          <p><span className="text-gray-500">Dirección:</span> {config.address || 'No configurada'}</p>
          <p><span className="text-gray-500">Horario:</span> {config.businessHours || 'No configurado'}</p>
        </div>
      </div>
    </div>
  );
}
