import React from 'react';

interface ResultPanelProps {
    isLoading: boolean;
    generatedImages: string[];
    onImageClick: (imageUrl: string) => void;
    onStartEdit: (imageUrl: string) => void;
    onDownload: (imageUrl: string) => void;
    onAnimate: (imageUrl: string) => void;
    onLandscapeAdapt: (imageUrl: string, index: number) => void;
    adaptingImageIndex: number | null;
}

const Loader: React.FC = () => (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-transparent rounded-xl z-10 backdrop-blur-sm">
        <div className="text-center p-4 bg-white/70 rounded-lg shadow-lg">
            <p className="text-gray-700 font-semibold text-lg">Memproses Gambar...</p>
            <p className="text-sm text-gray-600 mt-1">Ini mungkin memakan waktu beberapa saat.</p>
        </div>
    </div>
);

const Placeholder: React.FC = () => (
    <div className="text-center text-gray-400">
        <p>Hasil gambar akan muncul di sini</p>
        <p className="text-sm">(Pilih foto dan opsi di atas)</p>
    </div>
);

const CardLoader: React.FC = () => (
    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-20">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-purple-600 rounded-full animate-spin"></div>
        <p className="mt-3 text-sm font-semibold text-purple-800">Adapting...</p>
    </div>
);

export const ResultPanel: React.FC<ResultPanelProps> = ({ isLoading, generatedImages, onImageClick, onStartEdit, onDownload, onAnimate, onLandscapeAdapt, adaptingImageIndex }) => {
    
    return (
        <div className="relative flex flex-col items-center justify-center p-4 bg-emerald-50/50 rounded-xl shadow-inner border border-emerald-200 min-h-[500px]">
            {isLoading && <Loader />}
            
            <div className={`transition-opacity duration-300 w-full ${isLoading ? 'opacity-30' : 'opacity-100'}`}>
                {!isLoading && generatedImages.length === 0 && <Placeholder />}
                {!isLoading && generatedImages.length > 0 && (
                    generatedImages.length === 1 ? (
                         <div className="flex justify-center">
                            <div className="w-full max-w-lg flex flex-col items-center space-y-4 p-3 bg-white/60 rounded-lg shadow relative">
                                {adaptingImageIndex === 0 && <CardLoader />}
                                <img 
                                    src={generatedImages[0]} 
                                    alt="Generated result 1" 
                                    className="w-full h-auto object-contain rounded-md shadow-md cursor-pointer hover:opacity-90 transition-opacity" 
                                    onClick={() => onImageClick(generatedImages[0])}
                                />
                                <div className="flex flex-wrap items-center justify-center gap-3">
                                    <button onClick={() => onDownload(generatedImages[0])} className="bg-green-600 text-white font-bold py-2 px-6 text-sm rounded-full shadow-md hover:bg-green-700 transition-colors">
                                        Download
                                    </button>
                                    <button onClick={() => onStartEdit(generatedImages[0])} className="bg-emerald-200 text-emerald-800 font-bold py-2 px-6 text-sm rounded-full shadow-md hover:bg-emerald-300 transition-colors">
                                        ✨ Edit Ajaib
                                    </button>
                                     <button onClick={() => onLandscapeAdapt(generatedImages[0], 0)} className="bg-purple-200 text-purple-800 font-bold py-2 px-6 text-sm rounded-full shadow-md hover:bg-purple-300 transition-colors">
                                        Landscape Adapt
                                    </button>
                                    <button onClick={() => onAnimate(generatedImages[0])} className="bg-purple-200 text-purple-800 font-bold py-2 px-6 text-sm rounded-full shadow-md hover:bg-purple-300 transition-colors">
                                        🎬 Animasikan!
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {generatedImages.map((image, index) => (
                                 <div key={index} className="flex flex-col items-center space-y-4 p-3 bg-white/60 rounded-lg shadow relative">
                                    {adaptingImageIndex === index && <CardLoader />}
                                    <img 
                                        src={image} 
                                        alt={`Generated result ${index + 1}`} 
                                        className="w-full h-auto object-contain rounded-md shadow-md cursor-pointer hover:opacity-90 transition-opacity" 
                                        onClick={() => onImageClick(image)}
                                    />
                                    <div className="flex flex-wrap items-center justify-center gap-3">
                                        <button onClick={() => onDownload(image)} className="bg-green-600 text-white font-bold py-2 px-5 text-sm rounded-full shadow-md hover:bg-green-700 transition-colors">
                                            Download
                                        </button>
                                         <button onClick={() => onStartEdit(image)} className="bg-emerald-200 text-emerald-800 font-bold py-2 px-5 text-sm rounded-full shadow-md hover:bg-emerald-300 transition-colors">
                                            ✨ Edit Ajaib
                                        </button>
                                        <button onClick={() => onLandscapeAdapt(image, index)} className="bg-purple-200 text-purple-800 font-bold py-2 px-5 text-sm rounded-full shadow-md hover:bg-purple-300 transition-colors">
                                            Landscape Adapt
                                        </button>
                                        <button onClick={() => onAnimate(image)} className="bg-purple-200 text-purple-800 font-bold py-2 px-5 text-sm rounded-full shadow-md hover:bg-purple-300 transition-colors">
                                            🎬 Animasikan!
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>
        </div>
    );
};