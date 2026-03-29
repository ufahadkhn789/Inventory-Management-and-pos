import React, { useEffect, useState } from 'react';
import { collection, query, onSnapshot, where, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { Product, Sale } from '../types';
import { 
  TrendingUp, 
  Package, 
  AlertTriangle, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart
} from 'lucide-react';
import { formatCurrency } from '../lib/utils';
import { format, subDays, startOfDay } from 'date-fns';

export const Dashboard: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const productsUnsubscribe = onSnapshot(collection(db, 'products'), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    });

    const today = startOfDay(new Date());
    const salesQuery = query(
      collection(db, 'sales'),
      where('createdAt', '>=', today.toISOString()),
      orderBy('createdAt', 'desc')
    );

    const salesUnsubscribe = onSnapshot(salesQuery, (snapshot) => {
      setSales(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale)));
      setLoading(false);
    });

    return () => {
      productsUnsubscribe();
      salesUnsubscribe();
    };
  }, []);

  const lowStockProducts = products.filter(p => p.stock_quantity <= p.low_stock_threshold);
  const totalRevenueToday = sales.reduce((sum, sale) => sum + sale.total_price, 0);
  const totalSalesToday = sales.length;

  const stats = [
    { 
      label: "Today's Revenue", 
      value: formatCurrency(totalRevenueToday), 
      icon: DollarSign, 
      color: "bg-emerald-50 text-emerald-600",
      trend: "+12.5%",
      trendUp: true
    },
    { 
      label: "Today's Sales", 
      value: totalSalesToday.toString(), 
      icon: TrendingUp, 
      color: "bg-blue-50 text-blue-600",
      trend: "+5.2%",
      trendUp: true
    },
    { 
      label: "Total Products", 
      value: products.length.toString(), 
      icon: Package, 
      color: "bg-purple-50 text-purple-600",
      trend: "0.0%",
      trendUp: true
    },
    { 
      label: "Low Stock Items", 
      value: lowStockProducts.length.toString(), 
      icon: AlertTriangle, 
      color: lowStockProducts.length > 0 ? "bg-red-50 text-red-600" : "bg-gray-50 text-gray-600",
      trend: lowStockProducts.length > 0 ? "Action Required" : "All Good",
      trendUp: false
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
        <p className="text-gray-500">Here's what's happening with your store today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={stat.color + " p-3 rounded-xl"}>
                <stat.icon size={24} />
              </div>
              <div className={`flex items-center gap-1 text-sm font-medium ${stat.trendUp ? 'text-emerald-600' : 'text-amber-600'}`}>
                {stat.trend}
                {stat.trendUp ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Alerts */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <AlertTriangle size={20} className="text-amber-500" />
              Low Stock Alerts
            </h2>
            <span className="px-2 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-full">
              {lowStockProducts.length} Items
            </span>
          </div>
          <div className="divide-y max-h-[400px] overflow-y-auto">
            {lowStockProducts.length > 0 ? (
              lowStockProducts.map((product) => (
                <div key={product.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div>
                    <p className="font-semibold text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500">Threshold: {product.low_stock_threshold}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-red-600">{product.stock_quantity}</p>
                    <p className="text-[10px] uppercase font-bold text-gray-400">Remaining</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-gray-500">
                <Package size={48} className="mx-auto mb-4 opacity-10" />
                <p>All products are well-stocked.</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Sales */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-500" />
              Recent Sales
            </h2>
            <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">
              Today
            </span>
          </div>
          <div className="divide-y max-h-[400px] overflow-y-auto">
            {sales.length > 0 ? (
              sales.map((sale) => (
                <div key={sale.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 font-bold text-xs">
                      {sale.cashierName.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{sale.items.length} items sold</p>
                      <p className="text-xs text-gray-500">{format(new Date(sale.createdAt), 'hh:mm a')}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{formatCurrency(sale.total_price)}</p>
                    <p className="text-[10px] uppercase font-bold text-gray-400">Total</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-gray-500">
                <ShoppingCart size={48} className="mx-auto mb-4 opacity-10" />
                <p>No sales recorded today yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
