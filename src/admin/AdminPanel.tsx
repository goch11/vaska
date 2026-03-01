import { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  Users,
  Tag,
  Percent,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BillingSection } from './BillingSection';
import { ProductsSection } from './ProductsSection';
import { UsersSection } from './UsersSection';
import { CouponsSection } from './CouponsSection';
import { PromosSection } from './PromosSection';
import { ReportsSection } from './ReportsSection';
import { ConfigSection } from './ConfigSection';
import type {
  Product,
  User,
  Coupon,
  Invoice,
  SiteConfig,
  PromoBanner,
} from '@/types';

interface AdminPanelProps {
  onLogout: () => void;
  onBackToStore: () => void;
  products: Product[];
  onUpdateProduct: (id: string, updates: Partial<Product>) => void;
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onDeleteProduct: (id: string) => void;
  users: User[];
  onUpdateUser: (id: string, updates: Partial<User>) => void;
  onDeleteUser: (id: string) => void;
  coupons: Coupon[];
  onAddCoupon: (coupon: Omit<Coupon, 'id' | 'usageCount'>) => void;
  onUpdateCoupon: (id: string, updates: Partial<Coupon>) => void;
  onDeleteCoupon: (id: string) => void;
  invoices: Invoice[];
  onUpdateInvoiceStatus: (id: string, status: Invoice['status']) => void;
  onDeleteInvoice: (id: string) => void;
  config: SiteConfig;
  onUpdateConfig: (updates: Partial<SiteConfig>) => void;
  promoBanner: PromoBanner;
  onUpdatePromoBanner: (updates: Partial<PromoBanner>) => void;
}

type Section = 'billing' | 'products' | 'users' | 'coupons' | 'promos' | 'reports' | 'config';

const menuItems: { id: Section; label: string; icon: React.ElementType }[] = [
  { id: 'billing', label: 'Facturación', icon: LayoutDashboard },
  { id: 'products', label: 'Productos', icon: Package },
  { id: 'users', label: 'Clientes', icon: Users },
  { id: 'coupons', label: 'Cupones', icon: Tag },
  { id: 'promos', label: 'Promociones', icon: Percent },
  { id: 'reports', label: 'Reportes', icon: BarChart3 },
  { id: 'config', label: 'Configuración', icon: Settings },
];

export function AdminPanel({
  onLogout,
  onBackToStore,
  products,
  onUpdateProduct,
  onAddProduct,
  onDeleteProduct,
  users,
  onUpdateUser,
  onDeleteUser,
  coupons,
  onAddCoupon,
  onUpdateCoupon,
  onDeleteCoupon,
  invoices: _invoices,
  onUpdateInvoiceStatus: _onUpdateInvoiceStatus,
  onDeleteInvoice: _onDeleteInvoice,
  config,
  onUpdateConfig,
  promoBanner,
  onUpdatePromoBanner,
}: AdminPanelProps) {
  const [activeSection, setActiveSection] = useState<Section>('billing');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderSection = () => {
    switch (activeSection) {
      case 'billing':
        return (
          <BillingSection
            products={products}
          />
        );
      case 'products':
        return (
          <ProductsSection
            products={products}
            onUpdate={onUpdateProduct}
            onAdd={onAddProduct}
            onDelete={onDeleteProduct}
          />
        );
      case 'users':
        return (
          <UsersSection
            users={users}
            onUpdate={onUpdateUser}
            onDelete={onDeleteUser}
          />
        );
      case 'coupons':
        return (
          <CouponsSection
            coupons={coupons}
            onAdd={onAddCoupon}
            onUpdate={onUpdateCoupon}
            onDelete={onDeleteCoupon}
          />
        );
      case 'promos':
        return (
          <PromosSection
            promoBanner={promoBanner}
            onUpdate={onUpdatePromoBanner}
          />
        );
      case 'reports':
        return <ReportsSection invoices={_invoices} />;
      case 'config':
        return (
          <ConfigSection
            config={config}
            onUpdate={onUpdateConfig}
          />
        );
      default:
        return null;
    }
  };

  const handleMenuClick = (section: Section) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block bg-white shadow-lg transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-16'
        }`}
      >
        <div className="p-4 border-b flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <span className="font-semibold">Admin</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <ChevronLeft
              className={`w-5 h-5 transition-transform ${
                sidebarOpen ? '' : 'rotate-180'
              }`}
            />
          </button>
        </div>

        <nav className="p-2 space-y-1">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveSection(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                activeSection === item.id
                  ? 'bg-black text-white'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {sidebarOpen && <span className="text-sm font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-2 border-t bg-white">
          <button
            onClick={onBackToStore}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">Volver a la tienda</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 bg-white shadow-lg z-50 w-64 transform transition-transform duration-300 md:hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-4 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">V</span>
            </div>
            <span className="font-semibold">Admin</span>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="p-1 hover:bg-gray-100 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="p-2 space-y-1">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => handleMenuClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-colors ${
                activeSection === item.id
                  ? 'bg-black text-white'
                  : 'hover:bg-gray-100 text-gray-700'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-2 border-t bg-white">
          <button
            onClick={onBackToStore}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-medium">Volver a la tienda</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto min-w-0">
        {/* Mobile Header */}
        <header className="bg-white shadow-sm px-4 py-3 flex items-center justify-between md:hidden">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold truncate">
            {menuItems.find(item => item.id === activeSection)?.label}
          </h1>
          <Button variant="outline" onClick={onLogout} size="sm">
            Salir
          </Button>
        </header>

        {/* Desktop Header */}
        <header className="hidden md:flex bg-white shadow-sm px-6 py-4 items-center justify-between">
          <h1 className="text-xl font-semibold">
            {menuItems.find(item => item.id === activeSection)?.label}
          </h1>
          <Button variant="outline" onClick={onLogout} size="sm">
            Cerrar sesión
          </Button>
        </header>

        <div className="p-4 md:p-6">{renderSection()}</div>
      </main>
    </div>
  );
}
