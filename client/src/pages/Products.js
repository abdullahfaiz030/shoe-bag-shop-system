import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Search, Camera } from 'lucide-react';
import PhoneBarcodeScanner from '../components/PhoneBarcodeScanner';

const getApiUrl = () => {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `http://${hostname}:5000/api`;
    }
    return 'http://localhost:5000/api';
};

const API_URL = getApiUrl();

export default function Products() {
    const [products, setProducts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [showScanner, setShowScanner] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        category_id: 1,
        brand: '',
        size: '',
        color: '',
        barcode: '',
        buy_price: '',
        sell_price: '',
        stock: ''
    });
    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/products`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProducts(response.data);
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const fetchCategories = () => {
        setCategories([
            { id: 1, name: 'Men Shoes' },
            { id: 2, name: 'Women Shoes' },
            { id: 3, name: 'School Bags' },
            { id: 4, name: 'Travel Bags' },
            { id: 5, name: 'Handbags' }
        ]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            if (editingProduct) {
                await axios.put(`${API_URL}/products/${editingProduct.id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post(`${API_URL}/products`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            fetchProducts();
            setShowModal(false);
            resetForm();
        } catch (error) {
            console.error('Error saving product:', error);
            alert('Error saving product');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`${API_URL}/products/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            category_id: 1,
            brand: '',
            size: '',
            color: '',
            barcode: '',
            buy_price: '',
            sell_price: '',
            stock: ''
        });
        setEditingProduct(null);
    };

    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.brand && p.brand.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (p.barcode && p.barcode.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold dark:text-white">Products</h1>
                <button
                    onClick={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
                >
                    <Plus size={20} /> Add Product
                </button>
            </div>
            
            <div className="mb-4 relative">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                <input
                    type="text"
                    placeholder="Search products by name, brand, or barcode..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 p-2 border rounded dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                />
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="p-3 text-left dark:text-white">Name</th>
                            <th className="p-3 text-left dark:text-white">Category</th>
                            <th className="p-3 text-left dark:text-white">Brand</th>
                            <th className="p-3 text-left dark:text-white">Barcode</th>
                            <th className="p-3 text-left dark:text-white">Buy Price</th>
                            <th className="p-3 text-left dark:text-white">Sell Price</th>
                            <th className="p-3 text-left dark:text-white">Stock</th>
                            <th className="p-3 text-left dark:text-white">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map((product) => (
                            <tr key={product.id} className="border-t dark:border-gray-700">
                                <td className="p-3 dark:text-white">{product.name}</td>
                                <td className="p-3 dark:text-white">{product.category_name}</td>
                                <td className="p-3 dark:text-white">{product.brand || '-'}</td>
                                <td className="p-3 dark:text-white font-mono text-sm">{product.barcode || '-'}</td>
                                <td className="p-3 dark:text-white">Rs. {product.buy_price || 0}</td>
                                <td className="p-3 dark:text-white">Rs. {product.sell_price}</td>
                                <td className={`p-3 ${product.stock < 5 ? 'text-red-600 dark:text-red-400 font-bold' : 'dark:text-white'}`}>
                                    {product.stock}
                                </td>
                                <td className="p-3">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => {
                                                setEditingProduct(product);
                                                setFormData({
                                                    name: product.name || '',
                                                    category_id: product.category_id || 1,
                                                    brand: product.brand || '',
                                                    size: product.size || '',
                                                    color: product.color || '',
                                                    barcode: product.barcode || '',
                                                    buy_price: product.buy_price || '',
                                                    sell_price: product.sell_price || '',
                                                    stock: product.stock || ''
                                                });
                                                setShowModal(true);
                                            }}
                                            className="text-blue-600 dark:text-blue-400 hover:text-blue-800"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product.id)}
                                            className="text-red-600 dark:text-red-400 hover:text-red-800"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                             </tr>
                        ))}
                    </tbody>
                 </table>
            </div>
            
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4 dark:text-white">
                            {editingProduct ? 'Edit Product' : 'Add Product'}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="Product Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    required
                                />
                                <select
                                    value={formData.category_id}
                                    onChange={(e) => setFormData({...formData, category_id: parseInt(e.target.value)})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                >
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    placeholder="Brand"
                                    value={formData.brand}
                                    onChange={(e) => setFormData({...formData, brand: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                                <input
                                    type="text"
                                    placeholder="Size"
                                    value={formData.size}
                                    onChange={(e) => setFormData({...formData, size: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                                <input
                                    type="text"
                                    placeholder="Color"
                                    value={formData.color}
                                    onChange={(e) => setFormData({...formData, color: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="Barcode (must be unique)"
                                        value={formData.barcode}
                                        onChange={(e) => setFormData({...formData, barcode: e.target.value})}
                                        className="flex-1 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowScanner(true)}
                                        className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 flex items-center justify-center"
                                        title="Scan barcode with camera"
                                    >
                                        <Camera size={18} />
                                    </button>
                                </div>
                                <input
                                    type="number"
                                    placeholder="Buying Price"
                                    value={formData.buy_price}
                                    onChange={(e) => setFormData({...formData, buy_price: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Selling Price"
                                    value={formData.sell_price}
                                    onChange={(e) => setFormData({...formData, sell_price: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    required
                                />
                                <input
                                    type="number"
                                    placeholder="Stock"
                                    value={formData.stock}
                                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    required
                                />
                                <div className="flex gap-3 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 p-2 border rounded dark:border-gray-600 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
                                    >
                                        {editingProduct ? 'Update' : 'Save'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            {showScanner && (
                <PhoneBarcodeScanner
                    onScan={(barcode) => {
                        setFormData(prev => ({ ...prev, barcode }));
                        setShowScanner(false);
                    }}
                    onClose={() => setShowScanner(false)}
                />
            )}
        </div>
    );
}