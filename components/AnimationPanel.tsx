
import React from 'react';
import { ImageUploader } from './ImageUploader';

interface AnimationPanelProps {
    animatingImage: string | null;
    isPillarboxed: boolean;
    onImageUpload: (dataUrl: string | null) => void;
    prompt: string;
    onPromptChange: (prompt: string) => void;
    subjectAction: string;
    onSubjectActionChange: (prompt: string) => void;
    cameraMove: string;
    onCameraMoveChange: (prompt: string) => void;
    mood: string;
    onMoodChange: (prompt: string) => void;
    onGenerate: () => void;
    onReset: () => void;
    status: 'idle' | 'generating' | 'success' | 'error';
    loadingMessage: string;
    videoUrl: string | null;
    isAraSmartOn: boolean;
    onAraSmartToggle: () => void;
    onGeneratePlan: () => void;
    isPlanLoading: boolean;
    araSmartPlan: string | null;
}

const promptHelpers: Record<string, string[]> = {
  "Gerakan Subjek": ["tersenyum tipis", "mengedipkan satu mata", "rambut tertiup angin lembut", "mengangguk perlahan", "menoleh sedikit ke kiri"],
  "Efek Kamera": ["zoom in sangat perlahan", "kamera bergeser ke kanan", "sedikit goyangan kamera (handheld)", "pandangan dolly out"],
  "Atmosfer & Latar": ["sinar matahari keemasan muncul", "daun-daun berguguran di latar", "efek sinematik dramatis", "partikel debu berkilauan di udara", "hujan rintik-rintik mulai turun"],
};

