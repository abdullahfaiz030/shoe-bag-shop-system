import React, { useState, useRef } from 'react';
import { Camera } from 'lucide-react';

export default function BarcodeScanner({ onScan }) {
    const [scanning, setScanning] = useState(false);
    const inputRef = useRef(null);

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            const barcode = e.target.value;
            if (barcode) {
                onScan(barcode);
                e.target.value = '';
            }
        }
    };

    const startScanning = () => {
        setScanning(true);
        setTimeout(() => {
            if (inputRef.current) {
                inputRef.current.focus();
            }
        }, 100);
    };

    return (
        <div className="relative">
            <div className="flex gap-2">
                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Scan barcode..."
                    onKeyPress={handleKeyPress}
                    className="flex-1 p-2 border rounded dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                    autoFocus={scanning}
                />
                <button
                    onClick={startScanning}
                    className="bg-blue-600 text-white px-4 py-2 rounded flex items-center gap-2 hover:bg-blue-700"
                >
                    <Camera size={20} /> Scan
                </button>
            </div>
            {scanning && (
                <div className="absolute top-full mt-2 left-0 right-0 bg-yellow-100 dark:bg-yellow-900 border border-yellow-400 dark:border-yellow-600 p-2 rounded text-sm dark:text-yellow-200">
                    📷 Scanner ready - Scan a barcode now
                </div>
            )}
        </div>
    );
}