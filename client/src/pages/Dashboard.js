import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShoppingCart, Package, AlertTriangle, Users } from 'lucide-react';

const getApiUrl = () => {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `http://${hostname}:5000/api`;
    }
    return 'http://localhost:5000/api';
};

const API_URL = getApiUrl();

export default function Dashboard() {
    const [stats, setStats] = useState({
        todaySales: 0,
        totalProducts: 0,
        lowStock: 0,
        totalCustomers: 0
    });
    const [recentSales, setRecentSales] = useState([]);
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            
            const [statsRes, salesRes, lowStockRes] = await Promise.all([
                axios.get(`${API_URL}/dashboard/stats`, { headers }),
                axios.get(`${API_URL}/dashboard/recent-sales`, { headers }),
                axios.get(`${API_URL}/dashboard/low-stock`, { headers })
            ]);
            
            setStats(statsRes.data);
            setRecentSales(salesRes.data);
            setLowStockProducts(lowStockRes.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { title: "Today's Sales", value: `Rs. ${stats.todaySales}`, icon: ShoppingCart, color: 'bg-blue-500' },
        { title: 'Total Products', value: stats.totalProducts, icon: Package, color: 'bg-green-500' },
        { title: 'Low Stock Alert', value: stats.lowStock, icon: AlertTriangle, color: 'bg-red-500' },
        { title: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'bg-purple-500' },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="text-gray-500 dark:text-gray-400">Loading dashboard...</div>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-2xl font-bold mb-6 dark:text-white">Dashboard</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((card, i) => {
                    const Icon = card.icon;
                    return (
                        <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 dark:text-gray-400 text-sm">{card.title}</p>
                                    <p className="text-2xl font-bold mt-1 dark:text-white">{card.value}</p>
                                </div>
                                <div className={`${card.color} p-3 rounded-full`}>
                                    <Icon className="text-white" size={24} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="font-bold mb-4 dark:text-white">Recent Sales</h2>
                    <div className="space-y-3">
                        {recentSales.map((sale) => (
                            <div key={sale.id} className="flex justify-between items-center border-b dark:border-gray-700 pb-2">
                                <div>
                                    <p className="font-medium dark:text-white">Invoice #{sale.id}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{sale.customer_name}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-green-600 dark:text-green-400">Rs. {sale.final_amount}</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{sale.payment_method}</p>
                                </div>
                            </div>
                        ))}
                        {recentSales.length === 0 && (
                            <p className="text-gray-500 dark:text-gray-400 text-center">No sales yet</p>
                        )}
                    </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="font-bold mb-4 text-red-600 dark:text-red-400">⚠ Low Stock Alert</h2>
                    <div className="space-y-3">
                        {lowStockProducts.map((product) => (
                            <div key={product.id} className="flex justify-between items-center border-b dark:border-gray-700 pb-2">
                                <span className="font-medium dark:text-white">{product.name}</span>
                                <span className="text-red-600 dark:text-red-400 font-bold">{product.stock} left</span>
                            </div>
                        ))}
                        {lowStockProducts.length === 0 && (
                            <p className="text-green-600 dark:text-green-400">✓ All products have sufficient stock</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}