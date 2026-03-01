import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, DollarSign, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

// Leaflet types
declare global {
  interface Window {
    L: any;
  }
}

interface DeliveryMapProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (distance: number, price: number, address: string) => void;
}

// Business location
const BUSINESS_LOCATION = {
  lat: 8.985173,
  lng: -79.574936,
  name: 'Manigordo/Vaska'
};

// Price structure
const getDeliveryPrice = (distance: number): { price: number; label: string } => {
  if (distance <= 5) return { price: 1.99, label: '$1.99 (0-5 km)' };
  if (distance <= 10) return { price: 2.99, label: '$2.99 (5-10 km)' };
  if (distance <= 15) return { price: 3.99, label: '$3.99 (10-15 km)' };
  return { price: 0, label: 'Fuera de cobertura (>15 km)' };
};

// Haversine formula for distance calculation
const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return Math.round(distance * 1.3 * 100) / 100; // Apply 1.3x adjustment factor
};

export function DeliveryMap({ isOpen, onClose, onConfirm }: DeliveryMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const customerMarkerRef = useRef<any>(null);
  const routeLineRef = useRef<any>(null);
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [customerLocation, setCustomerLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [distance, setDistance] = useState<number>(0);
  const [address, setAddress] = useState<string>('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Load Leaflet CSS and JS
  useEffect(() => {
    if (!isOpen) return;

    // Load CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    link.crossOrigin = '';
    document.head.appendChild(link);

    // Load JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.onload = () => setLeafletLoaded(true);
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(link);
      document.head.removeChild(script);
    };
  }, [isOpen]);

  // Initialize map
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || !isOpen) return;

    const L = window.L;

    // Create map
    const map = L.map(mapRef.current).setView([BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng], 13);
    mapInstanceRef.current = map;

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    // Add business marker (fixed, red)
    const businessIcon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        width: 30px;
        height: 30px;
        background: #ef4444;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      "><span style="color: white; font-size: 12px; font-weight: bold;">V</span></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    L.marker([BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng], { icon: businessIcon })
      .addTo(map)
      .bindPopup(`<b>${BUSINESS_LOCATION.name}</b><br>Ubicación del negocio`);

    // Add customer marker (draggable, blue)
    const customerIcon = L.divIcon({
      className: 'custom-marker',
      html: `<div style="
        width: 30px;
        height: 30px;
        background: #3b82f6;
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: move;
      "><span style="color: white; font-size: 12px;">📍</span></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15]
    });

    const customerMarker = L.marker([BUSINESS_LOCATION.lat + 0.01, BUSINESS_LOCATION.lng], {
      icon: customerIcon,
      draggable: true
    }).addTo(map);

    customerMarkerRef.current = customerMarker;

    // Update distance when marker is dragged
    const updateDistance = () => {
      const pos = customerMarker.getLatLng();
      setCustomerLocation({ lat: pos.lat, lng: pos.lng });
      const dist = calculateDistance(BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng, pos.lat, pos.lng);
      setDistance(dist);

      // Update route line
      if (routeLineRef.current) {
        map.removeLayer(routeLineRef.current);
      }
      routeLineRef.current = L.polyline(
        [[BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng], [pos.lat, pos.lng]],
        { color: '#3b82f6', weight: 3, opacity: 0.7, dashArray: '5, 10' }
      ).addTo(map);

      // Reverse geocoding
      fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.lat}&lon=${pos.lng}&zoom=18&addressdetails=1`)
        .then(res => res.json())
        .then(data => {
          if (data.display_name) {
            setAddress(data.display_name);
          }
        })
        .catch(() => {
          setAddress(`${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`);
        });
    };

    customerMarker.on('dragend', updateDistance);
    updateDistance();

    // Handle map click to move marker
    map.on('click', (e: any) => {
      customerMarker.setLatLng(e.latlng);
      updateDistance();
    });

    return () => {
      map.remove();
    };
  }, [leafletLoaded, isOpen]);

  // Search address
  const handleSearch = async () => {
    if (!searchQuery.trim() || !mapInstanceRef.current) return;

    setIsSearching(true);
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
      const data = await response.json();

      if (data.length > 0) {
        const { lat, lon } = data[0];
        const latNum = parseFloat(lat);
        const lngNum = parseFloat(lon);

        customerMarkerRef.current.setLatLng([latNum, lngNum]);
        mapInstanceRef.current.setView([latNum, lngNum], 15);

        // Trigger distance update
        const dist = calculateDistance(BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng, latNum, lngNum);
        setDistance(dist);
        setCustomerLocation({ lat: latNum, lng: lngNum });
        setAddress(data[0].display_name);

        // Update route line
        if (routeLineRef.current) {
          mapInstanceRef.current.removeLayer(routeLineRef.current);
        }
        routeLineRef.current = window.L.polyline(
          [[BUSINESS_LOCATION.lat, BUSINESS_LOCATION.lng], [latNum, lngNum]],
          { color: '#3b82f6', weight: 3, opacity: 0.7, dashArray: '5, 10' }
        ).addTo(mapInstanceRef.current);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const deliveryInfo = getDeliveryPrice(distance);
  const isOutOfCoverage = distance > 15;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Calcular costo de delivery
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Search */}
          <div className="flex gap-2">
            <Input
              placeholder="Buscar dirección..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <Button onClick={handleSearch} disabled={isSearching}>
              {isSearching ? 'Buscando...' : 'Buscar'}
            </Button>
          </div>

          {/* Map */}
          <div
            ref={mapRef}
            className="w-full h-80 rounded-lg border border-gray-200"
            style={{ zIndex: 1 }}
          />

          {/* Legend */}
          <div className="flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow" />
              <span className="text-gray-600">Manigordo/Vaska</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow" />
              <span className="text-gray-600">Tu ubicación (arrastra)</span>
            </div>
          </div>

          {/* Distance and Price Info */}
          {customerLocation && (
            <div className="bg-gray-50 p-4 rounded-lg space-y-3">
              <div className="flex items-center gap-2">
                <Navigation className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Distancia: {distance.toFixed(2)} km</span>
              </div>

              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-green-600" />
                <span className="font-medium">
                  Costo de delivery: {deliveryInfo.label}
                </span>
              </div>

              {address && (
                <div className="text-sm text-gray-600">
                  <strong>Dirección:</strong> {address}
                </div>
              )}

              {isOutOfCoverage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                  <Info className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-red-800">
                    Esta ubicación está fuera de nuestra zona de cobertura. Por favor, elige pickup o contactanos por WhatsApp.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Price Table */}
          <div className="bg-amber-50 p-4 rounded-lg">
            <h4 className="font-medium text-amber-900 mb-2">Tarifas de delivery</h4>
            <ul className="text-sm text-amber-800 space-y-1">
              <li>0 - 5 km: $1.99</li>
              <li>5 - 10 km: $2.99</li>
              <li>10 - 15 km: $3.99</li>
              <li className="text-red-600">&gt; 15 km: Fuera de cobertura</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancelar
            </Button>
            <Button
              onClick={() => onConfirm(distance, deliveryInfo.price, address)}
              className="flex-1 bg-black hover:bg-gray-800"
              disabled={isOutOfCoverage || !customerLocation}
            >
              Confirmar ubicación
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
