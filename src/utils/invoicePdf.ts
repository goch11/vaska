import jsPDF from 'jspdf';
import type { Invoice } from '@/types';

export function generateInvoicePDF(invoice: Invoice, businessInfo: {
  name: string;
  phone?: string;
  whatsappNumber: string;
  address: string;
  logo?: string;
}): jsPDF {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Colors
  const goldColor = [212, 175, 55];
  const blackColor = [0, 0, 0];
  const grayColor = [100, 100, 100];
  
  let yPos = 20;
  
  // Header with logo area
  doc.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.rect(0, 0, pageWidth, 50, 'F');
  
  // Business Name
  doc.setFontSize(24);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text(businessInfo.name.toUpperCase(), 20, 35);
  
  // Tagline
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Tartas Vascas Artesanales', 20, 42);
  
  yPos = 65;
  
  // Invoice Title
  doc.setFontSize(18);
  doc.setTextColor(blackColor[0], blackColor[1], blackColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('FACTURA', 20, yPos);
  
  // Order Number
  doc.setFontSize(12);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
  doc.text(`Orden: ${invoice.orderNumber}`, pageWidth - 20, yPos, { align: 'right' });
  
  yPos += 15;
  
  // Date
  doc.setFontSize(10);
  const date = new Date(invoice.createdAt).toLocaleDateString('es-PA', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  doc.text(`Fecha: ${date}`, 20, yPos);
  
  yPos += 20;
  
  // Customer Info Section
  doc.setFillColor(245, 245, 245);
  doc.rect(15, yPos - 5, pageWidth - 30, 35, 'F');
  
  doc.setFontSize(11);
  doc.setTextColor(blackColor[0], blackColor[1], blackColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE', 20, yPos + 5);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(`Nombre: ${invoice.customerName}`, 20, yPos + 12);
  doc.text(`Teléfono: ${invoice.customerPhone}`, 20, yPos + 19);
  if (invoice.customerAddress) {
    doc.text(`Dirección: ${invoice.customerAddress}`, 20, yPos + 26);
  }
  
  yPos += 45;
  
  // Items Table Header
  doc.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.rect(15, yPos - 5, pageWidth - 30, 10, 'F');
  
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('Producto', 20, yPos);
  doc.text('Cant.', pageWidth - 80, yPos, { align: 'center' });
  doc.text('Precio', pageWidth - 50, yPos, { align: 'center' });
  doc.text('Total', pageWidth - 20, yPos, { align: 'right' });
  
  yPos += 10;
  
  // Items
  doc.setTextColor(blackColor[0], blackColor[1], blackColor[2]);
  doc.setFont('helvetica', 'normal');
  
  invoice.items.forEach((item, index) => {
    // Alternate row background
    if (index % 2 === 1) {
      doc.setFillColor(250, 250, 250);
      doc.rect(15, yPos - 5, pageWidth - 30, 8, 'F');
    }
    
    doc.text(`${item.productName} (${item.sizeName})`, 20, yPos);
    doc.text(item.quantity.toString(), pageWidth - 80, yPos, { align: 'center' });
    doc.text(`$${item.price.toFixed(2)}`, pageWidth - 50, yPos, { align: 'center' });
    doc.text(`$${(item.price * item.quantity).toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
    
    yPos += 8;
  });
  
  yPos += 10;
  
  // Totals Section
  const totalsX = pageWidth - 80;
  
  doc.setFontSize(10);
  doc.text('Subtotal:', totalsX, yPos);
  doc.text(`$${invoice.subtotal.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
  
  yPos += 7;
  
  if (invoice.discount > 0) {
    doc.setTextColor(0, 150, 0);
    doc.text(`Descuento (${invoice.discount}%):`, totalsX, yPos);
    const discountAmount = invoice.subtotal * (invoice.discount / 100);
    doc.text(`-$${discountAmount.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
    doc.setTextColor(blackColor[0], blackColor[1], blackColor[2]);
    yPos += 7;
  }
  
  if (invoice.deliveryFee > 0) {
    doc.text('Delivery:', totalsX, yPos);
    doc.text(`$${invoice.deliveryFee.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
    yPos += 7;
  }
  
  // Total line
  doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.line(totalsX - 10, yPos, pageWidth - 15, yPos);
  yPos += 7;
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL:', totalsX, yPos);
  doc.text(`$${invoice.total.toFixed(2)}`, pageWidth - 20, yPos, { align: 'right' });
  
  yPos += 20;
  
  // Payment Method
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const paymentMethods: Record<string, string> = {
    cash: 'Efectivo',
    card: 'Tarjeta',
    transfer: 'Transferencia/Yappy'
  };
  doc.text(`Método de pago: ${paymentMethods[invoice.paymentMethod] || invoice.paymentMethod}`, 20, yPos);
  
  yPos += 10;
  
  // Status
  const statusLabels: Record<string, string> = {
    pending: 'Pendiente',
    confirmed: 'Confirmado',
    preparing: 'Preparando',
    ready: 'Listo',
    delivered: 'Entregado',
    cancelled: 'Cancelado'
  };
  doc.text(`Estado: ${statusLabels[invoice.status] || invoice.status}`, 20, yPos);
  
  yPos += 20;
  
  // Notes
  if (invoice.notes) {
    doc.setFillColor(245, 245, 245);
    doc.rect(15, yPos - 5, pageWidth - 30, 20, 'F');
    doc.setFontSize(9);
    doc.setTextColor(grayColor[0], grayColor[1], grayColor[2]);
    doc.text('Notas:', 20, yPos);
    doc.text(invoice.notes, 20, yPos + 6);
    yPos += 25;
  }
  
  // Footer
  yPos = doc.internal.pageSize.getHeight() - 30;
  doc.setFillColor(goldColor[0], goldColor[1], goldColor[2]);
  doc.rect(0, yPos, pageWidth, 30, 'F');
  
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('¡Gracias por tu compra!', pageWidth / 2, yPos + 10, { align: 'center' });
  doc.text(`${businessInfo.address}`, pageWidth / 2, yPos + 16, { align: 'center' });
  doc.text(`WhatsApp: ${businessInfo.whatsappNumber}`, pageWidth / 2, yPos + 22, { align: 'center' });
  
  return doc;
}

export function downloadInvoicePDF(invoice: Invoice, businessInfo: {
  name: string;
  phone?: string;
  whatsappNumber: string;
  address: string;
  logo?: string;
}): void {
  const doc = generateInvoicePDF(invoice, businessInfo);
  doc.save(`factura-${invoice.orderNumber}.pdf`);
}

export function sendInvoiceByEmail(invoice: Invoice, businessInfo: {
  name: string;
  phone?: string;
  whatsappNumber: string;
  address: string;
  logo?: string;
}, customerEmail: string): void {
  // In a real implementation, this would send the PDF to a backend
  // For now, we'll open the default email client with a pre-filled message
  const subject = encodeURIComponent(`Factura ${invoice.orderNumber} - ${businessInfo.name}`);
  const body = encodeURIComponent(`
Estimado/a ${invoice.customerName},

Adjunto encontrará su factura ${invoice.orderNumber}.

Total: $${invoice.total.toFixed(2)}

Gracias por su preferencia.

${businessInfo.name}
Tel: ${businessInfo.whatsappNumber}
  `);
  
  window.open(`mailto:${customerEmail}?subject=${subject}&body=${body}`);
}
