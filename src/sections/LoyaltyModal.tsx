import { useState } from 'react';
import { Crown, Gift, Check, UserPlus, User as UserIcon, Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { User } from '@/types';

interface LoyaltyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: (data: { name: string; phone: string; address: string }) => Promise<User> | User;
  onLookup: (phone: string) => User | undefined;
  checkPhoneExists: (phone: string) => Promise<boolean>;
  currentUser: User | null;
}

export function LoyaltyModal({ isOpen, onClose, onRegister, onLookup, checkPhoneExists, currentUser }: LoyaltyModalProps) {
  const [mode, setMode] = useState<'menu' | 'lookup' | 'register' | 'card' | 'welcome'>('menu');
  const [phone, setPhone] = useState('');
  const [formData, setFormData] = useState({ name: '', phone: '' });
  const [foundUser, setFoundUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const handleLookup = () => {
    const user = onLookup(phone);
    if (user) {
      setFoundUser(user);
      setMode('card');
    } else {
      setFormData(prev => ({ ...prev, phone }));
      setMode('register');
    }
  };

  const handleRegister = async () => {
    setError(null);
    setIsChecking(true);
    
    try {
      // Check if phone already exists
      const phoneExists = await checkPhoneExists(formData.phone);
      
      if (phoneExists) {
        setError('Este número de celular ya está registrado. Por favor, usa la opción "Ya tengo cuenta" para ver tu tarjeta.');
        setIsChecking(false);
        return;
      }
      
      const user = await onRegister({ name: formData.name, phone: formData.phone, address: '' });
      setNewUser(user);
      setMode('welcome');
    } catch (err) {
      setError('Ocurrió un error al registrar. Por favor, intenta de nuevo.');
    } finally {
      setIsChecking(false);
    }
  };

  const handleClose = () => {
    onClose();
    setMode('menu');
    setPhone('');
    setFormData({ name: '', phone: '' });
    setFoundUser(null);
    setNewUser(null);
    setError(null);
  };

  const displayUser = currentUser || foundUser || newUser;

  // Fondo negro transparente
  const darkBgStyle = {
    background: 'rgba(0, 0, 0, 0.85)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent 
        className="sm:max-w-md border-0 overflow-hidden"
        style={darkBgStyle}
      >
        {/* Menu Mode - Two Options */}
        {mode === 'menu' && (
          <div className="py-8 px-4 animate-in fade-in duration-500">
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #B8941F 100%)' }}>
                <Crown className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Loyalty Card</h2>
              <p className="text-gray-300 text-sm">Acumula 9 sellos y obtén una tarta gratis</p>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={() => setMode('register')}
                className="w-full p-6 rounded-xl transition-all duration-300 hover:scale-[1.02] group"
                style={{ background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.2) 0%, rgba(212, 175, 55, 0.1) 100%)', border: '1px solid rgba(212, 175, 55, 0.5)' }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: 'rgba(212, 175, 55, 0.3)' }}>
                    <UserPlus className="w-6 h-6 text-[#D4AF37]" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-white group-hover:text-[#D4AF37] transition-colors">Registrarme</h3>
                    <p className="text-gray-400 text-sm">Crea tu cuenta y empieza a acumular</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setMode('lookup')}
                className="w-full p-6 rounded-xl transition-all duration-300 hover:scale-[1.02] group"
                style={{ background: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.2)' }}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center bg-white/10">
                    <UserIcon className="w-6 h-6 text-gray-300" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-semibold text-white group-hover:text-gray-200 transition-colors">Ya tengo cuenta</h3>
                    <p className="text-gray-400 text-sm">Consulta tus sellos acumulados</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* Lookup Mode */}
        {mode === 'lookup' && (
          <div className="py-6 px-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <button 
              onClick={() => setMode('menu')} 
              className="text-[#D4AF37] text-sm mb-4 hover:underline flex items-center gap-1"
            >
              ← Atrás
            </button>
            <div className="text-center mb-6">
              <UserIcon className="w-12 h-12 text-[#D4AF37] mx-auto mb-3" />
              <h2 className="text-xl font-bold text-white">Buscar mi cuenta</h2>
              <p className="text-gray-400 text-sm">Ingresa tu número de celular</p>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="lookup-phone" className="text-gray-300">Número de celular</Label>
                <Input
                  id="lookup-phone"
                  placeholder="6XXX-XXXX"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-500"
                />
              </div>
              <Button
                onClick={handleLookup}
                className="w-full"
                style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #B8941F 100%)' }}
                disabled={!phone}
              >
                Buscar
              </Button>
            </div>
          </div>
        )}

        {/* Register Mode */}
        {mode === 'register' && (
          <div className="py-6 px-4 animate-in fade-in slide-in-from-right-4 duration-300">
            <button 
              onClick={() => setMode('menu')} 
              className="text-[#D4AF37] text-sm mb-4 hover:underline flex items-center gap-1"
            >
              ← Atrás
            </button>
            <div className="text-center mb-6">
              <Sparkles className="w-12 h-12 text-[#D4AF37] mx-auto mb-3" />
              <h2 className="text-xl font-bold text-white">Crear cuenta</h2>
              <p className="text-gray-400 text-sm">Únete al programa de fidelidad</p>
            </div>
            
            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/50 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="reg-name" className="text-gray-300">Nombre completo</Label>
                <Input
                  id="reg-name"
                  placeholder="Tu nombre"
                  value={formData.name}
                  onChange={e => {
                    setFormData(prev => ({ ...prev, name: e.target.value }));
                    setError(null);
                  }}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-500"
                />
              </div>
              <div>
                <Label htmlFor="reg-phone" className="text-gray-300">Número de celular</Label>
                <Input
                  id="reg-phone"
                  placeholder="6XXX-XXXX"
                  value={formData.phone}
                  onChange={e => {
                    setFormData(prev => ({ ...prev, phone: e.target.value }));
                    setError(null);
                  }}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-500"
                />
              </div>
              <Button
                onClick={handleRegister}
                className="w-full"
                style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #B8941F 100%)' }}
                disabled={!formData.name || !formData.phone || isChecking}
              >
                {isChecking ? 'Verificando...' : 'Registrarme'}
              </Button>
            </div>
          </div>
        )}

        {/* Welcome Mode */}
        {mode === 'welcome' && newUser && (
          <div className="py-8 px-4 text-center animate-in zoom-in duration-500">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center animate-bounce" style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #B8941F 100%)' }}>
              <Sparkles className="w-12 h-12 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">¡Bienvenido!</h2>
            <p className="text-gray-300 mb-6">
              {newUser.name}, tu cuenta ha sido creada exitosamente.
            </p>
            <div className="p-4 rounded-xl mb-6" style={{ background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.3)' }}>
              <p className="text-[#D4AF37] text-sm">
                Acumula 9 sellos y obtén una <strong>¡TARTA GRATIS!</strong>
              </p>
            </div>
            <Button
              onClick={() => setMode('card')}
              className="w-full"
              style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #B8941F 100%)' }}
            >
              Ver mi tarjeta
            </Button>
          </div>
        )}

        {/* Card Mode - Diseño Negro Elegante */}
        {mode === 'card' && displayUser && (
          <div className="py-6 px-4 animate-in fade-in duration-500">
            <button 
              onClick={() => setMode('menu')} 
              className="text-[#D4AF37] text-sm mb-4 hover:underline flex items-center gap-1"
            >
              ← Volver al menú
            </button>
            
            {/* Digital Card - Negro Elegante */}
            <div 
              className="rounded-2xl p-6 mb-6 text-white relative overflow-hidden"
              style={{ 
                background: 'linear-gradient(135deg, #1a1a1a 0%, #0d0d0d 50%, #1a1a1a 100%)',
                border: '1px solid #D4AF37'
              }}
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#D4AF37]/10 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-[#D4AF37]/5 to-transparent rounded-full translate-y-1/2 -translate-x-1/2" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-[#D4AF37]" />
                    <span className="font-light text-sm tracking-[0.3em] text-[#D4AF37]">VASKA BAKING</span>
                  </div>
                  <Gift className="w-5 h-5 text-[#D4AF37]" />
                </div>
                
                <div className="mb-6">
                  <p className="text-white/50 text-xs uppercase tracking-widest mb-1">Titular</p>
                  <p className="font-light text-2xl tracking-wide">{displayUser.name}</p>
                </div>
                
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-white/50 text-xs uppercase tracking-widest mb-1">Sellos</p>
                    <p className="text-4xl font-light">{displayUser.stamps}<span className="text-lg text-white/40">/9</span></p>
                  </div>
                  {displayUser.stamps >= 9 && (
                    <div className="bg-[#D4AF37] text-black px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 animate-pulse">
                      <Gift className="w-4 h-4" />
                      ¡Tarta gratis!
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Stamps Grid - 3x3 */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className={`aspect-square rounded-xl flex items-center justify-center transition-all duration-500 ${
                    i < displayUser.stamps
                      ? 'bg-[#D4AF37] text-black shadow-lg'
                      : 'bg-white/5 text-gray-500 border border-white/10'
                  }`}
                >
                  {i < displayUser.stamps ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <span className="text-lg font-light">{i + 1}</span>
                  )}
                </div>
              ))}
            </div>

            {/* Status Message */}
            <div 
              className="p-4 rounded-xl text-center"
              style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.1)' }}
            >
              <p className="text-gray-300 text-sm">
                {displayUser.stamps >= 9
                  ? '🎉 ¡Felicidades! Canjea tu tarta gratis en tu próximo pedido.'
                  : `Compra ${9 - displayUser.stamps} tartas más para obtener una gratis.`}
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
