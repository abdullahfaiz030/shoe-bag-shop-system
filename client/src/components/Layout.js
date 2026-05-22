import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { 
    LayoutDashboard, 
    Package, 
    ShoppingCart, 
    Users, 
    BarChart3, 
    Settings, 
    LogOut,
    Menu,
    X,
    Moon,
    Sun
} from 'lucide-react';

export default function Layout() {
    const navigate = useNavigate();
    const location = useLocation();
    const { logout, user } = useAuth();
    const { darkMode, toggleDarkMode } = useTheme();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const menuItems = [
        { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
        { name: 'Products', icon: Package, path: '/products' },
        { name: 'POS', icon: ShoppingCart, path: '/pos' },
        { name: 'Customers', icon: Users, path: '/customers' },
        { name: 'Reports', icon: BarChart3, path: '/reports' },
        { name: 'Settings', icon: Settings, path: '/settings' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
            {/* Sidebar */}
            <div className={`${sidebarOpen ? 'w-64' : 'w-20'} bg-gray-900 dark:bg-gray-950 text-white transition-all duration-300 flex flex-col`}>
                <div className="p-4 flex items-center justify-between border-b border-gray-800">
                    {sidebarOpen && <h1 className="text-xl font-bold">Shop Admin</h1>}
                    <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1 hover:bg-gray-800 rounded">
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
                
                <nav className="flex-1 mt-6">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <button
                                key={item.name}
                                onClick={() => navigate(item.path)}
                                className={`w-full flex items-center gap-3 p-3 hover:bg-gray-800 transition mb-1 ${
                                    isActive ? 'bg-gray-800 border-l-4 border-blue-500' : ''
                                }`}
                            >
                                <Icon size={20} />
                                {sidebarOpen && <span>{item.name}</span>}
                            </button>
                        );
                    })}
                </nav>
                
                <div className="p-4 border-t border-gray-800">
                    {/* Dark Mode Toggle */}
                    <button
                        onClick={toggleDarkMode}
                        className="w-full flex items-center gap-3 p-2 hover:bg-gray-800 rounded transition mb-2"
                    >
                        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                        {sidebarOpen && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
                    </button>
                    
                    <div className="flex items-center gap-3 mb-3 pt-2">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-sm font-bold">{user?.name?.charAt(0) || 'A'}</span>
                        </div>
                        {sidebarOpen && (
                            <div className="flex-1">
                                <p className="text-sm font-medium">{user?.name || 'Admin'}</p>
                                <p className="text-xs text-gray-400">{user?.role || 'admin'}</p>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 p-2 hover:bg-red-600 rounded transition text-red-400 hover:text-white"
                    >
                        <LogOut size={20} />
                        {sidebarOpen && <span>Logout</span>}
                    </button>
                </div>
            </div>
            
            {/* Main Content */}
            <div className="flex-1 overflow-auto">
                <div className="p-6">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}