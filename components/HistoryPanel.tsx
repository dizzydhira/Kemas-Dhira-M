import React from 'react';

interface HistoryPanelProps {
    history: string[];
    onImageClick: (imageUrl: string) => void;
    onDownload: (imageUrl: string) => void;
}

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
    </svg>
);

const PreviewIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onImageClick, onDownload }) => {
    if (history.length === 0) {
        return null;
    }

    return (
        <div className="mt-8 p-4 rounded-xl bg-slate-100/60">
            <h3 className="text-lg font-semibold text-slate-900 bg-slate-200/70 rounded-md p-2 mb-4">Riwayat Generate Terakhir</h3>
            <div className="grid grid-cols-3 gap-4">
                {history.map((image, index) => (
                    <div key={index} className="relative group rounded-lg overflow-hidden shadow-md">
                        <img 
                            src={image} 
                            alt={`History result ${index + 1}`} 
                            className="w-full h-full object-cover aspect-square"
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                            <button
                                onClick={() => onImageClick(image)}
                                className="w-10 h-10 bg-white/80 text-black rounded-full flex items-center justify-center hover:bg-white transition-colors"
                                title="Lihat Pratinjau"
                            >
                                <PreviewIcon />
                            </button>
                            <button
                                onClick={() => onDownload(image)}
                                className="w-10 h-10 bg-white/80 text-black rounded-full flex items-center justify-center hover:bg-white transition-colors"
                                title="Download"
                            >
                               <DownloadIcon />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};