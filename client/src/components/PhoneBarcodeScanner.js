import React, { useState, useEffect, useRef } from 'react';
import { X, Camera, AlertCircle } from 'lucide-react';

export default function PhoneBarcodeScanner({ onScan, onClose }) {
    const [scanning, setScanning] = useState(false);
    const [error, setError] = useState('');
    const [manualBarcode, setManualBarcode] = useState('');
    const [cameraStatus, setCameraStatus] = useState('');
    const html5QrCodeRef = useRef(null);
    const scannerIdRef = useRef(`html5qr-scanner-${Math.random().toString(36).slice(2)}`);

    const startScanner = async () => {
        setError('');
        setCameraStatus('Initializing camera...');
        setScanning(true);

        try {
            // Wait for DOM to be ready
            await new Promise(resolve => setTimeout(resolve, 100));

            const scannerId = scannerIdRef.current;
            const container = document.getElementById(scannerId);
            
            if (!container) {
                throw new Error(`Scanner container not found. Please try again.`);
            }

            setCameraStatus('Loading scanner library...');
            const { Html5Qrcode } = await import('html5-qrcode');
            
            const html5QrCode = new Html5Qrcode(scannerId, {
                verbose: false
            });
            html5QrCodeRef.current = html5QrCode;

            setCameraStatus('Requesting camera access...');
            
            const cameraConfig = {
                facingMode: 'environment',
                // Try environment camera, fallback to any camera
            };

            const scanConfig = {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                aspectRatio: 1.0,
                disableFlip: false,
            };

            await html5QrCode.start(
                cameraConfig,
                scanConfig,
                (decodedText, decodedResult) => {
                    if (decodedText && decodedText.trim()) {
                        console.log('✅ Barcode detected:', decodedText);
                        stopScanner();
                        onScan(decodedText.trim());
                        onClose();
                    }
                },
                (errorMessage) => {
                    // Suppress verbose scan error logging
                }
            );

            setCameraStatus('');
            console.log('✅ Scanner started successfully');
        } catch (err) {
            console.error('❌ Scanner error details:', err);
            let errorMsg = '';
            
            if (err.name === 'NotAllowedError' || err.message?.includes('Permission') || err.message?.includes('permission')) {
                errorMsg = 'Camera permission denied. Please allow camera access in your browser/phone settings and try again.';
            } else if (err.name === 'NotFoundError' || err.message?.includes('No')) {
                errorMsg = 'No camera found. Make sure your device has a working camera.';
            } else if (err.message?.includes('secure') || err.message?.includes('HTTPS')) {
                errorMsg = 'Your phone requires HTTPS to access the camera. Try using manual barcode entry below.';
            } else if (err.message?.includes('not found')) {
                errorMsg = 'Scanner initialization failed. Try refreshing the page and try again.';
            } else {
                errorMsg = `Camera access failed: ${err.message || err.toString()}. Use manual entry below.`;
            }
            
            setError(errorMsg);
            setScanning(false);
            setCameraStatus('');
        }
    };

    const stopScanner = async () => {
        if (html5QrCodeRef.current) {
            try {
                const state = html5QrCodeRef.current.getState();
                if (state === 2) { // 2 = scanning state
                    await html5QrCodeRef.current.stop();
                }
                html5QrCodeRef.current.clear();
            } catch (err) {
                console.warn('Error stopping scanner:', err);
            }
            html5QrCodeRef.current = null;
        }
        setScanning(false);
    };

    const handleManualSubmit = (e) => {
        e.preventDefault();
        if (manualBarcode.trim()) {
            onScan(manualBarcode.trim());
            onClose();
        }
    };

    useEffect(() => {
        return () => {
            if (html5QrCodeRef.current) {
                html5QrCodeRef.current.stop().catch(() => {});
                html5QrCodeRef.current.clear().catch(() => {});
            }
        };
    }, []);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-95 flex flex-col items-center justify-center z-50 px-4 py-6">
            <div className="absolute top-4 right-4">
                <button
                    onClick={() => {
                        stopScanner();
                        onClose();
                    }}
                    className="text-white p-2 hover:bg-gray-800 rounded-full"
                >
                    <X size={28} />
                </button>
            </div>

            {!scanning && !error ? (
                <div className="text-center p-6 w-full max-w-md">
                    <Camera size={64} className="text-white mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-white mb-2">Scan Barcode</h3>
                    <p className="text-gray-300 mb-6">Open the camera and point it at a barcode.</p>
                    <button
                        onClick={startScanner}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
                    >
                        Start Camera
                    </button>

                    <div className="mt-8 pt-8 border-t border-gray-700 text-left">
                        <p className="text-gray-400 mb-3">Or enter the barcode manually:</p>
                        <form onSubmit={handleManualSubmit} className="flex gap-2">
                            <input
                                type="text"
                                value={manualBarcode}
                                onChange={(e) => setManualBarcode(e.target.value)}
                                placeholder="Type barcode number"
                                className="flex-1 p-3 rounded-lg bg-white text-black"
                                autoFocus
                            />
                            <button
                                type="submit"
                                className="bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition"
                            >
                                Add
                            </button>
                        </form>
                    </div>
                </div>
            ) : scanning ? (
                <div className="w-full max-w-md">
                    {cameraStatus && (
                        <div className="bg-blue-600 text-white text-center p-3 rounded-t-lg text-sm">
                            {cameraStatus}
                        </div>
                    )}
                    <div className="bg-black rounded-lg overflow-hidden relative">
                        <div
                            id={scannerIdRef.current}
                            style={{ width: '100%', minHeight: '360px', position: 'relative' }}
                        />
                        <div className="absolute inset-0 border-4 border-green-400 pointer-events-none m-6 rounded-lg shadow-lg shadow-green-400" />
                    </div>
                    <p className="text-white text-center mt-4 text-sm">
                        Hold barcode within the green frame
                    </p>
                    <button
                        onClick={stopScanner}
                        className="mt-4 bg-red-600 text-white px-4 py-2 rounded-lg w-full hover:bg-red-700 transition font-semibold"
                    >
                        Stop Scanning
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-lg p-6 max-w-md w-full">
                    <div className="flex items-center gap-3 text-red-600 mb-4">
                        <AlertCircle size={24} />
                        <h3 className="text-lg font-bold">Camera Error</h3>
                    </div>
                    <p className="text-gray-700 mb-6 text-sm">{error}</p>
                    
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
                        <p className="text-yellow-800 text-xs">
                            <strong>💡 Troubleshooting:</strong><br/>
                            • Check browser camera permissions<br/>
                            • Reload the page and try again<br/>
                            • Use manual entry below as alternative
                        </p>
                    </div>

                    <div className="border-t pt-4">
                        <p className="font-semibold mb-3 text-gray-800">Manual barcode entry:</p>
                        <form onSubmit={handleManualSubmit} className="flex flex-col gap-2">
                            <input
                                type="text"
                                value={manualBarcode}
                                onChange={(e) => setManualBarcode(e.target.value)}
                                placeholder="Enter or paste barcode number"
                                className="flex-1 p-3 border rounded text-black font-mono text-lg"
                                autoFocus
                            />
                            <button
                                type="submit"
                                className="bg-green-600 text-white px-4 py-3 rounded hover:bg-green-700 transition font-semibold"
                            >
                                Add Barcode
                            </button>
                        </form>
                    </div>

                    <button
                        onClick={() => {
                            stopScanner();
                            onClose();
                        }}
                        className="w-full mt-4 bg-gray-500 text-white p-2 rounded hover:bg-gray-600 transition"
                    >
                        Close
                    </button>
                </div>
            )}
        </div>
    );
}
