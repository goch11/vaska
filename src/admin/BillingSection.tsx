import { useState } from 'react';
import { Search, Trash2, Plus, Minus, FileDown, ShoppingCart, Package, User, Phone, CreditCard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import jsPDF from 'jspdf';
import type { Product } from '@/types';

interface CartItem {
  productId: string;
  productName: string;
  sizeName: string;
  price: number;
  quantity: number;
}

interface BillingSectionProps {
  products: Product[];
}

export function BillingSection({ products }: BillingSectionProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [deliveryCost, setDeliveryCost] = useState<number>(0);
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<string>('Yappy');
  const [search, setSearch] = useState('');

  const activeProducts = products.filter(p => p.active);
  const filteredProducts = activeProducts.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product: Product, size: { id: string; name: string; price: number }) => {
    const existingItem = cart.find(item => 
      item.productId === product.id && item.sizeName === size.name
    );

    if (existingItem) {
      setCart(cart.map(item => 
        item.productId === product.id && item.sizeName === size.name
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        productId: product.id,
        productName: product.name,
        sizeName: size.name,
        price: size.price,
        quantity: 1
      }]);
    }
  };

  const updateQuantity = (index: number, delta: number) => {
    const newCart = [...cart];
    newCart[index].quantity += delta;
    if (newCart[index].quantity <= 0) {
      newCart.splice(index, 1);
    }
    setCart(newCart);
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = subtotal + deliveryCost;

  const generateInvoiceNumber = () => {
    const date = new Date();
    const prefix = 'VSK';
    const timestamp = date.getTime().toString().slice(-6);
    return `${prefix}-${timestamp}`;
  };

  const generatePDF = () => {
    if (cart.length === 0) return;

    const doc = new jsPDF();
    const invoiceNumber = generateInvoiceNumber();
    const date = new Date().toLocaleDateString('es-PA', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });

    // ===== FACTURA CON DISEÑO LIMPIO =====
    const pageWidth = 210;
    const margin = 15;
    let yPos = 20;

    // Logo y nombre de empresa
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('VASKA BAKING', pageWidth / 2, yPos, { align: 'center' });
    yPos += 8;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Tartas Vascas Artesanales', pageWidth / 2, yPos, { align: 'center' });
    yPos += 6;

    // Línea separadora
    doc.setDrawColor(0, 0, 0);
    doc.setLineWidth(0.5);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // Información de la factura
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('FACTURA', margin, yPos);
    doc.setFont('helvetica', 'normal');
    doc.text(`#: ${invoiceNumber}`, margin + 30, yPos);
    yPos += 7;

    doc.text(`Fecha: ${date}`, margin, yPos);
    yPos += 7;

    if (customerName) {
      doc.text(`Cliente: ${customerName}`, margin, yPos);
      yPos += 7;
    }

    if (customerPhone) {
      doc.text(`Tel: ${customerPhone}`, margin, yPos);
      yPos += 7;
    }

    // Línea separadora
    yPos += 3;
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // Encabezados de tabla
    doc.setFont('helvetica', 'bold');
    doc.text('CANT', margin, yPos);
    doc.text('DESCRIPCIÓN', margin + 20, yPos);
    doc.text('PRECIO', pageWidth - margin - 5, yPos, { align: 'right' });
    yPos += 7;

    doc.setFont('helvetica', 'normal');

    // Productos
    cart.forEach((item) => {
      const cantText = `${item.quantity}x`;
      const descText = `${item.productName} (${item.sizeName})`;
      const priceText = `$${(item.price * item.quantity).toFixed(2)}`;

      doc.text(cantText, margin, yPos);
      
      // Truncar descripción si es muy larga
      const maxDescWidth = 90;
      const descLines = doc.splitTextToSize(descText, maxDescWidth);
      doc.text(descLines, margin + 20, yPos);
      
      doc.text(priceText, pageWidth - margin - 5, yPos, { align: 'right' });
      yPos += 6;
    });

    // Línea separadora antes de totales
    yPos += 5;
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // Totales alineados a la derecha
    const colX = pageWidth - margin - 60;
    const valueX = pageWidth - margin - 5;

    doc.setFont('helvetica', 'normal');
    doc.text('Subtotal:', colX, yPos);
    doc.text(`$${subtotal.toFixed(2)}`, valueX, yPos, { align: 'right' });
    yPos += 7;

    if (deliveryCost > 0) {
      doc.text('Delivery:', colX, yPos);
      doc.text(`$${deliveryCost.toFixed(2)}`, valueX, yPos, { align: 'right' });
      yPos += 7;
    }

    // Total en negrita
    doc.setFont('helvetica', 'bold');
    doc.text('TOTAL:', colX, yPos);
    doc.text(`$${total.toFixed(2)}`, valueX, yPos, { align: 'right' });
    yPos += 10;

    // Línea separadora
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // Método de pago
    doc.setFont('helvetica', 'normal');
    doc.text(`Método de pago: ${paymentMethod}`, margin, yPos);
    yPos += 15;

    // Mensaje de agradecimiento
    doc.setFontSize(10);
    doc.text('¡Gracias por su compra!', pageWidth / 2, yPos, { align: 'center' });

    doc.save(`factura-${invoiceNumber}.pdf`);
  };

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col lg:flex-row gap-4">
      {/* Left Column - Products */}
      <div className="flex-1 flex flex-col bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              placeholder="Buscar productos..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-auto p-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {filteredProducts.map(product => (
              <div key={product.id} className="border rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                <div className="aspect-square bg-gray-100 relative">
                  {product.images.length > 0 ? (
                    <img 
                      src={product.images[0]} 
                      alt={product.name} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Package className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="p-2">
                  <p className="font-medium text-sm truncate">{product.name}</p>
                  <div className="mt-2 space-y-1">
                    {product.sizes.map(size => (
                      <button
                        key={size.id}
                        onClick={() => addToCart(product, size)}
                        className="w-full text-xs py-1 px-2 bg-black text-white rounded hover:bg-gray-800 transition-colors flex justify-between"
                      >
                        <span>{size.name}</span>
                        <span>${size.price}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column - Cart */}
      <div className="w-full lg:w-96 bg-white rounded-lg shadow flex flex-col">
        <div className="p-4 border-b bg-black text-white rounded-t-lg">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <h3 className="font-semibold">Carrito de Venta</h3>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <ShoppingCart className="w-12 h-12 mb-2" />
              <p className="text-sm">El carrito está vacío</p>
              <p className="text-xs">Haz clic en un producto para agregar</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item, index) => (
                <div key={`${item.productId}-${item.sizeName}`} className="border rounded-lg p-3">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium text-sm">{item.productName}</p>
                      <p className="text-xs text-gray-500">{item.sizeName}</p>
                    </div>
                    <button 
                      onClick={() => removeFromCart(index)}
                      className="text-red-500 hover:bg-red-50 p-1 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center border rounded">
                      <button 
                        onClick={() => updateQuantity(index, -1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-100"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-sm">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(index, 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-gray-100"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">${item.price} c/u</p>
                      <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Totals */}
        <div className="p-4 border-t bg-gray-50 space-y-4">
          {/* Customer Name */}
          <div>
            <Label className="text-sm flex items-center gap-1 mb-2">
              <User className="w-4 h-4" />
              Nombre del cliente
            </Label>
            <Input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Ej: Juan Pérez"
            />
          </div>

          {/* Customer Phone */}
          <div>
            <Label className="text-sm flex items-center gap-1 mb-2">
              <Phone className="w-4 h-4" />
              Teléfono del cliente
            </Label>
            <Input
              type="text"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="Ej: 6804-8792"
            />
          </div>

          {/* Payment Method */}
          <div>
            <Label className="text-sm flex items-center gap-1 mb-2">
              <CreditCard className="w-4 h-4" />
              Método de pago
            </Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Yappy">Yappy</SelectItem>
                <SelectItem value="Efectivo">Efectivo</SelectItem>
                <SelectItem value="Transferencia">Transferencia</SelectItem>
                <SelectItem value="Tarjeta">Tarjeta</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Delivery Cost */}
          <div>
            <Label className="text-sm">Costo de delivery (opcional)</Label>
            <Input
              type="number"
              value={deliveryCost || ''}
              onChange={(e) => setDeliveryCost(parseFloat(e.target.value) || 0)}
              placeholder="0.00"
              className="mt-1"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal productos:</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {deliveryCost > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery:</span>
                <span>${deliveryCost.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>TOTAL:</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <Button 
            onClick={generatePDF}
            disabled={cart.length === 0}
            className="w-full bg-black hover:bg-gray-800"
          >
            <FileDown className="w-4 h-4 mr-2" />
            Generar PDF
          </Button>
        </div>
      </div>
    </div>
  );
}
