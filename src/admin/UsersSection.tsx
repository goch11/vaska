import { useState, useMemo } from 'react';
import { Search, Edit2, Trash2, ArrowUpDown, Calendar, Crown, Check, Plus, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { User } from '@/types';

interface UsersSectionProps {
  users: User[];
  onUpdate: (id: string, updates: Partial<User>) => void;
  onDelete: (id: string) => void;
}

export function UsersSection({ users, onUpdate, onDelete }: UsersSectionProps) {
  const [search, setSearch] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'date'>('name');

  const filteredAndSortedUsers = useMemo(() => {
    let filtered = users.filter(u => 
      u.name.toLowerCase().includes(search.toLowerCase()) || 
      u.phone.includes(search)
    );
    
    if (sortBy === 'name') {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      filtered.sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());
    }
    
    return filtered;
  }, [users, search, sortBy]);

  // Add stamp manually
  const addStamp = (userId: string, currentStamps: number) => {
    if (currentStamps < 9) {
      onUpdate(userId, { stamps: currentStamps + 1 });
    }
  };

  // Remove stamp manually
  const removeStamp = (userId: string, currentStamps: number) => {
    if (currentStamps > 0) {
      onUpdate(userId, { stamps: currentStamps - 1 });
    }
  };

  return (
    <div className="space-y-4">
      {/* Search and Sort */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input 
            placeholder="Buscar por nombre o teléfono..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
            className="pl-10" 
          />
        </div>
        <div className="flex gap-2">
          <Button 
            variant={sortBy === 'name' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setSortBy('name')}
            className="flex items-center gap-1"
          >
            <ArrowUpDown className="w-4 h-4" />
            A-Z
          </Button>
          <Button 
            variant={sortBy === 'date' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setSortBy('date')}
            className="flex items-center gap-1"
          >
            <Calendar className="w-4 h-4" />
            Fecha
          </Button>
        </div>
      </div>

      {/* User Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredAndSortedUsers.length === 0 ? (
          <div className="col-span-full py-12 text-center text-gray-500">
            <Crown className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>No se encontraron clientes</p>
          </div>
        ) : (
          filteredAndSortedUsers.map(user => (
            <div key={user.id} className="bg-white rounded-xl shadow-md overflow-hidden border hover:shadow-lg transition-shadow">
              {/* Card Header */}
              <div className="bg-gradient-to-r from-black to-gray-800 p-4 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="font-bold text-lg">{user.name.charAt(0).toUpperCase()}</span>
                    </div>
                    <div>
                      <p className="font-semibold truncate max-w-[120px]">{user.name}</p>
                      <p className="text-xs text-white/70">{user.phone}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      onClick={() => setEditingUser(user)} 
                      className="p-1.5 hover:bg-white/20 rounded"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => onDelete(user.id)} 
                      className="p-1.5 hover:bg-red-500/50 rounded text-red-200"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Stamps Counter with Manual Buttons */}
              <div className="p-4">
                <div className="flex items-center justify-center gap-4 mb-4">
                  <button
                    onClick={() => removeStamp(user.id, user.stamps)}
                    disabled={user.stamps === 0}
                    className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  
                  <div className="text-center">
                    <p className="text-3xl font-bold text-black">{user.stamps}<span className="text-lg text-gray-400">/9</span></p>
                    <p className="text-xs text-gray-500">sellos</p>
                  </div>
                  
                  <button
                    onClick={() => addStamp(user.id, user.stamps)}
                    disabled={user.stamps >= 9}
                    className="w-10 h-10 rounded-full bg-black hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                  >
                    <Plus className="w-5 h-5 text-white" />
                  </button>
                </div>

                {/* Visual Grid of Stamps */}
                <div className="grid grid-cols-9 gap-1 max-w-[200px] mx-auto mb-3">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`aspect-square rounded-sm flex items-center justify-center text-xs font-bold ${
                        i < user.stamps 
                          ? 'bg-black text-white' 
                          : 'bg-gray-100 text-gray-300 border border-gray-200'
                      }`}
                    >
                      {i < user.stamps ? 'V' : ''}
                    </div>
                  ))}
                </div>
                
                {user.stamps >= 9 && (
                  <div className="mt-3 p-2 bg-amber-100 text-amber-800 text-center rounded-lg text-sm font-medium flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" />
                    ¡Canje disponible!
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500 text-center border-t">
                Registrado: {new Date(user.registeredAt).toLocaleDateString('es-PA')}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar cliente</DialogTitle>
          </DialogHeader>
          {editingUser && (
            <form 
              onSubmit={(e: React.FormEvent) => { 
                e.preventDefault(); 
                const form = e.target as HTMLFormElement; 
                const formData = new FormData(form); 
                onUpdate(editingUser.id, { 
                  name: formData.get('name') as string, 
                  phone: formData.get('phone') as string, 
                  stamps: parseInt(formData.get('stamps') as string) 
                }); 
                setEditingUser(null); 
              }} 
              className="space-y-4"
            >
              <div>
                <Label>Nombre</Label>
                <Input name="name" defaultValue={editingUser.name} required />
              </div>
              <div>
                <Label>Teléfono</Label>
                <Input name="phone" defaultValue={editingUser.phone} required />
              </div>
              <div>
                <Label>Sellos (0-9)</Label>
                <Input 
                  name="stamps" 
                  type="number" 
                  min="0" 
                  max="9" 
                  defaultValue={editingUser.stamps} 
                  required 
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setEditingUser(null)} className="flex-1">
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1 bg-black hover:bg-gray-800">
                  Guardar
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
