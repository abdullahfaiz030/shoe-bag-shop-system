import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Download, TrendingUp, DollarSign, Package, Users } from 'lucide-react';

const getApiUrl = () => {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `http://${hostname}:5000/api`;
    }
    return 'http://localhost:5000/api';
};

const API_URL = getApiUrl();

export default function Reports() {
    const [salesData, setSalesData] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            const [salesRes, productsRes] = await Promise.all([
                axios.get(`${API_URL}/sales`, { headers }),
                axios.get(`${API_URL}/products`, { headers })
            ]);
            setSalesData(salesRes.data);
            setProducts(productsRes.data);
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = () => {
        const totalSales = salesData.reduce((sum, sale) => sum + (sale.final_amount || 0), 0);
        const totalTransactions = salesData.length;
        const averageOrder = totalSales / (totalTransactions || 1);
        const totalProducts = products.reduce((sum, p) => sum + (p.stock || 0), 0);
        
        return { totalSales, totalTransactions, averageOrder, totalProducts };
    };

    const getChartData = () => {
        const salesByDay = {};
        salesData.forEach(sale => {
            const date = new Date(sale.created_at).toLocaleDateString();
            salesByDay[date] = (salesByDay[date] || 0) + (sale.final_amount || 0);
        });
        return Object.entries(salesByDay).map(([date, amount]) => ({ date, amount }));
    };

    const getPaymentMethodData = () => {
        const methods = { cash: 0, card: 0, online: 0 };
        salesData.forEach(sale => {
            if (sale.payment_method && methods.hasOwnProperty(sale.payment_method)) {
                methods[sale.payment_method] += (sale.final_amount || 0);
            }
        });
        return Object.entries(methods).map(([name, value]) => ({ name, value }));
    };

    const stats = calculateStats();
    const chartData = getChartData();
    const paymentData = getPaymentMethodData();
    const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

    const exportToExcel = () => {
        const csv = [
            ['Invoice No', 'Date', 'Customer', 'Total', 'Payment Method'],
            ...salesData.map(sale => [
                sale.id,
                new Date(sale.created_at).toLocaleString(),
                sale.customer_name || 'Walk-in',
                sale.final_amount || 0,
                sale.payment_method || 'N/A'
            ])
        ].map(row => row.join(',')).join('\n');
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `sales_report_${new Date().toISOString()}.csv`;
        a.click();
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64 dark:text-white">Loading reports...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold dark:text-white">Reports & Analytics</h1>
                <button
                    onClick={exportToExcel}
                    className="bg-green-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-green-700"
                >
                    <Download size={20} /> Export to Excel
                </button>
            </div>
            
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Total Revenue</p>
                            <p className="text-2xl font-bold text-green-600 dark:text-green-400">Rs. {stats.totalSales.toLocaleString()}</p>
                        </div>
                        <DollarSign className="text-green-500" size={32} />
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Transactions</p>
                            <p className="text-2xl font-bold dark:text-white">{stats.totalTransactions}</p>
                        </div>
                        <TrendingUp className="text-blue-500" size={32} />
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Average Order</p>
                            <p className="text-2xl font-bold dark:text-white">Rs. {Math.round(stats.averageOrder)}</p>
                        </div>
                        <Package className="text-purple-500" size={32} />
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Total Stock</p>
                            <p className="text-2xl font-bold dark:text-white">{stats.totalProducts}</p>
                        </div>
                        <Users className="text-orange-500" size={32} />
                    </div>
                </div>
            </div>
            
            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="font-bold mb-4 dark:text-white">Sales Trend</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="date" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none' }} />
                            <Legend />
                            <Line type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={2} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                    <h2 className="font-bold mb-4 dark:text-white">Payment Methods</h2>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={paymentData}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {paymentData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            {/* Recent Sales Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                <div className="p-4 border-b dark:border-gray-700">
                    <h2 className="font-bold dark:text-white">Recent Transactions</h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                                <th className="p-3 text-left dark:text-white">Invoice #</th>
                                <th className="p-3 text-left dark:text-white">Date</th>
                                <th className="p-3 text-left dark:text-white">Customer</th>
                                <th className="p-3 text-left dark:text-white">Amount</th>
                                <th className="p-3 text-left dark:text-white">Payment</th>
                            </tr>
                        </thead>
                        <tbody>
                            {salesData.slice(0, 20).map((sale) => (
                                <tr key={sale.id} className="border-t dark:border-gray-700">
                                    <td className="p-3 dark:text-white">{sale.id}</td>
                                    <td className="p-3 dark:text-white">{new Date(sale.created_at).toLocaleString()}</td>
                                    <td className="p-3 dark:text-white">{sale.customer_name || 'Walk-in'}</td>
                                    <td className="p-3 font-bold text-green-600 dark:text-green-400">Rs. {sale.final_amount}</td>
                                    <td className="p-3 capitalize dark:text-white">{sale.payment_method}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}