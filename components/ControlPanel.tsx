import React, { useState, useEffect } from 'react';
import { ImageUploader } from './ImageUploader';
import { 
    CATEGORIES, 
    MODELS, 
    MAIN_POSE_CATEGORIES, 
    BODY_POSES,
    ONE_HAND_POSES,
    TWO_HAND_POSES,
    ONE_LEG_POSES,
    TWO_LEG_POSES,
    SPECIAL_POSES,
    ANGLES,
    BACKGROUND_OPTIONS,
    PRODUCT_CONCEPTS,
    PRODUCT_CONCEPT_CATEGORIES,
    GROUP_THEMES,
    INTERACTIVE_POSES,
} from '../constants';
import type { Model } from '../types';

interface ControlPanelProps {
    appMode: 'persona' | 'product';
    onAppModeChange: (mode: 'persona' | 'product') => void;
    onMainImageChange: (dataUrl: string | null) => void;
    onFaceFocusImageChange: (dataUrl: string | null) => void;
    onOutfitImage1Change: (dataUrl: string | null) => void;
    onOutfitImage2Change: (dataUrl: string | null) => void;
    selectedModels: string[];
    onSelectedModelChange: (models: string[]) => void;
    selectedBackgrounds: string[];
    onSelectedBackgroundsChange: (backgrounds: string[]) => void;
    customBackground: string;
    onCustomBackgroundChange: (background: string) => void;
    additionalOptions: string;
    onAdditionalOptionsChange: (options: string) => void;
    isChangingOutfit: boolean;
    onIsChangingOutfitChange: (isChanging: boolean) => void;
    isOutfitStay: boolean;
    onIsOutfitStayChange: (isStaying: boolean) => void;
    onGenerate: () => void;
    onReset: () => void;
    isLoading: boolean;
    mainImage: string | null;
    faceFocusImage: string | null;
    outfitImage1: string | null;
    outfitImage2: string | null;
    onSelectedAnglesChange: (angles: string[]) => void;
    selectedAngles: string[];
    onSelectedAspectRatioChange: (ratio: string) => void;
    selectedAspectRatio: string;
    referenceImage1: string | null;
    onReferenceImage1Change: (dataUrl: string | null) => void;
    reference1Modes: string[];
    onReference1ModesChange: (modes: string[]) => void;
    reference1Detail: string;
    onReference1DetailChange: (detail: string) => void;
    referenceImage2: string | null;
    onReferenceImage2Change: (dataUrl: string | null) => void;
    reference2Modes: string[];
    onReference2ModesChange: (modes: string[]) => void;
    reference2Detail: string;
    onReference2DetailChange: (detail: string) => void;
    chestProfile: string;
    onChestProfileChange: (level: string) => void;
    isAutoModeOn: boolean;
    onAutoModeToggle: () => void;
    numberOfImages: number;
    onNumberOfImagesChange: (num: number) => void;
    onRefine: (field: 'ref1' | 'ref2' | 'additional') => void;
    refiningField: 'ref1' | 'ref2' | 'additional' | null;
    // Group Mode Props
    isGroupMode: boolean;
    onSetGroupMode: (isOn: boolean) => void;
    groupMembers: Array<{ id: number; image: string | null; instruction: string }>;
    onAddGroupMember: () => void;
    onRemoveGroupMember: (id: number) => void;
    onUpdateGroupMemberImage: (payload: { id: number; image: string | null }) => void;
    onUpdateGroupMemberInstruction: (payload: { id: number; instruction: string }) => void;
    groupTheme: string;
    onSetGroupTheme: (theme: string) => void;
    interactivePose: string;
    onSetInteractivePose: (pose: string) => void;
    // Composition Locker Props
    isCompositionLocked: boolean;
    onIsCompositionLockedChange: (isLocked: boolean) => void;
    mainImageAnchor: { x: number; y: number } | null;
    onMainImageAnchorChange: (anchor: { x: number; y: number } | null) => void;
    isDetectingSubject: boolean;
}

const Section: React.FC<{ title: string; children: React.ReactNode; bgColor: string; titleColor: string; titleBgColor: string; isLoading: boolean; }> = ({ title, children, bgColor, titleColor, titleBgColor, isLoading }) => (
    <div className={`space-y-4 rounded-xl p-4 transition-all duration-500 ${isLoading ? 'section-loading-active' : bgColor}`}>
        <h3 className={`text-lg font-semibold rounded-md p-2 ${titleColor} ${titleBgColor}`}>{title}</h3>
        {children}
    </div>
);

const PoseButtonGrid: React.FC<{
    poses: Model[];
    selectedModels: string[];
    onSelect: (desc: string) => void;
    themeColor: string;
}> = ({ poses, selectedModels, onSelect, themeColor }) => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {poses.map((model) => {
            const isBold = model.name.startsWith('**') && model.name.endsWith('**');
            const displayName = isBold ? model.name.slice(2, -2) : model.name;
            const selectedClasses = `bg-${themeColor}-600 text-white ring-2 ring-${themeColor}-600`;
            const unselectedClasses = `bg-white hover:bg-${themeColor}-100/50 border`;
            return (
                <button key={model.name} onClick={() => onSelect(model.desc)} title={model.desc} className={`p-2 rounded-lg text-left cursor-pointer transition-colors text-sm ${selectedModels.includes(model.desc) ? selectedClasses : unselectedClasses} ${isBold ? 'font-bold' : 'font-medium'}`}>
                    {displayName}
                </button>
            );
        })}
    </div>
);

const referenceModes = [
    { id: 'object', label: 'Ambil Objek/Subjek' },
    { id: 'style', label: 'Tiru Gaya & Warna' },
    { id: 'background', label: 'Inspirasi Latar' },
    { id: 'pose', label: 'Tiru Pose' },
    { id: 'composition', label: 'Tiru Komposisi' },
    { id: 'hairstyle', label: 'Ambil Gaya Rambut' },
    { id: 'greenscreen', label: '"Green Screen" Cerdas' },
    { id: 'custom', label: 'Kustom' },
];

