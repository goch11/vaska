import { Crown, Clock, MessageCircle } from 'lucide-react';

interface FeaturesProps {
  onLoyaltyClick: () => void;
  whatsappNumber: string;
}

export function Features({ onLoyaltyClick, whatsappNumber }: FeaturesProps) {
  const handleWhatsApp = () => {
    window.open(`https://wa.me/${whatsappNumber}`, '_blank');
  };

  const features = [
    {
      icon: Crown,
      title: 'Loyalty Card',
      description: 'Regístrate y acumula sellos. Tu 10ª tarta es gratis.',
      onClick: onLoyaltyClick,
    },
    {
      icon: Clock,
      title: 'Horneado Fresco',
      description: 'Las tartas son horneadas el día antes su entrega.',
      onClick: undefined,
    },
    {
      icon: MessageCircle,
      title: 'Pedido Fácil',
      description: 'Ordena directamente por WhatsApp.',
      onClick: handleWhatsApp,
    },
  ];

  return (
    <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {features.map((feature, index) => (
            <div
              key={index}
              className={`text-center ${feature.onClick ? 'cursor-pointer' : ''}`}
              onClick={feature.onClick}
            >
              <div className="w-16 h-16 bg-black rounded-full flex items-center justify-center mx-auto mb-5">
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-black mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
