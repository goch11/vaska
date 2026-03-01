import { useState, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import {
  Header,
  Hero,
  Features,
  Products,
  Footer,
  CartDrawer,
  LoyaltyModal,
  CheckoutModal,
  DeliveryMap,
} from '@/sections';
import { AdminLogin, AdminPanel } from '@/admin';
import { StarBackground } from '@/components/StarBackground';
import {
  useProducts,
  useCart,
  useUsers,
  useCoupons,
  useInvoices,
  useSiteConfig,
} from '@/hooks';
import type { Product, User } from '@/types';

function App() {
  const { products, getActiveProducts, updateProduct, addProduct, deleteProduct } = useProducts();
  const { cart, addItem, updateQuantity, removeItem, clearCart, getItemCount, getSubtotal, getTotal } = useCart();
  const { users, addUser, updateUser, deleteUser, findUserByPhone, checkPhoneExists, addStamp, incrementOrderCount } = useUsers();
  const { coupons, addCoupon, updateCoupon, deleteCoupon, useCoupon } = useCoupons();
  const { invoices, createInvoice, updateInvoiceStatus, deleteInvoice } = useInvoices();
  const { config, promoBanner, updateConfig, updatePromoBanner } = useSiteConfig();

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoyaltyOpen, setIsLoyaltyOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isDeliveryMapOpen, setIsDeliveryMapOpen] = useState(false);
  const [calculatedDelivery, setCalculatedDelivery] = useState<{ distance: number; price: number; address: string } | null>(null);
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash === '#admin') {
      setShowAdminLogin(true);
    }
  }, []);

  const handleAddToCart = (product: Product, sizeId: string, _quantity: number) => {
    const size = product.sizes.find(s => s.id === sizeId);
    if (!size) return;
    addItem({ productId: product.id, productName: product.name, sizeId, sizeName: size.name, price: size.price, image: product.images[0] || '' });
    toast.success(`${product.name} agregado al carrito`);
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleCheckoutSubmit = async (data: { name: string; phone: string; address: string; paymentMethod: 'cash' | 'card' | 'transfer'; deliveryType: 'delivery' | 'pickup'; notes: string; }) => {
    const subtotal = getSubtotal();
    const deliveryFee = data.deliveryType === 'delivery' ? (calculatedDelivery?.price || 0) : 0;
    const total = subtotal + deliveryFee - (subtotal * cart.discount / 100);
    const invoice = await createInvoice({ customerName: data.name, customerPhone: data.phone, customerAddress: data.address, items: cart.items, subtotal, discount: cart.discount, deliveryFee, total, couponCode: cart.couponCode || undefined, paymentMethod: data.paymentMethod, notes: data.notes });
    const user = findUserByPhone(data.phone);
    if (user) {
      cart.items.forEach(item => { for (let i = 0; i < item.quantity; i++) { addStamp(user.id); } });
      incrementOrderCount(user.id);
    }
    if (cart.couponCode) { useCoupon(cart.couponCode); }
    
    // Generate WhatsApp message based on delivery type
    let message = '';
    if (data.deliveryType === 'delivery' && calculatedDelivery) {
      const mapsLink = `https://www.google.com/maps?q=${calculatedDelivery.address ? encodeURIComponent(calculatedDelivery.address) : ''}`;
      message = `¡Hola! Quiero hacer un pedido en VASKA BAKING.\n\n*Número de orden:* ${invoice.orderNumber}\n*Nombre:* ${data.name}\n*Teléfono:* ${data.phone}\n*Tipo de entrega:* Delivery\n\n*Ubicación:*\n${mapsLink}\n*Dirección:* ${calculatedDelivery.address || 'No especificada'}\n\n*Productos:*\n${cart.items.map(item => `- ${item.productName} (${item.sizeName}) x${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`).join('\n')}\n\n*Subtotal:* $${subtotal.toFixed(2)}${cart.discount > 0 ? `\n*Descuento (${cart.discount}%):* -$${(subtotal * cart.discount / 100).toFixed(2)}` : ''}\n*Delivery:* $${deliveryFee.toFixed(2)}\n*TOTAL:* $${total.toFixed(2)}${data.notes ? `\n\n*Notas:* ${data.notes}` : ''}`;
    } else {
      const mapsLinkPickup = 'https://maps.google.com/?q=Centro+Comercial+Cárdenas+Vía+Ciudad+del+Saber+Ancón';
      message = `¡Hola! Quiero hacer un pedido en VASKA BAKING.\n\n*Pedido para recoger en Centro Comercial Cárdenas*\n\n*Número de orden:* ${invoice.orderNumber}\n*Nombre:* ${data.name}\n*Teléfono:* ${data.phone}\n*Tipo de entrega:* Pickup\n\n*Ubicación:*\n${mapsLinkPickup}\n\n*Productos:*\n${cart.items.map(item => `- ${item.productName} (${item.sizeName}) x${item.quantity} = $${(item.price * item.quantity).toFixed(2)}`).join('\n')}\n\n*Subtotal:* $${subtotal.toFixed(2)}${cart.discount > 0 ? `\n*Descuento (${cart.discount}%):* -$${(subtotal * cart.discount / 100).toFixed(2)}` : ''}\n*TOTAL:* $${total.toFixed(2)}${data.notes ? `\n\n*Notas:* ${data.notes}` : ''}`;
    }
    
    clearCart();
    setCalculatedDelivery(null);
    setDeliveryType('delivery');
    setIsCheckoutOpen(false);
    toast.success(`¡Pedido confirmado! Tu número de orden es: ${invoice.orderNumber}`);
    window.open(`https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleLoyaltyLookup = (phone: string): User | undefined => {
    const user = findUserByPhone(phone);
    if (user) { setCurrentUser(user); }
    return user;
  };

  const handleLoyaltyRegister = async (data: { name: string; phone: string; address: string }) => {
    const user = await addUser(data);
    setCurrentUser(user);
    toast.success('¡Registro exitoso! Bienvenido a VASKA BAKING');
    return user;
  };

  const handleAdminLogin = () => { setIsAdmin(true); setShowAdminLogin(false); window.location.hash = ''; };
  const handleAdminLogout = () => { setIsAdmin(false); };
  const handleBackToStore = () => { setIsAdmin(false); setShowAdminLogin(false); window.location.hash = ''; };

  if (isAdmin) {
    return (
      <AdminPanel
        onLogout={handleAdminLogout}
        onBackToStore={handleBackToStore}
        products={products}
        onUpdateProduct={updateProduct}
        onAddProduct={addProduct}
        onDeleteProduct={deleteProduct}
        users={users}
        onUpdateUser={updateUser}
        onDeleteUser={deleteUser}
        coupons={coupons}
        onAddCoupon={addCoupon}
        onUpdateCoupon={updateCoupon}
        onDeleteCoupon={deleteCoupon}
        invoices={invoices}
        onUpdateInvoiceStatus={updateInvoiceStatus}
        onDeleteInvoice={deleteInvoice}
        config={config}
        onUpdateConfig={updateConfig}
        promoBanner={promoBanner}
        onUpdatePromoBanner={updatePromoBanner}
      />
    );
  }

  if (showAdminLogin) {
    return <AdminLogin onLogin={handleAdminLogin} />;
  }

  const activeProducts = getActiveProducts();
  const itemCount = getItemCount();
  const subtotal = getSubtotal();
  const total = getTotal(config.deliveryFee);

  return (
    <div className="min-h-screen bg-white relative">
      <StarBackground />
      <Toaster position="top-center" richColors />
      <Header cartItemCount={itemCount} onCartClick={() => setIsCartOpen(true)} onLoyaltyClick={() => setIsLoyaltyOpen(true)} />
      <main className="relative z-10">
        <Hero whatsappNumber={config.whatsappNumber} instagramUrl={config.instagramUrl} />
        <Features onLoyaltyClick={() => setIsLoyaltyOpen(true)} whatsappNumber={config.whatsappNumber} />
        <Products 
          products={activeProducts} 
          onAddToCart={handleAddToCart} 
          promoMessage={promoBanner.active ? promoBanner.message : undefined}
        />
      </main>
      <div className="relative z-10">
        <Footer whatsappNumber={config.whatsappNumber} instagramUrl={config.instagramUrl} address={config.address} businessHours={config.businessHours} onAdminClick={() => setShowAdminLogin(true)} />
      </div>
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} cart={cart} onUpdateQuantity={updateQuantity} onRemoveItem={removeItem} onCheckout={handleCheckout} onOpenDeliveryMap={() => setIsDeliveryMapOpen(true)} subtotal={subtotal} deliveryFee={config.deliveryFee} total={total} itemCount={itemCount} calculatedDelivery={calculatedDelivery} deliveryType={deliveryType} onDeliveryTypeChange={setDeliveryType} />
      <LoyaltyModal isOpen={isLoyaltyOpen} onClose={() => setIsLoyaltyOpen(false)} onRegister={handleLoyaltyRegister} onLookup={handleLoyaltyLookup} checkPhoneExists={checkPhoneExists} currentUser={currentUser} />
      <CheckoutModal isOpen={isCheckoutOpen} onClose={() => setIsCheckoutOpen(false)} cart={cart} subtotal={subtotal} deliveryType={deliveryType} calculatedDelivery={calculatedDelivery} onSubmit={handleCheckoutSubmit} onLookupUser={findUserByPhone} />
      <DeliveryMap isOpen={isDeliveryMapOpen} onClose={() => setIsDeliveryMapOpen(false)} onConfirm={(distance, price, address) => { setCalculatedDelivery({ distance, price, address }); setIsDeliveryMapOpen(false); toast.success(`Delivery calculado: $${price.toFixed(2)} (${distance.toFixed(2)} km)`); }} />
    </div>
  );
}

export default App;