const ReferenceOptions: React.FC<{
    modes: string[];
    onModesChange: (modes: string[]) => void;
    detail: string;
    onDetailChange: (detail: string) => void;
    inputClasses: string;
    onRefine: () => void;
    isRefining: boolean;
}> = ({ modes, onModesChange, detail, onDetailChange, inputClasses, onRefine, isRefining }) => {
    
    const handleModeToggle = (modeId: string) => {
        const newModes = modes.includes(modeId)
            ? modes.filter(m => m !== modeId)
            : [...modes, modeId];
        onModesChange(newModes);
    };
    
    const isObjectMode = modes.includes('object');
    const isCustomMode = modes.includes('custom');
    const showTextArea = isObjectMode || isCustomMode;

    const placeholderText = 
        isCustomMode && isObjectMode ? "Cth: Ambil kucingnya, dan tiru gaya lukisannya" :
        isObjectMode ? "Cth: Kucing oranye di gambar" :
        isCustomMode ? "Jelaskan peran kustom referensi ini..." :
        "";

    return (
        <div className="mt-2 space-y-2 p-2 bg-sky-200/40 rounded-lg">
            <div className="grid grid-cols-2 gap-2">
                {referenceModes.map(m => (
                    <button 
                        key={m.id} 
                        onClick={() => handleModeToggle(m.id)}
                        className={`flex items-center justify-center p-2 rounded-md cursor-pointer text-xs font-medium transition-colors text-center ${modes.includes(m.id) ? 'bg-sky-600 text-white' : 'bg-white hover:bg-sky-100/50'}`}
                    >
                        {m.label}
                    </button>
                ))}
            </div>
            {showTextArea && (
                 <div className="relative">
                    <textarea 
                        placeholder={placeholderText} 
                        value={detail} 
                        onChange={e => onDetailChange(e.target.value)} 
                        className={`mt-2 ${inputClasses} ${isCustomMode ? 'pr-20' : ''}`}
                        rows={3}
                    />
                    {isCustomMode && (
                        <button 
                            onClick={onRefine}
                            disabled={isRefining}
                            className="absolute top-3 right-1.5 flex items-center gap-1 px-2 py-1 rounded-md bg-sky-200 hover:bg-sky-300 text-sky-800 text-xs font-semibold transition-colors disabled:bg-gray-200 disabled:cursor-wait"
                            title="Sempurnakan instruksi dengan AI"
                        >
                            {isRefining ? (
                                <div className="w-3 h-3 border-2 border-gray-500 border-t-sky-600 rounded-full animate-spin"></div>
                            ) : '✨'}
                             Refine
                        </button>
                    )}
                 </div>
            )}
        </div>
    )
};


