import React, { useState, useCallback, useEffect } from 'react';
import { adjustImageAspectRatio } from '../services/geminiService';

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

interface ImageUploaderProps {
    id: string;
    label: React.ReactNode;
    onFileChange: (dataUrl: string | null) => void;
    previewTitle: string;
    imageUrl: string | null;
    enableAspectRatioAdjuster?: boolean;
    isLockerEnabled?: boolean;
    anchor?: { x: number; y: number } | null;
    onAnchorChange?: (anchor: { x: number; y: number } | null) => void;
    isDetectingSubject?: boolean;
    previewSize?: 'normal' | 'large';
}

const processImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (readerEvent) => {
            const dataUrl = readerEvent.target?.result as string;
            if (!dataUrl) {
                reject(new Error("Gagal membaca file."));
                return;
            }

            const img = new Image();
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    const MAX_DIMENSION = 1920;
                    let { width, height } = img;

                    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
                        if (width > height) {
                            height = Math.round((height * MAX_DIMENSION) / width);
                            width = MAX_DIMENSION;
                        } else {
                            width = Math.round((width * MAX_DIMENSION) / height);
                            height = MAX_DIMENSION;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) throw new Error('Could not get canvas context.');
                    
                    ctx.drawImage(img, 0, 0, width, height);
                    const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
                    const resizedDataUrl = canvas.toDataURL(mimeType, 0.9);
                    resolve(resizedDataUrl);

                } catch (e) {
                     reject(e instanceof Error ? e : new Error('Gagal memproses gambar.'));
                }
            };
            img.onerror = () => reject(new Error(`Gagal memuat gambar '${file.name}'. File mungkin rusak atau tidak didukung.`));
            img.src = dataUrl;
        };
        reader.onerror = () => reject(new Error(`Gagal membaca file '${file.name}'.`));
        reader.readAsDataURL(file);
    });
};

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
    id, label, onFileChange, previewTitle, imageUrl, 
    enableAspectRatioAdjuster = false, 
    isLockerEnabled = false, 
    anchor = null, 
    onAnchorChange, 
    isDetectingSubject = false, 
    previewSize = 'normal' 
}) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
    const [isAdjusting, setIsAdjusting] = useState(false);
    
    useEffect(() => {
        if (!imageUrl) {
            setOriginalImageUrl(null);
        }
    }, [imageUrl]);

    const handleFileSelect = async (file: File | null) => {
        setError(null);
        if (!file) {
            onFileChange(null);
            setOriginalImageUrl(null);
            return;
        }

        setIsProcessing(true);
        try {
            const dataUrl = await processImage(file);
            setOriginalImageUrl(dataUrl);
            onFileChange(dataUrl);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Terjadi kesalahan tidak dikenal.';
            setError(message);
            onFileChange(null);
            setOriginalImageUrl(null);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleAspectRatioAdjust = async (ar: string) => {
        if (!originalImageUrl) return;

        if (ar === 'original') {
            onFileChange(originalImageUrl);
            return;
        }
        
        setIsAdjusting(true);
        try {
            const { adjustedDataUrl } = await adjustImageAspectRatio(originalImageUrl, ar);
            onFileChange(adjustedDataUrl);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Gagal menyesuaikan rasio aspek.';
            setError(message);
        } finally {
            setIsAdjusting(false);
        }
    };

    const handleClear = () => {
        setOriginalImageUrl(null);
        onFileChange(null);
    };

    const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0] || null;
        handleFileSelect(selectedFile);
        event.target.value = '';
    };
    
    const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => { e.preventDefault(); e.stopPropagation(); }, []);

    const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        const droppedFile = e.dataTransfer.files?.[0] || null;
        if (droppedFile && droppedFile.type.startsWith('image/')) {
            handleFileSelect(droppedFile);
        }
    }, [onFileChange]);
    
    const handleAnchorClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!isLockerEnabled || !onAnchorChange) return;
        const target = e.currentTarget as HTMLDivElement;
        const rect = target.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        onAnchorChange({ x, y });
    }, [isLockerEnabled, onAnchorChange]);

    return (
        <div>
            <div className={`bg-emerald-50 p-2 rounded-xl border border-dashed border-emerald-300 flex flex-col ${imageUrl ? '' : 'justify-center'}`}>
                <label htmlFor={id} className="cursor-pointer" onDragOver={handleDragOver} onDrop={handleDrop}>
                    <div className="flex flex-col items-center justify-center p-2 text-center">
                        {isProcessing ? (
                            <div className="flex flex-col items-center">
                                <div className="w-8 h-8 border-2 border-gray-300 border-t-green-600 rounded-full animate-spin"></div>
                                <p className="mt-2 text-xs text-gray-500">Memproses...</p>
                            </div>
                        ) : (
                            <>
                                {!imageUrl && <UploadIcon />}
                                <div className="mt-1 text-sm font-semibold text-gray-600">{label}</div>
                            </>
                        )}
                    </div>
                </label>
                <input id={id} type="file" className="hidden" accept="image/*" onChange={handleFileInputChange} disabled={isProcessing} />
                 {imageUrl && !isProcessing && (
                    <div className="mt-2 relative group" onClick={handleAnchorClick}>
                        <img src={imageUrl} alt={previewTitle} className={`w-full h-auto rounded-lg shadow-sm object-contain bg-black/5 ${previewSize === 'large' ? 'max-h-96' : 'max-h-40'}`} />
                        <button
                            onClick={handleClear}
                            className="absolute top-1.5 right-1.5 bg-black/50 text-white rounded-full p-1 hover:bg-black/75 transition-colors z-20"
                            aria-label={`Hapus ${previewTitle}`}
                            title={`Hapus ${previewTitle}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        {isLockerEnabled && (
                             <div className={`absolute inset-0 ${isLockerEnabled ? 'cursor-pointer' : 'pointer-events-none'}`}>
                                {isDetectingSubject && (
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg z-10">
                                        <p className="text-white text-xs font-semibold animate-pulse">Mendeteksi subjek...</p>
                                    </div>
                                )}
                                {anchor && (
                                    <div
                                        className="absolute w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow-lg transform -translate-x-1/2 -translate-y-1/2 z-10"
                                        style={{ left: `${anchor.x * 100}%`, top: `${anchor.y * 100}%` }}
                                        title={`Anchor: (${(anchor.x * 100).toFixed(1)}%, ${(anchor.y * 100).toFixed(1)}%)`}
                                    ></div>
                                )}
                                {isLockerEnabled && !isDetectingSubject && (
                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                                        <p className="text-white text-center text-xs font-bold">Klik untuk mengatur anchor komposisi</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
                 {error && (
                    <p className="text-xs text-red-600 bg-red-100 p-2 mt-2 rounded-md">{error}</p>
                 )}
                 {enableAspectRatioAdjuster && imageUrl && !isProcessing && (
                    <div className="mt-3 pt-3 border-t border-emerald-200">
                         <details className="group">
                            <summary className="text-xs font-semibold text-gray-600 cursor-pointer list-none flex items-center justify-between">
                                <span>Penyetel Rasio Aspek (Latar Buram)</span>
                                <svg className="w-4 h-4 transition-transform duration-200 group-open:rotate-180" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                            </summary>
                            <div className="mt-2 space-y-2">
                                <div className="grid grid-cols-3 gap-2">
                                    {['Original', '9:16', '1:1', '3:4', '4:3', '16:9'].map(ar => (
                                        <button
                                            key={ar}
                                            onClick={() => handleAspectRatioAdjust(ar.toLowerCase())}
                                            disabled={isAdjusting}
                                            className="px-2 py-1.5 text-xs font-semibold rounded-md border bg-white hover:bg-emerald-100/50 transition-colors disabled:bg-gray-200 disabled:cursor-wait"
                                        >
                                            {ar}
                                        </button>
                                    ))}
                                </div>
                                {isAdjusting && (
                                    <div className="flex items-center justify-center gap-2 text-xs text-gray-600">
                                        <div className="w-3 h-3 border-2 border-gray-300 border-t-emerald-600 rounded-full animate-spin"></div>
                                        Menyesuaikan...
                                    </div>
                                )}
                            </div>
                        </details>
                    </div>
                 )}
            </div>
        </div>
    );
};