export const AnimationPanel: React.FC<AnimationPanelProps> = ({
    animatingImage, isPillarboxed, onImageUpload, 
    prompt, onPromptChange, 
    subjectAction, onSubjectActionChange,
    cameraMove, onCameraMoveChange,
    mood, onMoodChange,
    onGenerate, onReset, status, loadingMessage, videoUrl,
    isAraSmartOn, onAraSmartToggle, onGeneratePlan, isPlanLoading, araSmartPlan
}) => {
    
    const isLoading = status === 'generating';
    const isSmartPromptEmpty = !subjectAction.trim() && !cameraMove.trim() && !mood.trim();
    const isBuatVideoDisabled = isLoading || (isAraSmartOn ? !araSmartPlan : !prompt.trim());
    const isPlanButtonDisabled = isLoading || isPlanLoading || isSmartPromptEmpty;

    const handlePromptHelperClick = (helperText: string) => {
        onPromptChange((prompt + ' ' + helperText).trim());
    };

    const handleDownloadVideo = () => {
        if (!videoUrl) return;
        const link = document.createElement('a');
        link.href = videoUrl;
        link.download = 'ara_animated_video.mp4';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const renderSmartModeInputs = () => (
        <div className="space-y-4">
            <div>
                <label htmlFor="subject-action" className="text-xs font-semibold text-gray-700">1. Fokus Utama / Aksi Subjek</label>
                <textarea
                    id="subject-action"
                    placeholder="Cth: tersenyum tipis, matanya sedikit berbinar"
                    rows={2}
                    value={subjectAction}
                    onChange={(e) => onSubjectActionChange(e.target.value)}
                    className="mt-1 w-full p-2 rounded-md shadow-sm text-sm bg-white text-black placeholder-gray-500 border border-purple-300 focus:ring-purple-500 focus:border-purple-500"
                    disabled={isLoading}
                />
            </div>
             <div>
                <label htmlFor="camera-move" className="text-xs font-semibold text-gray-700">2. Pergerakan Kamera</label>
                <textarea
                    id="camera-move"
                    placeholder="Cth: zoom in sangat perlahan ke wajah"
                    rows={2}
                    value={cameraMove}
                    onChange={(e) => onCameraMoveChange(e.target.value)}
                    className="mt-1 w-full p-2 rounded-md shadow-sm text-sm bg-white text-black placeholder-gray-500 border border-purple-300 focus:ring-purple-500 focus:border-purple-500"
                    disabled={isLoading}
                />
            </div>
             <div>
                <label htmlFor="mood" className="text-xs font-semibold text-gray-700">3. Mood & Atmosfer</label>
                <textarea
                    id="mood"
                    placeholder="Cth: sinematik dramatis, dengan partikel debu beterbangan"
                    rows={2}
                    value={mood}
                    onChange={(e) => onMoodChange(e.target.value)}
                    className="mt-1 w-full p-2 rounded-md shadow-sm text-sm bg-white text-black placeholder-gray-500 border border-purple-300 focus:ring-purple-500 focus:border-purple-500"
                    disabled={isLoading}
                />
            </div>
        </div>
    );

    const renderManualModeInputs = () => (
         <div>
            <textarea
                placeholder="Tulis prompt manual (Cth: 'buat subjek tersenyum dan rambutnya tertiup angin')"
                rows={3}
                value={prompt}
                onChange={(e) => onPromptChange(e.target.value)}
                className="w-full p-2 rounded-md shadow-sm text-sm bg-white text-black placeholder-gray-500 border border-purple-300 focus:ring-purple-500 focus:border-purple-500"
                disabled={isLoading}
             />
        </div>
    );

    return (
        <div className="space-y-4 rounded-xl bg-purple-100 p-4 rounded-t-none -mt-1 border-t-2 border-purple-200">
            {!animatingImage && (
                <div>
                    <p className="text-sm text-gray-600 mb-4">Unggah gambar untuk dianimasikan, atau pilih 'Animasikan!' dari hasil generate di atas.</p>
                    <ImageUploader id="animation-image-upload" label="Unggah Foto untuk Animasi" onFileChange={onImageUpload} previewTitle="Animasi" imageUrl={null} />
                </div>
            )}

            {animatingImage && (
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="md:w-1/3 flex-shrink-0">
                            <h4 className="text-sm font-semibold text-gray-700 mb-2">Gambar Sumber Animasi</h4>
                            <img src={animatingImage} alt="Gambar untuk dianimasikan" className="rounded-lg shadow-md w-full bg-black" />
                            {isPillarboxed && (
                                <p className="text-xs text-purple-800 bg-purple-200/60 p-2 rounded-b-md -mt-1 text-center">
                                    Gambar Anda telah diadaptasi ke format video 16:9 untuk mencegah pemotongan.
                                </p>
                            )}
                        </div>
                        <div className="flex-grow space-y-4">
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                        <input
                                            id="ara-smart-anim"
                                            type="checkbox"
                                            checked={isAraSmartOn}
                                            onChange={onAraSmartToggle}
                                            className="h-4 w-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                        />
                                        <label htmlFor="ara-smart-anim" className="text-sm font-semibold text-gray-700 cursor-pointer">
                                            ✨ Mode Sutradara Ara
                                        </label>
                                    </div>
                                </div>
                                {isAraSmartOn ? renderSmartModeInputs() : renderManualModeInputs()}
                            </div>

                            {isAraSmartOn && (
                                <div className="space-y-3">
                                    <button 
                                        onClick={onGeneratePlan} 
                                        disabled={isPlanButtonDisabled}
                                        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-purple-200 hover:bg-purple-300 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed text-sm font-semibold text-purple-800"
                                    >
                                        {isPlanLoading ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-gray-500 border-t-white rounded-full animate-spin"></div>
                                                Ara sedang merespon...
                                            </>
                                        ) : (
                                            "Minta Rencana Sinematik dari Ara"
                                        )}
                                    </button>
                                    
                                    {araSmartPlan && !isPlanLoading && (
                                        <div className="p-3 bg-purple-200/50 rounded-lg animate-fade-in">
                                            <h5 className="text-xs font-semibold text-purple-900">Respon Ara:</h5>
                                            <p className="text-xs text-gray-800 mt-1 italic">"{araSmartPlan}"</p>
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {!isAraSmartOn && (
                                <div>
                                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Bantuan Prompt (Opsional)</h4>
                                    <div className="space-y-3">
                                        {Object.entries(promptHelpers).map(([category, helpers]) => (
                                            <div key={category}>
                                                <p className="text-xs font-medium text-gray-600">{category}</p>
                                                <div className="flex flex-wrap gap-2 mt-1">
                                                    {helpers.map(helper => (
                                                        <button key={helper} onClick={() => handlePromptHelperClick(helper)} disabled={isLoading} className="text-xs bg-white border border-purple-400 text-purple-800 px-3 py-1 rounded-full hover:bg-purple-100 transition-colors shadow-sm disabled:opacity-50">
                                                            {helper}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 pt-4 border-t border-purple-200">
                         <button
                            onClick={onReset}
                            disabled={isLoading}
                            className="flex-1 bg-red-600 text-white font-bold py-3 px-2 rounded-xl shadow-lg hover:bg-red-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none text-sm"
                            title="Reset studio animasi"
                        >
                            Reset
                        </button>
                         <button
                            onClick={onGenerate}
                            disabled={isBuatVideoDisabled}
                            className="flex-3 w-3/4 bg-purple-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:bg-purple-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none"
                        >
                            Buat Video
                        </button>
                    </div>

                    {status !== 'idle' && (
                        <div className="mt-6">
                            <h4 className="text-sm font-semibold text-gray-700 mb-2">Hasil Animasi</h4>
                            <div className="relative flex items-center justify-center p-4 bg-purple-50/50 rounded-xl shadow-inner border border-purple-200 min-h-[300px]">
                               {isLoading && (
                                    <div className="text-center">
                                        <div className="w-10 h-10 border-4 mx-auto border-gray-300 border-t-purple-600 rounded-full animate-spin"></div>
                                        <p className="mt-4 text-gray-600 font-semibold">{loadingMessage}</p>
                                        <p className="text-xs text-gray-500 mt-1">Proses ini bisa memakan waktu beberapa menit. Mohon jangan tutup halaman ini.</p>
                                    </div>
                               )}
                               {status === 'success' && videoUrl && (
                                    <div className="w-full max-w-md flex flex-col items-center space-y-4">
                                        <video src={videoUrl} autoPlay loop controls muted playsInline className="w-full h-auto rounded-lg shadow-lg" />
                                        <button onClick={handleDownloadVideo} className="bg-green-600 text-white font-bold py-2 px-6 text-sm rounded-full shadow-md hover:bg-green-700 transition-colors">
                                            Download Video
                                        </button>
                                    </div>
                               )}
                               {status === 'error' && !isLoading && (
                                    <div className="text-center text-red-600">
                                         <p>Gagal membuat video.</p>
                                    </div>
                               )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
