import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Search, Phone, MapPin, Award } from 'lucide-react';

const getApiUrl = () => {
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        return `http://${hostname}:5000/api`;
    }
    return 'http://localhost:5000/api';
};

const API_URL = getApiUrl();

export default function Customers() {
    const [customers, setCustomers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        address: ''
    });

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_URL}/customers`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCustomers(response.data);
        } catch (error) {
            console.error('Error fetching customers:', error);
            setCustomers([
                { id: 1, name: 'John Doe', phone: '9876543210', address: '123 Main St', total_spent: 15000, points: 150 },
                { id: 2, name: 'Jane Smith', phone: '9876543211', address: '456 Oak Ave', total_spent: 25000, points: 250 }
            ]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            if (editingCustomer) {
                await axios.put(`${API_URL}/customers/${editingCustomer.id}`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            } else {
                await axios.post(`${API_URL}/customers`, formData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            }
            fetchCustomers();
            setShowModal(false);
            resetForm();
        } catch (error) {
            console.error('Error saving customer:', error);
            alert('Error saving customer');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`${API_URL}/customers/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchCustomers();
            } catch (error) {
                console.error('Error deleting customer:', error);
            }
        }
    };

    const resetForm = () => {
        setFormData({ name: '', phone: '', address: '' });
        setEditingCustomer(null);
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.phone.includes(searchTerm)
    );

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold dark:text-white">Customers</h1>
                <button
                    onClick={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                    className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
                >
                    <Plus size={20} /> Add Customer
                </button>
            </div>
            
            <div className="mb-4 relative">
                <Search className="absolute left-3 top-2.5 text-gray-400" size={20} />
                <input
                    type="text"
                    placeholder="Search by name or phone..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 p-2 border rounded dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCustomers.map((customer) => (
                    <div key={customer.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
                        <div className="flex justify-between items-start mb-3">
                            <div>
                                <h3 className="font-bold text-lg dark:text-white">{customer.name}</h3>
                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    <Phone size={14} /> {customer.phone}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    <MapPin size={14} /> {customer.address || 'No address'}
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => {
                                        setEditingCustomer(customer);
                                        setFormData(customer);
                                        setShowModal(true);
                                    }} 
                                    className="text-blue-600 dark:text-blue-400 hover:text-blue-800"
                                >
                                    <Edit size={18} />
                                </button>
                                <button 
                                    onClick={() => handleDelete(customer.id)} 
                                    className="text-red-600 dark:text-red-400 hover:text-red-800"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                        <div className="border-t dark:border-gray-700 pt-3 mt-2">
                            <div className="flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                    <Award size={16} className="text-yellow-500" />
                                    <span className="text-sm dark:text-gray-300">Loyalty Points:</span>
                                </div>
                                <span className="font-bold text-yellow-600">{customer.points || 0}</span>
                            </div>
                            <div className="flex justify-between items-center mt-1">
                                <span className="text-sm dark:text-gray-300">Total Spent:</span>
                                <span className="font-bold text-green-600">Rs. {customer.total_spent || 0}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-96">
                        <h2 className="text-xl font-bold mb-4 dark:text-white">
                            {editingCustomer ? 'Edit Customer' : 'Add Customer'}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-3">
                                <input
                                    type="text"
                                    placeholder="Full Name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    required
                                />
                                <input
                                    type="tel"
                                    placeholder="Phone Number"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    required
                                />
                                <textarea
                                    placeholder="Address"
                                    value={formData.address}
                                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                                    className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    rows="3"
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
                                        {editingCustomer ? 'Update' : 'Save'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}