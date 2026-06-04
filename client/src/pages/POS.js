import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Trash2, Printer, CreditCard, Wallet, Smartphone, Camera } from 'lucide-react';
import PhoneBarcodeScanner from '../components/PhoneBarcodeScanner';

const getApiUrl = () => {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `http://${hostname}:5000/api`;
    }
    return 'http://localhost:5000/api';
};

const API_URL = getApiUrl();

const toNumber = (value) => {
    const number = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(number) ? number : 0;
};

export default function POS() {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [showScanner, setShowScanner] = useState(false);
    const [showReceipt, setShowReceipt] = useState(false);
    const [lastSale, setLastSale] = useState(null);
    const [paymentMethod, setPaymentMethod] = useState('cash');
    const [discount, setDiscount] = useState(0);
    const [customerName, setCustomerName] = useState('');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const response = await axios.get(`${API_URL}/products`, { headers });
            setProducts(response.data.map((product) => ({
                ...product,
                sell_price: toNumber(product.sell_price),
                buy_price: toNumber(product.buy_price),
                stock: Number(product.stock || 0)
            })));
        } catch (error) {
            console.error('Error fetching products:', error);
        }
    };

    const addToCart = (product) => {
        const price = toNumber(product.sell_price);
        const existingItem = cart.find((item) => item.id === product.id);
        if (existingItem) {
            setCart(cart.map((item) =>
                item.id === product.id
                    ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.price }
                    : item
            ));
        } else {
            setCart([
                ...cart,
                {
                    id: product.id,
                    name: product.name,
                    price,
                    quantity: 1,
                    subtotal: price,
                    stock: Number(product.stock || 0)
                }
            ]);
        }
    };

    const handleBarcodeScan = (barcode) => {
        const trimmed = barcode?.trim();
        if (!trimmed) return;

        const product = products.find((p) => p.barcode === trimmed || String(p.barcode) === trimmed);
        if (product) {
            addToCart(product);
            alert(`✅ ${product.name} added to cart!`);
        } else {
            alert(`❌ Product not found for barcode: ${trimmed}`);
        }
    };

    const updateQuantity = (id, change) => {
        setCart(cart.map((item) => {
            if (item.id === id) {
                const newQuantity = Math.max(1, item.quantity + change);
                return { ...item, quantity: newQuantity, subtotal: newQuantity * item.price };
            }
            return item;
        }));
    };

    const removeFromCart = (id) => {
        setCart(cart.filter((item) => item.id !== id));
    };

    const calculateTotal = () => {
        const subtotal = cart.reduce((sum, item) => sum + toNumber(item.subtotal), 0);
        const discountAmount = (subtotal * toNumber(discount)) / 100;
        return {
            subtotal,
            discountAmount,
            total: subtotal - discountAmount
        };
    };

    const handleCheckout = async () => {
        if (cart.length === 0) {
            alert('Cart is empty. Add items before checkout.');
            return;
        }

        const { subtotal, discountAmount, total } = calculateTotal();

        const saleData = {
            customer_id: null,
            items: cart.map((item) => ({
                product_id: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                subtotal: item.subtotal
            })),
            total_amount: subtotal,
            discount: discountAmount,
            final_amount: total,
            payment_method: paymentMethod,
            created_by: 1
        };

        try {
            const token = localStorage.getItem('token');
            const headers = token ? { Authorization: `Bearer ${token}` } : {};
            const response = await axios.post(`${API_URL}/sales`, saleData, { headers });
            setLastSale({
                ...saleData,
                invoice_no: response.data.sale_id || 'N/A',
                date: new Date().toLocaleString(),
                customer: customerName || 'Walk-in Customer'
            });
            setShowReceipt(true);
            setCart([]);
            setCustomerName('');
            setDiscount(0);
            fetchProducts();
        } catch (error) {
            console.error('Error creating sale:', error);
            alert('Error processing sale.');
        }
    };

    const printReceipt = () => {
        window.print();
    };

    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter') {
            const trimmed = searchTerm.trim();
            if (!trimmed) return;

            const product = products.find((p) =>
                p.name.toLowerCase().includes(trimmed.toLowerCase()) ||
                String(p.barcode) === trimmed
            );

            if (product) {
                addToCart(product);
                setSearchTerm('');
            } else {
                alert('Product not found!');
            }
        }
    };

    const filteredProducts = products.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.barcode && String(p.barcode).toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const { subtotal, total } = calculateTotal();

    return (
        <div className="h-full p-6">
            <h1 className="text-2xl font-bold mb-6">Point of Sale (POS)</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <div className="mb-4">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                placeholder="Enter barcode number..."
                                onKeyPress={(e) => {
                                    if (e.key === 'Enter') {
                                        handleBarcodeScan(e.target.value);
                                        e.target.value = '';
                                    }
                                }}
                                className="flex-1 p-2 border rounded-lg"
                            />
                            <button
                                onClick={() => setShowScanner(true)}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
                            >
                                <Camera size={20} /> Scan
                            </button>
                        </div>
                    </div>

                    <div className="mb-4 relative">
                        <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search products by name or barcode..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyPress={handleSearchKeyPress}
                            className="w-full pl-10 p-2 border rounded-lg"
                        />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                        {filteredProducts.map((product) => (
                            <button
                                key={product.id}
                                onClick={() => addToCart(product)}
                                className="bg-white p-3 rounded-lg shadow hover:shadow-md text-left"
                                disabled={product.stock === 0}
                            >
                                <h3 className="font-semibold text-sm">{product.name}</h3>
                                <p className="text-xs text-gray-500">Barcode: {product.barcode || '-'}</p>
                                <p className="text-blue-600 font-bold mt-2">Rs. {toNumber(product.sell_price).toFixed(2)}</p>
                                <p className="text-xs text-gray-500">Stock: {product.stock}</p>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-4">
                    <h2 className="font-bold mb-3">Shopping Cart</h2>
                    <div className="max-h-80 overflow-y-auto mb-4">
                        {cart.map((item) => (
                            <div key={item.id} className="border-b pb-2 mb-2">
                                <div className="flex justify-between items-start gap-3">
                                    <div>
                                        <p className="font-medium text-sm">{item.name}</p>
                                        <p className="text-xs text-gray-500">Rs. {toNumber(item.price).toFixed(2)} x {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="font-bold">Rs. {toNumber(item.subtotal).toFixed(2)}</p>
                                        <div className="flex gap-1 mt-1">
                                            <button onClick={() => updateQuantity(item.id, -1)} className="px-2 py-0.5 bg-gray-200 rounded">-</button>
                                            <span className="px-2">{item.quantity}</span>
                                            <button onClick={() => updateQuantity(item.id, 1)} className="px-2 py-0.5 bg-gray-200 rounded">+</button>
                                            <button onClick={() => removeFromCart(item.id)} className="px-2 py-0.5 bg-red-500 text-white rounded">
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                        {cart.length === 0 && (
                            <p className="text-gray-500 py-8 text-center">No items in cart</p>
                        )}
                    </div>

                    {cart.length > 0 && (
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>Rs. {subtotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between items-center gap-2">
                                <span>Discount (%)</span>
                                <input
                                    type="number"
                                    value={discount}
                                    onChange={(e) => setDiscount(toNumber(e.target.value))}
                                    className="w-20 p-1 border rounded text-right"
                                    min="0"
                                    max="100"
                                />
                            </div>
                            <div className="flex justify-between font-bold text-lg">
                                <span>Total</span>
                                <span>Rs. {total.toFixed(2)}</span>
                            </div>
                            <div>
                                <label className="block text-sm mb-1">Payment Method</label>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        onClick={() => setPaymentMethod('cash')}
                                        className={`p-2 rounded ${paymentMethod === 'cash' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                                    >
                                        <Wallet size={16} /> Cash
                                    </button>
                                    <button
                                        onClick={() => setPaymentMethod('card')}
                                        className={`p-2 rounded ${paymentMethod === 'card' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                                    >
                                        <CreditCard size={16} /> Card
                                    </button>
                                    <button
                                        onClick={() => setPaymentMethod('online')}
                                        className={`p-2 rounded ${paymentMethod === 'online' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                                    >
                                        <Smartphone size={16} /> Online
                                    </button>
                                </div>
                            </div>
                            <input
                                type="text"
                                placeholder="Customer Name (optional)"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                className="w-full p-2 border rounded"
                            />
                            <button
                                onClick={handleCheckout}
                                className="w-full bg-green-600 text-white p-3 rounded-lg font-bold hover:bg-green-700"
                            >
                                Complete Sale
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {showScanner && (
                <PhoneBarcodeScanner
                    onScan={(barcode) => {
                        handleBarcodeScan(barcode);
                        setShowScanner(false);
                    }}
                    onClose={() => setShowScanner(false)}
                />
            )}

            {showReceipt && lastSale && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <div className="text-center mb-4">
                            <h2 className="text-xl font-bold">Sale Complete</h2>
                            <p>Invoice #: {lastSale.invoice_no}</p>
                            <p>{lastSale.date}</p>
                        </div>
                        <div className="mb-4">
                            <p><strong>Customer:</strong> {lastSale.customer}</p>
                            <p><strong>Payment:</strong> {lastSale.payment_method}</p>
                        </div>
                        <div className="border-t pt-3 space-y-2 mb-4">
                            {lastSale.items.map((item, index) => (
                                <div key={index} className="flex justify-between text-sm">
                                    <span>{item.name || `Product #${item.product_id}`}</span>
                                    <span>{item.quantity} x Rs. {toNumber(item.price).toFixed(2)}</span>
                                    <span>Rs. {toNumber(item.subtotal).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between font-bold text-lg mb-4">
                            <span>Total</span>
                            <span>Rs. {toNumber(lastSale.final_amount).toFixed(2)}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <button onClick={printReceipt} className="bg-blue-600 text-white p-2 rounded">Print</button>
                            <button onClick={() => setShowReceipt(false)} className="bg-gray-500 text-white p-2 rounded">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
