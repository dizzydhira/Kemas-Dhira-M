import React, { useState, useRef, useEffect, useCallback } from 'react';

interface MagicEditModalProps {
    imageUrl: string | null;
    onApply: (prompt: string, maskDataUrl: string | null) => void;
    onClose: () => void;
    isApplying: boolean;
}

// Helper to get coordinates for both mouse and touch events
const getCoords = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    if ('touches' in e && e.touches.length > 0 && e.touches[0]) {
        return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
    return { x: (e as MouseEvent).clientX, y: (e as MouseEvent).clientY };
};


export const MagicEditModal: React.FC<MagicEditModalProps> = ({ imageUrl, onApply, onClose, isApplying }) => {
    const [prompt, setPrompt] = useState('');
    const [brushSize, setBrushSize] = useState(40);
    const [isErasing, setIsErasing] = useState(false);
    
    const containerRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const visualCanvasRef = useRef<HTMLCanvasElement>(null); // Visual feedback overlay
    const maskCanvasRef = useRef<HTMLCanvasElement>(null); // Hidden canvas for the actual mask data
    
    const isDrawingRef = useRef(false);
    const hasDrawnRef = useRef(false);

    // This function is the core of the fix. It synchronizes the visual canvas
    // with the rendered image size and sets up the hidden mask canvas
    // to the image's natural resolution.
    const syncCanvases = useCallback(() => {
        const img = imageRef.current;
        const visualCanvas = visualCanvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        const container = containerRef.current;
        if (!img || !visualCanvas || !maskCanvas || !container) return;

        const { naturalWidth, naturalHeight } = img;
        const { width: containerWidth, height: containerHeight } = container.getBoundingClientRect();
        
        const imgRatio = naturalWidth / naturalHeight;
        const containerRatio = containerWidth / containerHeight;

        let renderedWidth, renderedHeight, top, left;

        if (imgRatio > containerRatio) {
            renderedWidth = containerWidth;
            renderedHeight = containerWidth / imgRatio;
        } else {
            renderedHeight = containerHeight;
            renderedWidth = containerHeight * imgRatio;
        }

        // Position and size the VISIBLE canvas over the rendered image
        visualCanvas.style.top = `${(containerHeight - renderedHeight) / 2}px`;
        visualCanvas.style.left = `${(containerWidth - renderedWidth) / 2}px`;
        visualCanvas.width = renderedWidth;
        visualCanvas.height = renderedHeight;
        
        // Size the HIDDEN mask canvas to the image's original resolution
        maskCanvas.width = naturalWidth;
        maskCanvas.height = naturalHeight;

        // Re-initialize the mask data
        const maskCtx = maskCanvas.getContext('2d');
        if (maskCtx) {
            maskCtx.fillStyle = 'black'; // Black means "preserve this area"
            maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
        }
    }, []);

    // Effect to handle resizing of the window/container
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver(() => {
            syncCanvases();
        });
        observer.observe(container);

        return () => observer.disconnect();
    }, [syncCanvases]);

    // This function runs once when the image is loaded
    const handleImageLoad = () => {
        syncCanvases();
        clearCanvas(); 
    };

    const clearCanvas = useCallback(() => {
        const visualCanvas = visualCanvasRef.current;
        const maskCanvas = maskCanvasRef.current;
        if (!visualCanvas || !maskCanvas) return;
        
        visualCanvas.getContext('2d')?.clearRect(0, 0, visualCanvas.width, visualCanvas.height);
        
        const maskCtx = maskCanvas.getContext('2d');
        if (maskCtx) {
            maskCtx.fillStyle = 'black';
            maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
        }
        hasDrawnRef.current = false;
    }, []);

    const getTransformedCoords = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
        const visualCanvas = visualCanvasRef.current;
        const img = imageRef.current;
        if (!visualCanvas || !img) return { x: 0, y: 0, scaleX: 1, scaleY: 1 };
        
        const rect = visualCanvas.getBoundingClientRect();
        const { x: clientX, y: clientY } = getCoords(e);
        
        // Coordinates relative to the visual canvas
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        // Scaling factor to map visual canvas coords to original image (mask) coords
        const scaleX = img.naturalWidth / visualCanvas.width;
        const scaleY = img.naturalHeight / visualCanvas.height;

        return { x, y, scaleX, scaleY };
    };

    const draw = useCallback((e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
        e.preventDefault();
        if (!isDrawingRef.current) return;

        const { x, y, scaleX, scaleY } = getTransformedCoords(e);
        
        const visualCtx = visualCanvasRef.current?.getContext('2d');
        const maskCtx = maskCanvasRef.current?.getContext('2d');
        if (!visualCtx || !maskCtx) return;

        // --- Draw on VISIBLE canvas for user feedback ---
        visualCtx.lineWidth = brushSize;
        visualCtx.lineCap = 'round';
        visualCtx.lineJoin = 'round';
        visualCtx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
        visualCtx.globalCompositeOperation = isErasing ? 'destination-out' : 'source-over';
        
        visualCtx.lineTo(x, y);
        visualCtx.stroke();
        visualCtx.beginPath();
        visualCtx.moveTo(x, y);

        // --- Draw on HIDDEN mask canvas for the API ---
        maskCtx.lineWidth = brushSize * scaleX; // Scale brush size to original resolution
        maskCtx.lineCap = 'round';
        maskCtx.lineJoin = 'round';
        maskCtx.strokeStyle = isErasing ? 'black' : 'white'; // White = "change this area"
        maskCtx.globalCompositeOperation = 'source-over';
        
        maskCtx.lineTo(x * scaleX, y * scaleY);
        maskCtx.stroke();
        maskCtx.beginPath();
        maskCtx.moveTo(x * scaleX, y * scaleY);

    }, [brushSize, isErasing]);
    
    const startDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
        e.preventDefault();
        e.stopPropagation();
        isDrawingRef.current = true;
        hasDrawnRef.current = true;
        
        const visualCtx = visualCanvasRef.current?.getContext('2d');
        const maskCtx = maskCanvasRef.current?.getContext('2d');
        if (visualCtx) visualCtx.beginPath();
        if (maskCtx) maskCtx.beginPath();

        draw(e.nativeEvent);
    }, [draw]);

    const stopDrawing = useCallback(() => {
        isDrawingRef.current = false;
    }, []);

    useEffect(() => {
        const visualCanvas = visualCanvasRef.current;
        if (!visualCanvas) return;
    
        const handleMouseLeave = () => stopDrawing();
        
        visualCanvas.addEventListener('mouseleave', handleMouseLeave);
        
        return () => {
            visualCanvas.removeEventListener('mouseleave', handleMouseLeave);
        };
    }, [stopDrawing]);

    const handleApplyClick = () => {
        if (!prompt.trim()) return;
        
        const maskDataUrl = hasDrawnRef.current && maskCanvasRef.current
            ? maskCanvasRef.current.toDataURL('image/png')
            : null;
        
        onApply(prompt, maskDataUrl);
    };

    if (!imageUrl) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in"
            onClick={onClose}
        >
            <div 
                className="bg-white rounded-2xl shadow-2xl p-6 max-w-6xl w-full flex flex-col md:flex-row gap-6 max-h-[90vh]"
                onClick={(e) => e.stopPropagation()}
            >
                <div 
                    ref={containerRef}
                    className="relative flex-shrink-0 w-full h-[45vh] md:w-1/2 md:h-auto flex items-center justify-center bg-gray-100 rounded-lg overflow-hidden"
                >
                    <img
                        ref={imageRef}
                        src={imageUrl}
                        onLoad={handleImageLoad}
                        className="max-w-full max-h-full object-contain pointer-events-none"
                        alt="Image to edit"
                        crossOrigin='anonymous'
                    />
                    <canvas
                        ref={visualCanvasRef}
                        className="absolute cursor-crosshair touch-none"
                        onMouseDown={startDrawing}
                        onMouseUp={stopDrawing}
                        onMouseMove={(e) => draw(e.nativeEvent)}
                        onTouchStart={startDrawing}
                        onTouchEnd={stopDrawing}
                        onTouchMove={(e) => draw(e.nativeEvent)}
                    />
                    <canvas ref={maskCanvasRef} className="hidden" />
                </div>
                <div className="flex flex-col flex-grow space-y-4 overflow-y-auto min-h-0">
                    <div>
                        <h3 className="text-xl font-bold text-gray-800">✨ Edit Ajaib (dengan Kuas) ✨</h3>
                        <p className="text-sm text-gray-600 mt-1">1. Tandai area yang ingin diubah menggunakan kuas. <br/> 2. Jelaskan perubahan yang Anda inginkan di bawah.</p>
                    </div>

                    <div className="bg-emerald-50 p-3 rounded-lg space-y-3">
                        <h4 className="text-sm font-semibold text-gray-700">Alat Kuas</h4>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2">
                               <button onClick={() => setIsErasing(false)} className={`p-2 rounded-full transition-colors ${!isErasing ? 'bg-green-600 text-white' : 'bg-gray-200 hover:bg-gray-300'}`} title="Kuas">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                                </button>
                                <button onClick={() => setIsErasing(true)} className={`p-2 rounded-full transition-colors ${isErasing ? 'bg-green-600 text-white' : 'bg-gray-200 hover:bg-gray-300'}`} title="Penghapus">
                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M13.477 2.523a.75.75 0 01.023 1.06L3.89 15.25a.75.75 0 11-1.084-1.036l9.61-11.694a.75.75 0 011.06-.023z" clipRule="evenodd" />
                                        <path fillRule="evenodd" d="M16 4a1 1 0 011 1v10a1 1 0 11-2 0V5a1 1 0 011-1zM4.75 4.25a.75.75 0 000 1.5h4.5a.75.75 0 000-1.5h-4.5z" clipRule="evenodd" />
                                     </svg>
                                </button>
                            </div>
                            <div className="flex items-center flex-grow space-x-2">
                                <span className="text-xs">Ukuran</span>
                                <input
                                    type="range"
                                    min="5"
                                    max="100"
                                    value={brushSize}
                                    onChange={(e) => setBrushSize(Number(e.target.value))}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                                />
                            </div>
                            <button onClick={clearCanvas} className="text-xs font-semibold text-gray-600 hover:text-red-500 transition-colors flex-shrink-0">Hapus Tanda</button>
                        </div>
                    </div>
                    
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder='Contoh: ganti dengan jaket kulit hitam'
                        className="w-full p-2 rounded-md shadow-sm text-sm bg-emerald-50 text-black placeholder-gray-500 border border-emerald-300 focus:ring-green-500 focus:border-green-500 flex-grow"
                        rows={4}
                        disabled={isApplying}
                    />
                    <div className="flex justify-end items-center space-x-3 pt-2">
                        <button
                            onClick={onClose}
                            disabled={isApplying}
                            className="px-4 py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-sm font-semibold text-gray-700 transition-colors disabled:opacity-50"
                        >
                            Batal
                        </button>
                        <button
                            onClick={handleApplyClick}
                            disabled={isApplying || !prompt.trim()}
                            className="px-6 py-2 rounded-lg bg-green-600 text-white font-bold shadow-lg hover:bg-green-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                        >
                            {isApplying && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>}
                            <span>Terapkan</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};