import { Instagram, MessageCircle, MapPin, Clock } from 'lucide-react';

interface FooterProps {
  whatsappNumber: string;
  instagramUrl: string;
  address: string;
  businessHours: string;
  onAdminClick?: () => void;
}

// Bandera de Panamá como componente SVG pequeño y discreto
function PanamaFlag({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 800"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Fondo blanco */}
      <rect width="1200" height="800" fill="white" />
      {/* Cuadrante superior izquierdo - blanco con estrella azul */}
      <rect width="600" height="400" fill="white" />
      <polygon
        points="300,120 330,220 435,220 350,280 380,380 300,320 220,380 250,280 165,220 270,220"
        fill="#005ce6"
      />
      {/* Cuadrante superior derecho - rojo */}
      <rect x="600" width="600" height="400" fill="#da020e" />
      {/* Cuadrante inferior izquierdo - azul */}
      <rect y="400" width="600" height="400" fill="#005ce6" />
      {/* Cuadrante inferior derecho - blanco con estrella roja */}
      <rect x="600" y="400" width="600" height="400" fill="white" />
      <polygon
        points="900,420 930,520 1035,520 950,580 980,680 900,620 820,680 850,580 765,520 870,520"
        fill="#da020e"
      />
    </svg>
  );
}

export function Footer({ whatsappNumber, instagramUrl, address, businessHours, onAdminClick }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-black py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full border-2 border-white flex items-center justify-center">
                <span className="text-lg font-bold text-white">V</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-wide text-white">VASKA BAKING</span>
                <span className="text-xs text-gray-400 -mt-1">Tartas Vascas</span>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Tartas Vascas artesanales hechas con amor en Panamá.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white mb-4">Contacto</h4>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-400 text-sm">{address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-400 text-sm">{businessHours}</span>
              </div>
            </div>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-semibold text-white mb-4">Síguenos</h4>
            <div className="flex items-center gap-3">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <Instagram className="w-5 h-5 text-black" />
              </a>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <MessageCircle className="w-5 h-5 text-black" />
              </a>
              {/* Botón discreto con forma de bandera de Panamá */}
              <button
                onClick={onAdminClick}
                className="w-10 h-10 rounded overflow-hidden hover:opacity-80 transition-opacity"
                title="PA"
              >
                <PanamaFlag className="w-full h-full" />
              </button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 pt-6 text-center">
          <p className="text-gray-500 text-sm">
            © {currentYear}{' '}
            <span className="font-semibold text-white">VASKA BAKING</span>
            <span className="mx-1">.</span>
            <span className="italic">Tartas Vascas</span>
            <span className="mx-1">.</span>
            Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
