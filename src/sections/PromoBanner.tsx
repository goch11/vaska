interface PromoBannerProps {
  message: string;
  bgColor?: string;
  textColor?: string;
  active: boolean;
  imageUrl?: string;
  useImage?: boolean;
}

export function PromoBanner({ 
  message, 
  bgColor = '#000000', 
  textColor = '#FFFFFF', 
  active, 
  imageUrl, 
  useImage 
}: PromoBannerProps) {
  if (!active) return null;

  // If using image banner
  if (useImage && imageUrl) {
    return (
      <div className="w-full">
        <img 
          src={imageUrl} 
          alt="Promoción" 
          className="w-full h-auto max-h-48 object-cover"
        />
      </div>
    );
  }

  // Text banner
  return (
    <div 
      className="py-2.5 px-4 text-center text-sm"
      style={{ backgroundColor: bgColor, color: textColor }}
    >
      <span className="font-medium">{message}</span>
    </div>
  );
}
