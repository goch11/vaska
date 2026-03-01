import { MessageCircle, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeroProps {
  whatsappNumber: string;
  instagramUrl: string;
}

export function Hero({ whatsappNumber, instagramUrl }: HeroProps) {
  const handleContact = () => {
    window.open(`https://wa.me/${whatsappNumber}`, '_blank');
  };

  const handleFollow = () => {
    window.open(instagramUrl, '_blank');
  };

  return (
    <section className="relative py-16 sm:py-20 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-16 h-16 border border-gray-200 rounded-full opacity-50" />
        <div className="absolute top-20 right-20 w-8 h-8 border border-gray-200 opacity-50 rotate-45" />
        <div className="absolute bottom-20 left-1/4 w-12 h-12 border border-gray-200 opacity-50" />
        <div className="absolute top-1/3 right-10 w-20 h-20 border border-gray-200 rounded-full opacity-30" />
        <div className="absolute bottom-10 right-1/3 w-6 h-6 border border-gray-200 opacity-50 rotate-12" />
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Badge */}
        <div className="inline-block mb-6">
          <span className="inline-flex items-center px-4 py-1.5 border border-gray-400 rounded text-sm font-medium text-gray-700">
            Hecho en Panamá
          </span>
        </div>

        {/* Title */}
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-black mb-2 tracking-tight">
          VASKA BAKING
        </h1>
        
        {/* Subtitle */}
        <p className="text-lg sm:text-xl text-gray-500 tracking-[0.2em] mb-8 uppercase">
          Tartas Vascas
        </p>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button
            onClick={handleContact}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-3 h-auto rounded-md text-base font-medium flex items-center gap-2 transition-colors"
          >
            <MessageCircle className="w-5 h-5" />
            Contáctanos
          </Button>
          
          <Button
            variant="outline"
            onClick={handleFollow}
            className="border-gray-300 hover:bg-gray-50 text-black px-8 py-3 h-auto rounded-md text-base font-medium flex items-center gap-2 transition-colors"
          >
            <Instagram className="w-5 h-5" />
            Síguenos
          </Button>
        </div>
      </div>
    </section>
  );
}