export const ControlPanel: React.FC<ControlPanelProps> = (props) => {
    const {
        appMode, onAppModeChange,
        onMainImageChange, onFaceFocusImageChange, onOutfitImage1Change, onOutfitImage2Change, selectedModels, onSelectedModelChange,
        selectedBackgrounds, onSelectedBackgroundsChange, customBackground, onCustomBackgroundChange, additionalOptions, onAdditionalOptionsChange,
        isChangingOutfit, onIsChangingOutfitChange,
        isOutfitStay, onIsOutfitStayChange,
        onGenerate, onReset, isLoading,
        mainImage, faceFocusImage, outfitImage1, outfitImage2,
        onSelectedAnglesChange, selectedAngles,
        onSelectedAspectRatioChange, selectedAspectRatio,
        referenceImage1, onReferenceImage1Change, reference1Modes, onReference1ModesChange, reference1Detail, onReference1DetailChange,
        referenceImage2, onReferenceImage2Change, reference2Modes, onReference2ModesChange, reference2Detail, onReference2DetailChange,
        chestProfile, onChestProfileChange,
        isAutoModeOn, onAutoModeToggle,
        numberOfImages, onNumberOfImagesChange,
        onRefine, refiningField,
        isGroupMode, onSetGroupMode, groupMembers, onAddGroupMember, onRemoveGroupMember,
        onUpdateGroupMemberImage, onUpdateGroupMemberInstruction,
        groupTheme, onSetGroupTheme, interactivePose, onSetInteractivePose,
        isCompositionLocked, onIsCompositionLockedChange, mainImageAnchor, onMainImageAnchorChange, isDetectingSubject
    } = props;

    const [mainPoseCategory, setMainPoseCategory] = useState<string>('berdiri');
    const [otherPoseCategory, setOtherPoseCategory] = useState<string>('ekspresi-aksi');
    const [productConceptCategory, setProductConceptCategory] = useState<string>('Katalog Profesional');

    const handleModelSelect = (modelDesc: string) => {
        const isSelected = selectedModels.includes(modelDesc);
        let newSelectedModels;
        if (isSelected) {
            newSelectedModels = selectedModels.filter(m => m !== modelDesc);
        } else {
            if (selectedModels.length < 5) {
                newSelectedModels = [...selectedModels, modelDesc];
            } else {
                newSelectedModels = selectedModels; // Max 5 reached
            }
        }
        onSelectedModelChange(newSelectedModels);
    };

    const handleAngleSelect = (angleValue: string) => {
        const currentIndex = selectedAngles.indexOf(angleValue);
        let newAngles = [...selectedAngles];

        if (currentIndex > -1) {
            // If already selected, remove it
            newAngles.splice(currentIndex, 1);
        } else {
            // If not selected, add it if there's space (max 3)
            if (newAngles.length < 3) {
                newAngles.push(angleValue);
            }
        }
        onSelectedAnglesChange(newAngles);
    };

    const handleBackgroundSelect = (bgValue: string) => {
        const isSelected = selectedBackgrounds.includes(bgValue);
        let newSelectedBgs;

        if (bgValue === 'custom') {
            // "Custom" is mutually exclusive
            newSelectedBgs = isSelected ? [] : ['custom'];
        } else {
            // Filter out 'custom' if any other option is selected
            const nonCustomSelections = selectedBackgrounds.filter(bg => bg !== 'custom');
            
            if (isSelected) {
                newSelectedBgs = nonCustomSelections.filter(bg => bg !== bgValue);
            } else {
                if (nonCustomSelections.length < 3) {
                    newSelectedBgs = [...nonCustomSelections, bgValue];
                } else {
                    return; // Max 3 reached
                }
            }
        }
        onSelectedBackgroundsChange(newSelectedBgs);
    };

    const inputClasses = "w-full p-2 rounded-md shadow-sm text-sm bg-white text-black placeholder-gray-500 border border-gray-300 focus:ring-green-500 focus:border-green-500";
    
    const hasManualSelections =
        selectedModels.length > 0 ||
        selectedBackgrounds.length > 0 ||
        (selectedBackgrounds.includes('custom') && customBackground.trim() !== '') ||
        selectedAngles.length > 0 ||
        selectedAspectRatio !== '' ||
        additionalOptions.trim() !== '' ||
        isCompositionLocked ||
        (appMode === 'persona' && (chestProfile !== 'off' || isChangingOutfit || isOutfitStay || isGroupMode));
    
    const SummaryTag: React.FC<{ onRemove: () => void; children: React.ReactNode }> = ({ onRemove, children }) => (
        <div className="bg-white border border-gray-300 rounded-full px-3 py-1 text-xs font-medium text-gray-800 flex items-center gap-2 animate-fade-in">
            <span>{children}</span>
            <button
                onClick={onRemove}
                className="-mr-2 h-5 w-5 rounded-full flex items-center justify-center text-gray-500 hover:bg-red-100 hover:text-red-600 transition-colors"
                aria-label="Hapus pilihan"
            >
                &times;
            </button>
        </div>
    );

    const handleBackgroundRemove = (bgValue: string) => {
        if (bgValue === 'custom') {
            onCustomBackgroundChange('');
        }
        onSelectedBackgroundsChange(selectedBackgrounds.filter(bg => bg !== bgValue));
    };

    // Pose Selections for Summary Boxes (Persona Mode)
    const mainPoseDescs = MODELS.filter(m => m.category === mainPoseCategory).map(m => m.desc);
    const selectedMainPoses = selectedModels.filter(desc => mainPoseDescs.includes(desc));
    const detailPoseDescs = [
        ...ONE_HAND_POSES, ...TWO_HAND_POSES, ...ONE_LEG_POSES, ...TWO_LEG_POSES, ...BODY_POSES
    ].map(p => p.desc);
    const selectedDetailPoses = selectedModels.filter(desc => detailPoseDescs.includes(desc));
    const specialPoseDescs = SPECIAL_POSES.map(p => p.desc);
    const selectedSpecialPoses = selectedModels.filter(desc => specialPoseDescs.includes(desc));
    const otherPoseDescs = MODELS.filter(m => m.category === otherPoseCategory).map(m => m.desc);
    const selectedOtherPoses = selectedModels.filter(desc => otherPoseDescs.includes(desc));

    // Concept Selections for Summary Boxes (Product Mode)
    const selectedConcepts = selectedModels
        .map(desc => PRODUCT_CONCEPTS.find(c => c.desc === desc))
        .filter((c): c is Model => c !== undefined);

    return (
        <div className="flex flex-col space-y-6 h-full">
            <h1 className="text-3xl font-bold text-center text-gray-800">Ara Studio Suite</h1>
            <p className="text-center text-sm text-gray-500 -mt-4">Didukung oleh AI Gemini</p>

            {/* Mode Selector */}
            <div className="p-1 bg-gray-200 rounded-xl flex items-center">
                 <button
                    onClick={() => onAppModeChange('persona')}
                    className={`flex-1 p-2 rounded-lg text-sm font-semibold transition-all duration-300 ${appMode === 'persona' ? 'bg-white shadow' : 'bg-transparent text-gray-600'}`}
                >
                    📸 Persona Studio
                </button>
                <button
                    onClick={() => onAppModeChange('product')}
                    className={`flex-1 p-2 rounded-lg text-sm font-semibold transition-all duration-300 ${appMode === 'product' ? 'bg-white shadow' : 'bg-transparent text-gray-600'}`}
                >
                    📦 Product Studio
                </button>
            </div>


            <div className="space-y-4">
                <Section title="1. Unggah Foto" bgColor="bg-sky-100" titleColor="text-sky-900" titleBgColor="bg-sky-200" isLoading={isLoading}>
                    <ImageUploader 
                        id="main-image" 
                        label={appMode === 'persona' ? (isGroupMode ? "Orang 1 (Subjek Utama)" : "Foto Sumber (Wajib)") : "Foto Produk (Wajib)"}
                        onFileChange={onMainImageChange} 
                        previewTitle="Sumber" 
                        imageUrl={mainImage}
                        enableAspectRatioAdjuster
                        previewSize='large'
                        isLockerEnabled={appMode === 'persona' && isCompositionLocked}
                        anchor={mainImageAnchor}
                        onAnchorChange={onMainImageAnchorChange}
                        isDetectingSubject={isDetectingSubject}
                    />
                    {appMode === 'persona' && (
                        <div className="mt-2">
                            <label className="flex items-center space-x-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isCompositionLocked}
                                    onChange={(e) => onIsCompositionLockedChange(e.target.checked)}
                                    className="h-4 w-4 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
                                    disabled={!mainImage}
                                />
                                <div>
                                    <span className="text-sm font-medium">Composition Guide v2.1</span>
                                    <p className="text-xs text-gray-500">Kunci kira-kira posisi & skala subjek sebagai panduan. Mode ini sekarang kompatibel dengan panel Atur Pose.</p>
                                </div>
                            </label>
                        </div>
                    )}
                     
                    {appMode === 'persona' && !isGroupMode && (
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-sky-200 mt-4">
                            <div>
                                <ImageUploader id="reference-image-1" label="Referensi 1 (Opsional)" onFileChange={onReferenceImage1Change} previewTitle="Ref 1" imageUrl={referenceImage1} enableAspectRatioAdjuster />
                                {referenceImage1 && (
                                    <ReferenceOptions 
                                        modes={reference1Modes}
                                        onModesChange={onReference1ModesChange}
                                        detail={reference1Detail}
                                        onDetailChange={onReference1DetailChange}
                                        inputClasses={inputClasses}
                                        onRefine={() => onRefine('ref1')}
                                        isRefining={refiningField === 'ref1'}
                                    />
                                )}
                            </div>
                            <div>
                                <ImageUploader id="reference-image-2" label="Referensi 2 (Opsional)" onFileChange={onReferenceImage2Change} previewTitle="Ref 2" imageUrl={referenceImage2} enableAspectRatioAdjuster />
                                {referenceImage2 && (
                                    <ReferenceOptions 
                                        modes={reference2Modes}
                                        onModesChange={onReference2ModesChange}
                                        detail={reference2Detail}
                                        onDetailChange={onReference2DetailChange}
                                        inputClasses={inputClasses}
                                        onRefine={() => onRefine('ref2')}
                                        isRefining={refiningField === 'ref2'}
                                    />
                                )}
                            </div>
                         </div>
                    )}
                    
                    {appMode === 'product' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-sky-200 mt-4">
                           <div>
                               <ImageUploader id="reference-image-1" label="Referensi 1 (Opsional)" onFileChange={onReferenceImage1Change} previewTitle="Ref 1" imageUrl={referenceImage1} enableAspectRatioAdjuster />
                               {referenceImage1 && (
                                   <ReferenceOptions 
                                       modes={reference1Modes}
                                       onModesChange={onReference1ModesChange}
                                       detail={reference1Detail}
                                       onDetailChange={onReference1DetailChange}
                                       inputClasses={inputClasses}
                                       onRefine={() => onRefine('ref1')}
                                       isRefining={refiningField === 'ref1'}
                                   />
                               )}
                           </div>
                            <div>
                               <ImageUploader id="reference-image-2" label="Referensi 2 (Opsional)" onFileChange={onReferenceImage2Change} previewTitle="Ref 2" imageUrl={referenceImage2} enableAspectRatioAdjuster />
                               {referenceImage2 && (
                                   <ReferenceOptions 
                                       modes={reference2Modes}
                                       onModesChange={onReference2ModesChange}
                                       detail={reference2Detail}
                                       onDetailChange={onReference2DetailChange}
                                       inputClasses={inputClasses}
                                       onRefine={() => onRefine('ref2')}
                                       isRefining={refiningField === 'ref2'}
                                   />
                               )}
                           </div>
                        </div>
                   )}

                    {appMode === 'persona' && (
                         <div className="pt-4 border-t border-sky-200 mt-4">
                            <ImageUploader 
                                id="face-focus-image" 
                                label="Face Focus (Opsional)" 
                                onFileChange={onFaceFocusImageChange} 
                                previewTitle="Face Focus" 
                                imageUrl={faceFocusImage} 
                                enableAspectRatioAdjuster
                            />
                            <p className="text-xs text-sky-800 bg-sky-200/60 p-2 rounded-md mt-2">
                                <b>Tips:</b> Unggah foto close-up wajah (seperti paspor) untuk meningkatkan presisi dan konsistensi wajah pada hasil akhir.
                            </p>
                        </div>
                    )}
                </Section>
                
                {appMode === 'persona' && (
                     <Section title="2. Studio Foto Grup" bgColor="bg-blue-100" titleColor="text-blue-900" titleBgColor="bg-blue-200" isLoading={isLoading}>
                        <div className="space-y-3">
                            <label className="flex items-center space-x-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isGroupMode}
                                    onChange={(e) => onSetGroupMode(e.target.checked)}
                                    className="h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    disabled={isAutoModeOn}
                                />
                                <span className={`text-sm font-medium ${isAutoModeOn ? 'text-gray-400' : ''}`}>Aktifkan Mode Grup</span>
                            </label>

                             {isGroupMode && (
                                <div className="space-y-4 pt-4 border-t border-blue-200">
                                     <div className="p-3 bg-blue-200/50 rounded-lg space-y-4">
                                        <h4 className="font-semibold text-sm text-blue-900">Tema & Interaksi Grup</h4>
                                        <div>
                                            <label htmlFor="group-theme" className="block text-xs font-medium text-gray-700 mb-1">Pilih Tema</label>
                                            <select 
                                                id="group-theme" 
                                                value={groupTheme} 
                                                onChange={(e) => onSetGroupTheme(e.target.value)}
                                                className={inputClasses}
                                            >
                                                <option value="">-- Tanpa Tema --</option>
                                                {GROUP_THEMES.map(theme => (
                                                    <option key={theme.id} value={theme.id}>{theme.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                         <div>
                                            <label htmlFor="interactive-pose" className="block text-xs font-medium text-gray-700 mb-1">Pilih Pose Interaktif</label>
                                            <select 
                                                id="interactive-pose" 
                                                value={interactivePose} 
                                                onChange={(e) => onSetInteractivePose(e.target.value)}
                                                className={inputClasses}
                                            >
                                                <option value="">-- Tanpa Arahan Pose --</option>
                                                {INTERACTIVE_POSES.map(pose => (
                                                    <option key={pose.id} value={pose.id}>{pose.name}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <p className="text-xs text-blue-800 bg-blue-200/60 p-2 rounded-md">
                                        <b>Mode Grup Aktif:</b> Unggah foto orang tambahan dan berikan instruksi posisi/pose untuk masing-masing.
                                    </p>
                                    <div className="space-y-4">
                                        {groupMembers.map((member, index) => (
                                            <div key={member.id} className="p-3 bg-blue-200/50 rounded-lg relative">
                                                {groupMembers.length > 1 && (
                                                    <button 
                                                        onClick={() => onRemoveGroupMember(member.id)}
                                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center text-sm font-bold shadow-md hover:bg-red-600 transition-colors"
                                                        aria-label={`Hapus Orang ${index + 2}`}
                                                    >
                                                        &times;
                                                    </button>
                                                )}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <ImageUploader 
                                                            id={`person-${member.id}-image`} 
                                                            label={`Orang ${index + 2}`} 
                                                            onFileChange={(image) => onUpdateGroupMemberImage({ id: member.id, image })} 
                                                            previewTitle={`Orang ${index + 2}`} 
                                                            imageUrl={member.image} 
                                                            enableAspectRatioAdjuster
                                                        />
                                                    </div>
                                                    <div className="flex items-center">
                                                        <textarea
                                                            placeholder={`Instruksi untuk Orang ${index + 2} (cth: duduk di sebelah kiri sambil tertawa)`}
                                                            value={member.instruction}
                                                            onChange={(e) => onUpdateGroupMemberInstruction({ id: member.id, instruction: e.target.value })}
                                                            className={inputClasses}
                                                            rows={3}
                                                            disabled={!member.image}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {groupMembers.length < 4 && (
                                        <button 
                                            onClick={onAddGroupMember}
                                            className="w-full mt-2 px-4 py-2 rounded-lg bg-blue-200 hover:bg-blue-300 transition-colors text-sm font-semibold text-blue-800 flex items-center justify-center gap-2"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                                            Tambah Orang
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </Section>
                )}

                {appMode === 'persona' && (
                    <Section title="3. Pakaian" bgColor="bg-orange-100" titleColor="text-orange-900" titleBgColor="bg-orange-200" isLoading={isLoading}>
                        <p className="text-xs text-gray-500 -mt-2">Berlaku untuk Orang 1 (subjek utama).</p>
                        <div className="space-y-3 pt-2">
                            <label className="flex items-center space-x-3">
                                <input
                                    type="checkbox"
                                    checked={isChangingOutfit}
                                    onChange={(e) => onIsChangingOutfitChange(e.target.checked)}
                                    className="h-4 w-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                                    disabled={isOutfitStay}
                                />
                                <span className={`text-sm font-medium ${isOutfitStay ? 'text-gray-400' : ''}`}>Aktifkan Ganti Pakaian</span>
                            </label>
                            
                            <label className="flex items-center space-x-3">
                                <input
                                    type="checkbox"
                                    checked={isOutfitStay}
                                    onChange={(e) => onIsOutfitStayChange(e.target.checked)}
                                    className="h-4 w-4 text-orange-600 border-gray-300 rounded focus:ring-orange-500"
                                    disabled={isChangingOutfit}
                                />
                                <span className={`text-sm font-medium ${isChangingOutfit ? 'text-gray-400' : ''}`}>Pertahankan Outfit Sumber</span>
                            </label>
                            
                            {isChangingOutfit && (
                                <div className="space-y-4 pt-4 border-t border-orange-200">
                                    <p className="text-xs text-orange-800 bg-orange-200/60 p-2 rounded-md">
                                        <b>Tips:</b> Untuk hasil terbaik, unggah 2 foto pakaian dari sudut berbeda (misal: depan & belakang). Ini membantu AI memahami detail pakaian dengan lebih akurat.
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <ImageUploader id="outfit-image-1" label="Foto Pakaian 1" onFileChange={onOutfitImage1Change} previewTitle="Pakaian 1" imageUrl={outfitImage1} enableAspectRatioAdjuster />
                                        <ImageUploader id="outfit-image-2" label="Foto Pakaian 2 (Opsional)" onFileChange={onOutfitImage2Change} previewTitle="Pakaian 2" imageUrl={outfitImage2} enableAspectRatioAdjuster />
                                    </div>
                                </div>
                            )}
                        </div>
                    </Section>
                )}
                
                {/* PERSONA MODE PANELS */}
                {appMode === 'persona' && (
                    <fieldset disabled={isAutoModeOn || isGroupMode} className="disabled:opacity-50 transition-opacity space-y-4">
                        <Section title="4. Atur Pose Utama (Opsional)" bgColor="bg-indigo-100" titleColor="text-indigo-900" titleBgColor="bg-indigo-200" isLoading={isLoading}>
                            <p className="text-xs text-gray-500 text-right -mt-2">Pilih maks. 5 kombinasi pose. ({selectedModels.length}/5)</p>
                            
                            <div className="flex space-x-2 border-b border-indigo-200">
                                {MAIN_POSE_CATEGORIES.map(category => (
                                    <button key={category.id} onClick={() => setMainPoseCategory(category.id)} className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 transition-colors ${mainPoseCategory === category.id ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                                        {category.name}
                                    </button>
                                ))}
                            </div>
                            <PoseButtonGrid poses={MODELS.filter(m => m.category === mainPoseCategory)} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="indigo"/>
                            {mainPoseCategory === 'tidur' && (
                                <p className="text-xs text-indigo-800 bg-indigo-200/60 p-2 rounded-md">
                                    <b>Rekomendasi Angle:</b> Untuk pose tidur, coba gunakan 'Bird's-eye View' atau 'High-angle' untuk hasil terbaik.
                                </p>
                            )}
                            {selectedMainPoses.length > 0 && (
                                <div className="mt-4 p-3 bg-indigo-200/50 rounded-lg space-y-2">
                                    <p className="text-sm font-semibold text-gray-700">Pose Utama Terpilih:</p>
                                    <ul className="list-disc list-inside space-y-1 text-xs text-gray-800">
                                        {selectedMainPoses.map((desc) => <li key={desc}>{desc}</li>)}
                                    </ul>
                                </div>
                            )}
                        </Section>
                        
                        <Section title="5. Atur Detail Pose (Opsional)" bgColor="bg-fuchsia-100" titleColor="text-fuchsia-900" titleBgColor="bg-fuchsia-200" isLoading={isLoading}>
                            <p className="text-xs text-gray-500 text-right -mt-2">Pilih maks. 5 kombinasi pose. ({selectedModels.length}/5)</p>
                            <details className="bg-white/50 rounded-lg border border-fuchsia-200">
                                <summary className="p-2 text-sm font-medium cursor-pointer">Satu Tangan</summary>
                                <div className="p-2 border-t border-fuchsia-200">
                                    <PoseButtonGrid poses={ONE_HAND_POSES} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="fuchsia"/>
                                </div>
                            </details>
                            <details className="bg-white/50 rounded-lg border border-fuchsia-200">
                                <summary className="p-2 text-sm font-medium cursor-pointer">Dua Tangan</summary>
                                <div className="p-2 border-t border-fuchsia-200">
                                    <PoseButtonGrid poses={TWO_HAND_POSES} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="fuchsia"/>
                                </div>
                            </details>
                            <details className="bg-white/50 rounded-lg border border-fuchsia-200">
                                <summary className="p-2 text-sm font-medium cursor-pointer">Satu Kaki</summary>
                                <div className="p-2 border-t border-fuchsia-200">
                                    <PoseButtonGrid poses={ONE_LEG_POSES} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="fuchsia"/>
                                </div>
                            </details>
                            <details className="bg-white/50 rounded-lg border border-fuchsia-200">
                                <summary className="p-2 text-sm font-medium cursor-pointer">Dua Kaki</summary>
                                <div className="p-2 border-t border-fuchsia-200">
                                    <PoseButtonGrid poses={TWO_LEG_POSES} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="fuchsia"/>
                                </div>
                            </details>
                            <details className="bg-white/50 rounded-lg border border-fuchsia-200">
                                <summary className="p-2 text-sm font-medium cursor-pointer">Badan</summary>
                                <div className="p-2 border-t border-fuchsia-200">
                                    <PoseButtonGrid poses={BODY_POSES} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="fuchsia"/>
                                </div>
                            </details>
                            {selectedDetailPoses.length > 0 && (
                                <div className="mt-4 p-3 bg-fuchsia-200/50 rounded-lg space-y-2">
                                    <p className="text-sm font-semibold text-gray-700">Detail Pose Terpilih:</p>
                                    <ul className="list-disc list-inside space-y-1 text-xs text-gray-800">
                                        {selectedDetailPoses.map((desc) => <li key={desc}>{desc}</li>)}
                                    </ul>
                                </div>
                            )}
                        </Section>

                        <Section title="6. Pose Spesial (Opsional)" bgColor="bg-rose-100" titleColor="text-rose-900" titleBgColor="bg-rose-200" isLoading={isLoading}>
                            <p className="text-xs text-gray-500 text-right -mt-2">Pilih maks. 5 kombinasi pose. ({selectedModels.length}/5)</p>
                            <PoseButtonGrid poses={SPECIAL_POSES} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="rose"/>
                            {selectedSpecialPoses.length > 0 && (
                                <div className="mt-4 p-3 bg-rose-200/50 rounded-lg space-y-2">
                                    <p className="text-sm font-semibold text-gray-700">Pose Spesial Terpilih:</p>
                                    <ul className="list-disc list-inside space-y-1 text-xs text-gray-800">
                                        {selectedSpecialPoses.map((desc) => <li key={desc}>{desc}</li>)}
                                    </ul>
                                </div>
                            )}
                        </Section>

                        <Section title="7. Pose Lainnya (Opsional)" bgColor="bg-lime-100" titleColor="text-lime-900" titleBgColor="bg-lime-200" isLoading={isLoading}>
                            <p className="text-xs text-gray-500 text-right -mt-2">Pilih maks. 5 kombinasi pose. ({selectedModels.length}/5)</p>
                            <div className="flex space-x-2 border-b border-lime-200">
                                {CATEGORIES.map(category => (
                                    <button key={category.id} onClick={() => setOtherPoseCategory(category.id)} className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 transition-colors ${otherPoseCategory === category.id ? 'border-lime-600 text-lime-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                                        {category.name}
                                    </button>
                                ))}
                            </div>
                            <PoseButtonGrid poses={MODELS.filter(m => m.category === otherPoseCategory)} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="lime"/>
                            {selectedOtherPoses.length > 0 && (
                                <div className="mt-4 p-3 bg-lime-200/50 rounded-lg space-y-2">
                                    <p className="text-sm font-semibold text-gray-700">Pose Lainnya Terpilih:</p>
                                    <ul className="list-disc list-inside space-y-1 text-xs text-gray-800">
                                        {selectedOtherPoses.map((desc) => <li key={desc}>{desc}</li>)}
                                    </ul>
                                </div>
                            )}
                        </Section>
                    </fieldset>
                )}

                {/* PRODUCT MODE PANELS */}
                {appMode === 'product' && (
                     <fieldset disabled={isAutoModeOn} className="disabled:opacity-50 transition-opacity space-y-4">
                        <Section title="2. Pementasan & Konsep (Opsional)" bgColor="bg-indigo-100" titleColor="text-indigo-900" titleBgColor="bg-indigo-200" isLoading={isLoading}>
                            <p className="text-xs text-gray-500 text-right -mt-2">Pilih maks. 5 kombinasi konsep. ({selectedModels.length}/5)</p>
                            
                            <div className="flex space-x-2 border-b border-indigo-200">
                                {PRODUCT_CONCEPT_CATEGORIES.map(category => (
                                    <button key={category.id} onClick={() => setProductConceptCategory(category.name)} className={`px-4 py-2 text-sm font-medium -mb-px border-b-2 transition-colors ${productConceptCategory === category.name ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                                        {category.name}
                                    </button>
                                ))}
                            </div>
                            <PoseButtonGrid poses={PRODUCT_CONCEPTS.filter(m => m.category === productConceptCategory)} selectedModels={selectedModels} onSelect={handleModelSelect} themeColor="indigo"/>
                             {selectedConcepts.length > 0 && (
                                <div className="mt-4 p-3 bg-indigo-200/50 rounded-lg space-y-2">
                                    <p className="text-sm font-semibold text-gray-700">Konsep Terpilih:</p>
                                    <ul className="list-disc list-inside space-y-1 text-xs text-gray-800">
                                        {selectedConcepts.map((concept) => <li key={concept.desc}>{concept.name}</li>)}
                                    </ul>
                                </div>
                            )}
                        </Section>
                     </fieldset>
                )}

                 <Section title={appMode === 'persona' ? "8. Atur Latar (Opsional)" : "3. Atur Latar (Opsional)"} bgColor="bg-teal-100" titleColor="text-teal-900" titleBgColor="bg-teal-200" isLoading={isLoading}>
                    <p className="text-xs text-gray-500 text-right -mt-1">Pilih maks. 3 latar. ({selectedBackgrounds.filter(b=>b !== 'custom').length}/3)</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                        {BACKGROUND_OPTIONS.map(bg => {
                            const isChecked = selectedBackgrounds.includes(bg.value);
                            const isDisabled = !isChecked && bg.value !== 'custom' && selectedBackgrounds.filter(b=>b !== 'custom').length >= 3;
                            return (
                                <button
                                    key={bg.value}
                                    onClick={() => handleBackgroundSelect(bg.value)}
                                    disabled={isDisabled}
                                    className={`p-2 rounded-lg text-left cursor-pointer transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed ${isChecked ? 'bg-teal-600 text-white ring-2 ring-teal-600' : 'bg-white hover:bg-teal-100/50 border'}`}
                                >
                                    {bg.label}
                                </button>
                            )
                        })}
                    </div>
                    {selectedBackgrounds.includes('custom') && (
                         <input
                            type="text"
                            placeholder="Contoh: Di puncak gunung bersalju"
                            value={customBackground}
                            onChange={(e) => onCustomBackgroundChange(e.target.value)}
                            className={`mt-2 ${inputClasses.replace('border-gray-300', 'border-teal-300')} !bg-teal-50`}
                         />
                    )}
                </Section>
                
                <fieldset disabled={isAutoModeOn} className="disabled:opacity-50 transition-opacity">
                    <Section title={appMode === 'persona' ? "9. Atur Angle Kamera (Opsional)" : "4. Atur Angle Kamera (Opsional)"} bgColor="bg-amber-100" titleColor="text-amber-900" titleBgColor="bg-amber-200" isLoading={isLoading}>
                         <p className="text-xs text-gray-500 text-right -mt-2">Pilih maks. 3 angle (berurutan). ({selectedAngles.length}/3)</p>
                         <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            <button
                                onClick={() => onSelectedAnglesChange([])}
                                className={`p-2 rounded-lg text-left cursor-pointer transition-colors text-sm font-medium ${selectedAngles.length === 0 ? 'bg-amber-600 text-white ring-2 ring-amber-600' : 'bg-white hover:bg-amber-100/50 border'}`}
                            >
                                Default
                            </button>
                            {ANGLES.map(angle => {
                                const angleIndex = selectedAngles.indexOf(angle.value);
                                const isSelected = angleIndex > -1;
                                return (
                                    <button
                                        key={angle.value}
                                        onClick={() => handleAngleSelect(angle.value)}
                                        title={angle.desc}
                                        className={`relative p-2 rounded-lg text-left cursor-pointer transition-colors text-sm font-medium ${isSelected ? 'bg-amber-600 text-white ring-2 ring-amber-600' : 'bg-white hover:bg-amber-100/50 border'}`}
                                    >
                                        {angle.label}
                                        {isSelected && (
                                            <span className="absolute top-1 right-1 bg-white text-amber-700 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">
                                                {angleIndex + 1}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        {selectedAngles.length > 0 && (
                            <div className="mt-4 p-3 bg-amber-200/50 rounded-lg space-y-2">
                                <h4 className="text-sm font-semibold text-gray-700">Deskripsi Angle Terpilih:</h4>
                                <ul className="space-y-1 text-xs text-gray-800">
                                    {selectedAngles.map((angleValue, index) => {
                                        const angle = ANGLES.find(a => a.value === angleValue);
                                        if (!angle) return null;
                                        return (
                                            <li key={angleValue} className="leading-relaxed">
                                                <strong className="text-amber-800">Angle {index + 1}: {angle.label}</strong> &mdash; {angle.desc}
                                            </li>
                                        );
                                    })}
                                </ul>
                            </div>
                        )}
                    </Section>
                </fieldset>

                <Section title={appMode === 'persona' ? "10. Aspect Ratio" : "5. Aspect Ratio"} bgColor="bg-cyan-100" titleColor="text-cyan-900" titleBgColor="bg-cyan-200" isLoading={isLoading}>
                     <div className="grid grid-cols-3 gap-x-4 gap-y-2">
                        {['', '9:16', '16:9', '1:1', '3:4', '4:3'].map(ratio => (
                             <label key={ratio} className="flex items-center space-x-3">
                                <input type="radio" name="aspect-ratio" value={ratio} checked={selectedAspectRatio === ratio} onChange={(e) => onSelectedAspectRatioChange(e.target.value)} className="h-4 w-4 text-cyan-600 border-gray-300 focus:ring-cyan-500"/>
                                <span className="ml-1 text-sm">{ratio === '' ? 'Default' : ratio}</span>
                             </label>
                        ))}
                    </div>
                </Section>

                {appMode === 'persona' && (
                    <Section title="11. Chest Profile Enhancer" bgColor="bg-red-100" titleColor="text-red-900" titleBgColor="bg-red-200" isLoading={isLoading}>
                        <p className="text-xs text-gray-500 -mt-2">(Khusus subjek wanita) Menerapkan penyesuaian untuk proporsi dada.</p>
                        <div className="flex flex-col space-y-2 pt-2">
                            <label className="flex items-center space-x-3 p-2 rounded-md hover:bg-red-200/50 transition-colors">
                                <input
                                    type="radio"
                                    name="chestProfile"
                                    value="off"
                                    checked={chestProfile === 'off'}
                                    onChange={(e) => onChestProfileChange(e.target.value)}
                                    className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"
                                />
                                <span className="text-sm font-medium text-gray-800">Nonaktif</span>
                            </label>

                            <label className="flex items-center space-x-3 p-2 rounded-md hover:bg-red-200/50 transition-colors">
                                <input
                                    type="radio"
                                    name="chestProfile"
                                    value="level1"
                                    checked={chestProfile === 'level1'}
                                    onChange={(e) => onChestProfileChange(e.target.value)}
                                    className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"
                                />
                                <div>
                                    <span className="text-sm font-medium text-gray-800">Level 1: Natural Refinement</span>
                                    <p className="text-xs text-gray-500">Menyempurnakan proporsi untuk siluet yang lebih penuh dan alami.</p>
                                </div>
                            </label>

                            <label className="flex items-center space-x-3 p-2 rounded-md hover:bg-red-200/50 transition-colors">
                                <input
                                    type="radio"
                                    name="chestProfile"
                                    value="level2a"
                                    checked={chestProfile === 'level2a'}
                                    onChange={(e) => onChestProfileChange(e.target.value)}
                                    className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"
                                />
                                <div>
                                    <span className="text-sm font-medium text-gray-800">Level 2a: Artistic Sculpting</span>
                                    <p className="text-xs text-gray-500">Membentuk area dada dengan volume dan definisi yang jelas, termasuk belahan jika pakaian memungkinkan.</p>
                                </div>
                            </label>
                            <label className="flex items-center space-x-3 p-2 rounded-md hover:bg-red-200/50 transition-colors">
                                <input
                                    type="radio"
                                    name="chestProfile"
                                    value="level2b"
                                    checked={chestProfile === 'level2b'}
                                    onChange={(e) => onChestProfileChange(e.target.value)}
                                    className="h-4 w-4 text-red-600 border-gray-300 focus:ring-red-500"
                                />
                                <div>
                                    <span className="text-sm font-medium text-gray-800">Level 2b: Contour Enhancement</span>
                                    <p className="text-xs text-gray-500">Membentuk kontur dengan penekanan pada garis tengah alami untuk penampilan yang lebih menonjol.</p>
                                </div>
                            </label>
                        </div>
                    </Section>
                )}
                
                 <Section title="Instruksi Tambahan (Opsional)" bgColor="bg-stone-100" titleColor="text-stone-900" titleBgColor="bg-stone-200" isLoading={isLoading}>
                     <div className="relative">
                        <textarea
                            placeholder={appMode === 'persona' ? "Contoh: 'tambahkan kacamata hitam', 'buat rambutnya sedikit berantakan'" : "Contoh: 'tambahkan beberapa tetes air di produk', 'buat pencahayaan dramatis dari samping'"}
                            rows={3}
                            value={additionalOptions}
                            onChange={(e) => onAdditionalOptionsChange(e.target.value)}
                            className={`${inputClasses.replace('border-gray-300', 'border-gray-300')} !bg-stone-50 pr-20`}
                        />
                         <button 
                            onClick={() => onRefine('additional')}
                            disabled={refiningField === 'additional'}
                            className="absolute top-1.5 right-1.5 flex items-center gap-1 px-2 py-1 rounded-md bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-semibold transition-colors disabled:bg-gray-200 disabled:cursor-wait"
                            title="Sempurnakan instruksi dengan AI"
                        >
                            {refiningField === 'additional' ? (
                                <div className="w-3 h-3 border-2 border-gray-500 border-t-gray-600 rounded-full animate-spin"></div>
                            ) : '✨'}
                            Refine
                        </button>
                    </div>
                </Section>
                
                { !isAutoModeOn && hasManualSelections && (
                    <Section title="Ringkasan Pilihan Anda" bgColor="bg-green-100" titleColor="text-green-900" titleBgColor="bg-green-200" isLoading={isLoading}>
                        <div className="space-y-4 text-gray-800">
                            {appMode === 'persona' && (isChangingOutfit || isOutfitStay) && (
                                <div>
                                    <h4 className="font-semibold text-sm">Pakaian</h4>
                                    <p className="text-xs mt-1 pl-2 text-gray-600">
                                        {isChangingOutfit ? 'Menggunakan pakaian baru dari referensi.' :
                                        isOutfitStay ? 'Mempertahankan outfit dari foto sumber.' :
                                        'Outfit diserahkan pada kreasi AI.'}
                                    </p>
                                </div>
                            )}

                            {selectedModels.length > 0 && (
                                <div>
                                    <h4 className="font-semibold text-sm">{appMode === 'persona' ? 'Pose & Staging' : 'Konsep & Staging'}</h4>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {selectedModels.map(desc => {
                                            const model = appMode === 'persona' 
                                                ? MODELS.find(m => m.desc === desc)
                                                : PRODUCT_CONCEPTS.find(m => m.desc === desc);
                                            return (
                                                <SummaryTag key={desc} onRemove={() => onSelectedModelChange(selectedModels.filter(m => m !== desc))}>
                                                    {model?.name || desc.substring(0, 30) + '...'}
                                                </SummaryTag>
                                            )
                                        })}
                                    </div>
                                </div>
                            )}
                            {(selectedBackgrounds.length > 0 || selectedAngles.length > 0) && (
                                <div>
                                    <h4 className="font-semibold text-sm">Latar & Angle</h4>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {selectedBackgrounds.map(val => {
                                            const bgObject = BACKGROUND_OPTIONS.find(b => b.value === val);
                                            const label = bgObject ? bgObject.label : (val === 'custom' ? `Kustom` : val);
                                            return (
                                                <SummaryTag key={val} onRemove={() => handleBackgroundRemove(val)}>
                                                    {label}
                                                </SummaryTag>
                                            );
                                        })}
                                        {selectedAngles.map((val, index) => {
                                             const angle = ANGLES.find(a => a.value === val);
                                             return (
                                                <SummaryTag key={val} onRemove={() => onSelectedAnglesChange(selectedAngles.filter(a => a !== val))}>
                                                    {`#${index + 1}: ${angle?.label || val}`}
                                                </SummaryTag>
                                             )
                                        })}
                                    </div>
                                </div>
                            )}
                            
                            {(selectedAspectRatio || additionalOptions.trim() || isCompositionLocked || (appMode === 'persona' && chestProfile !== 'off')) && (
                                <div>
                                    <h4 className="font-semibold text-sm">Opsi Lainnya</h4>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {isCompositionLocked && appMode === 'persona' && (
                                            <SummaryTag onRemove={() => onIsCompositionLockedChange(false)}>
                                                Panduan Komposisi
                                            </SummaryTag>
                                        )}
                                        {selectedAspectRatio && (
                                             <SummaryTag onRemove={() => onSelectedAspectRatioChange('')}>
                                                Ratio: {selectedAspectRatio}
                                            </SummaryTag>
                                        )}
                                        {additionalOptions.trim() && (
                                            <SummaryTag onRemove={() => onAdditionalOptionsChange('')}>
                                                Instruksi: {additionalOptions.length > 20 ? additionalOptions.substring(0, 20) + '...' : additionalOptions}
                                            </SummaryTag>
                                        )}
                                        {appMode === 'persona' && chestProfile !== 'off' && (
                                            <SummaryTag onRemove={() => onChestProfileChange('off')}>
                                                Dada: {chestProfile === 'level1' ? 'Level 1' : (chestProfile === 'level2a' ? 'Level 2a' : 'Level 2b')}
                                            </SummaryTag>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Section>
                )}

                <div className="pt-4 space-y-4">
                     <Section title="Mode Auto & Jumlah Hasil" bgColor="bg-purple-100" titleColor="text-purple-900" titleBgColor="bg-purple-200" isLoading={isLoading}>
                        <div className="flex flex-col space-y-3">
                            <div>
                                <h4 className="text-sm font-semibold text-gray-700">Jumlah Hasil Foto</h4>
                                <div className="flex items-center space-x-2 mt-2">
                                    {[1, 2, 3, 4, 5].map(num => (
                                        <button
                                            key={num}
                                            onClick={() => onNumberOfImagesChange(num)}
                                            disabled={num > 1 && !isAutoModeOn}
                                            className={`w-10 h-10 rounded-lg text-sm font-bold transition-colors ${numberOfImages === num ? 'bg-purple-600 text-white ring-2 ring-purple-600' : 'bg-white hover:bg-purple-100/50 border'} disabled:opacity-50 disabled:cursor-not-allowed`}
                                        >
                                            {num}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="pt-3 border-t border-purple-200">
                                <label className="flex items-center space-x-3 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={isAutoModeOn}
                                        onChange={onAutoModeToggle}
                                        className="h-5 w-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                                    />
                                    <div>
                                        <span className="text-sm font-medium">Aktifkan Mode Auto</span>
                                        <p className="text-xs text-gray-500">Biarkan AI mengambil alih sebagai sutradara untuk membuat variasi kreatif. Opsi pose dan angle manual akan dinonaktifkan.</p>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </Section>
                    <div className="flex items-center gap-2 pt-4">
                        <button
                            onClick={onReset}
                            disabled={isLoading || !mainImage}
                            className="flex-1 bg-red-600 text-white font-bold py-3 px-2 rounded-xl shadow-lg hover:bg-red-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none text-sm"
                            title="Reset semua pilihan"
                        >
                            Reset
                        </button>
                        <button
                            onClick={onGenerate}
                            disabled={isLoading || !mainImage}
                            className="flex-3 w-3/4 bg-green-600 text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:bg-green-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed focus:outline-none"
                        >
                            {isLoading ? 'Sedang Memproses...' : `Generate ${isAutoModeOn && numberOfImages > 1 ? `${numberOfImages} Foto` : 'Foto'}`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};