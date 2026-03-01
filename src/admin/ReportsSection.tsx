import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { DollarSign, ShoppingBag, Users, TrendingUp, Calendar } from 'lucide-react';
import type { Invoice } from '@/types';

interface ReportsSectionProps {
  invoices: Invoice[];
}

export function ReportsSection({ invoices }: ReportsSectionProps) {
  const stats = useMemo(() => {
    const completedInvoices = invoices.filter(inv => inv.status !== 'cancelled');
    const totalSales = completedInvoices.reduce((sum, inv) => sum + inv.total, 0);
    const totalOrders = completedInvoices.length;
    const uniqueCustomers = new Set(completedInvoices.map(inv => inv.customerPhone)).size;
    const today = new Date().toDateString();
    const todaySales = completedInvoices.filter(inv => new Date(inv.createdAt).toDateString() === today).reduce((sum, inv) => sum + inv.total, 0);

    const last7Days = Array.from({ length: 7 }, (_, i) => { const date = new Date(); date.setDate(date.getDate() - (6 - i)); return date; });
    const dailySalesData = last7Days.map(date => {
      const dateStr = date.toDateString();
      const sales = completedInvoices.filter(inv => new Date(inv.createdAt).toDateString() === dateStr).reduce((sum, inv) => sum + inv.total, 0);
      return { date: date.toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric' }), sales };
    });

    const monthlySales: Record<string, number> = {};
    completedInvoices.forEach(inv => { const date = new Date(inv.createdAt); const key = date.toLocaleDateString('es-PA', { month: 'short', year: 'numeric' }); monthlySales[key] = (monthlySales[key] || 0) + inv.total; });
    const monthlySalesData = Object.entries(monthlySales).slice(-6).map(([month, sales]) => ({ month, sales }));

    return { totalSales, totalOrders, uniqueCustomers, todaySales, dailySalesData, monthlySalesData };
  }, [invoices]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Ventas Totales" value={`$${stats.totalSales.toFixed(2)}`} icon={DollarSign} color="bg-green-500" />
        <StatCard title="Pedidos" value={stats.totalOrders.toString()} icon={ShoppingBag} color="bg-blue-500" />
        <StatCard title="Clientes" value={stats.uniqueCustomers.toString()} icon={Users} color="bg-purple-500" />
        <StatCard title="Ventas Hoy" value={`$${stats.todaySales.toFixed(2)}`} icon={Calendar} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5" />Ventas últimos 7 días</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.dailySalesData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} /><Bar dataKey="sales" fill="#000000" /></BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5" />Ventas mensuales</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.monthlySalesData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip formatter={(value: number) => `$${value.toFixed(2)}`} /><Line type="monotone" dataKey="sales" stroke="#000000" strokeWidth={2} /></LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b"><h3 className="text-lg font-semibold">Pedidos recientes</h3></div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr><th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Orden</th><th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cliente</th><th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th><th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoices.slice(0, 5).map(inv => (
                <tr key={inv.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{inv.orderNumber}</td>
                  <td className="px-4 py-3">{inv.customerName}</td>
                  <td className="px-4 py-3">${inv.total.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">{new Date(inv.createdAt).toLocaleDateString('es-PA')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
}

function StatCard({ title, value, icon: Icon, color }: StatCardProps) {
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between">
        <div><p className="text-sm text-gray-500 mb-1">{title}</p><p className="text-2xl font-bold">{value}</p></div>
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}><Icon className="w-6 h-6 text-white" /></div>
      </div>
    </div>
  );
}
