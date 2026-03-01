import { useState, useEffect, useCallback } from 'react';
import type { SiteConfig, PromoBanner } from '@/types';

const CONFIG_KEY = 'vaska_site_config';
const PROMO_KEY = 'vaska_promo_banner';

const defaultConfig: SiteConfig = {
  deliveryEnabled: true,
  deliveryFee: 3.00,
  freeDeliveryThreshold: 30.00,
  whatsappNumber: '50768048792',
  instagramUrl: 'https://instagram.com/vaskabaking',
  address: 'Vía Ciudad del Saber, Centro Comercial Cárdenas, Restaurante Manigordo, Ancón, Panamá',
  businessHours: 'Lun - Dom: 4:30 PM - 10:00 PM | Delivery disponible de 12md a 8pm',
};

const defaultPromo: PromoBanner = {
  id: '1',
  message: 'Trabajamos por encargo con 24 horas de anticipación. Nuestra Tarta Vasca Clásica de 4" la encuentras exclusivamente en Manigordo.',
  active: true,
  bgColor: '#000000',
  textColor: '#FFFFFF',
};

export function useSiteConfig() {
  const [config, setConfig] = useState<SiteConfig>(defaultConfig);
  const [promoBanner, setPromoBanner] = useState<PromoBanner>(defaultPromo);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const storedConfig = localStorage.getItem(CONFIG_KEY);
    const storedPromo = localStorage.getItem(PROMO_KEY);
    
    if (storedConfig) {
      try {
        setConfig(JSON.parse(storedConfig));
      } catch {
        setConfig(defaultConfig);
      }
    }
    
    if (storedPromo) {
      try {
        setPromoBanner(JSON.parse(storedPromo));
      } catch {
        setPromoBanner(defaultPromo);
      }
    }
    
    setInitialized(true);
  }, []);

  useEffect(() => {
    if (initialized) {
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    }
  }, [config, initialized]);

  useEffect(() => {
    if (initialized) {
      localStorage.setItem(PROMO_KEY, JSON.stringify(promoBanner));
    }
  }, [promoBanner, initialized]);

  const updateConfig = useCallback((updates: Partial<SiteConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  }, []);

  const updatePromoBanner = useCallback((updates: Partial<PromoBanner>) => {
    setPromoBanner(prev => ({ ...prev, ...updates }));
  }, []);

  return {
    config,
    promoBanner,
    initialized,
    updateConfig,
    updatePromoBanner,
  };
}
