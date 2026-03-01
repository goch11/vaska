import { Crown, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
  onLoyaltyClick: () => void;
}

export function Header({ cartItemCount, onCartClick, onLoyaltyClick }: HeaderProps) {
  return (
    <header className="bg-white py-4 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-black flex items-center justify-center">
            <span className="text-lg font-bold">V</span>
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-wide text-black">VASKA BAKING</span>
            <span className="text-xs text-gray-500 -mt-1">Tartas Vascas</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-gray-300 rounded-md px-3 py-2 h-auto"
            onClick={onLoyaltyClick}
          >
            <Crown className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium">Loyalty Card</span>
          </Button>
          
          <Button
            variant="outline"
            size="icon"
            className="relative border-gray-300 rounded-md w-10 h-10"
            onClick={onCartClick}
          >
            <ShoppingCart className="w-5 h-5" />
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-black text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                {cartItemCount}
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
