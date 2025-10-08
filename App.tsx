
import React, { useReducer, useEffect, useRef } from 'react';
import { ControlPanel } from './components/ControlPanel';
import { ResultPanel } from './components/ResultPanel';
import { MessageBox } from './components/MessageBox';
import { HistoryPanel } from './components/HistoryPanel';
import { MagicEditModal } from './components/MagicEditModal';
import { AnimationPanel } from './components/AnimationPanel';
import { generateImageWithGemini, dataUrlToPart, generateAutoPlan, editImageWithGemini, generateVideoWithGemini, ApiError, prepareImageForVideo, expandImageToLandscapeWithGemini, generateAraAnimationPlan, refineAnimationPrompt, refineUserPrompt, detectSubject, generateMultipleAutoPlans } from './services/geminiService';
import type { Message } from './types';
import type { GenerateImageParams, GroupMember, CompositionLockerData } from './services/geminiService';

let nextGroupId = 0;

interface AppState {
    appMode: 'persona' | 'product';
    mainImage: string | null;
    faceFocusImage: string | null;
    outfitImage1: string | null;
    outfitImage2: string | null;
    referenceImage1: string | null;
    referenceImage2: string | null;
    reference1Modes: string[];
    reference1Detail: string;
    reference2Modes: string[];
    reference2Detail: string;
    selectedModels: string[];
    selectedBackgrounds: string[];
    customBackground: string;
    additionalOptions: string;
    isChangingOutfit: boolean;
    isOutfitStay: boolean;
    selectedAngles: string[];
    selectedAspectRatio: string;
    chestProfile: string;
    isLoading: boolean;
    generatedImages: string[];
    message: Message | null;
    previewImage: string | null;
    isAutoModeOn: boolean;
    numberOfImages: number;
    isPlanLoading: boolean;
    autoModePlans: string[];
    reworkingPlanIndex: number | null;
    history: string[];
    editingImage: string | null;
    isEditing: boolean;
    isApplyingEdit: boolean;
    adaptingImageIndex: number | null;
    refiningField: 'ref1' | 'ref2' | 'additional' | null;
    // Group Mode State
    isGroupMode: boolean;
    groupMembers: Array<{ id: number; image: string | null; instruction: string }>;
    groupTheme: string;
    interactivePose: string;
    // Animation State
    isAnimationPanelVisible: boolean;
    animatingImage: string | null;
    preparedAnimatingImage: string | null;
    isAnimatingImagePillarboxed: boolean;
    animationClientRequest: string; // For manual mode
    animationSubjectAction: string; // For Ara Smart Mode
    animationCameraMove: string;  // For Ara Smart Mode
    animationMood: string;        // For Ara Smart Mode
    animationStatus: 'idle' | 'generating' | 'success' | 'error';
    generatedVideoUrl: string | null;
    animationLoadingMessage: string;
    isAraSmartAnimationOn: boolean;
    araSmartAnimationPlan: string | null;
    isAnimationPlanLoading: boolean;
    // Composition Locker State
    isCompositionLocked: boolean;
    compositionLockerData: CompositionLockerData | null;
    manualAnchor: { x: number; y: number } | null;
    isDetectingSubject: boolean;
}

type AppAction =
    | { type: 'SET_STATE'; payload: Partial<AppState> }
    | { type: 'SET_APP_MODE'; payload: 'persona' | 'product' }
    | { type: 'TOGGLE_AUTO_MODE' }
    | { type: 'SET_IS_CHANGING_OUTFIT'; payload: boolean }
    | { type: 'SET_IS_OUTFIT_STAY'; payload: boolean }
    | { type: 'SET_NUMBER_OF_IMAGES'; payload: number }
    | { type: 'START_PLANNING'; payload: { message: Message } }
    | { type: 'PLANNING_SUCCESS'; payload: { plans: string[]; message: Message } }
    | { type: 'PLANNING_FAILURE'; payload: Message }
    | { type: 'START_REWORKING_PLAN'; payload: { index: number; message: Message } }
    | { type: 'REWORK_PLAN_SUCCESS'; payload: { index: number; newPlan: string; message: Message } }
    | { type: 'REWORK_PLAN_FAILURE'; payload: Message }
    | { type: 'START_GENERATION' }
    | { type: 'GENERATION_SUCCESS'; payload: { images: string[]; message: Message } }
    | { type: 'GENERATION_FAILURE'; payload: Message }
    | { type: 'START_EDITING'; payload: string }
    | { type: 'CANCEL_EDITING' }
    | { type: 'START_APPLYING_EDIT'; payload: Message }
    | { type: 'APPLY_EDIT_SUCCESS'; payload: { newImage: string; message: Message } }
    | { type: 'APPLY_EDIT_FAILURE'; payload: Message }
    | { type: 'RESET_OPTIONS' }
    | { type: 'HIDE_HISTORY_IMAGE'; payload: string }
    // Group Mode Actions
    | { type: 'SET_GROUP_MODE'; payload: boolean }
    | { type: 'ADD_GROUP_MEMBER' }
    | { type: 'REMOVE_GROUP_MEMBER'; payload: { id: number } }
    | { type: 'UPDATE_GROUP_MEMBER_IMAGE'; payload: { id: number; image: string | null } }
    | { type: 'UPDATE_GROUP_MEMBER_INSTRUCTION'; payload: { id: number; instruction: string } }
    | { type: 'SET_GROUP_THEME'; payload: string }
    | { type: 'SET_INTERACTIVE_POSE'; payload: string }
    // Refine Actions
    | { type: 'START_REFINE'; payload: 'ref1' | 'ref2' | 'additional' }
    | { type: 'REFINE_SUCCESS'; payload: { field: 'ref1' | 'ref2' | 'additional'; newText: string } }
    | { type: 'REFINE_FAILURE'; payload: Message }
    // Landscape Adapt Actions
    | { type: 'START_LANDSCAPE_ADAPT'; payload: number }
    | { type: 'LANDSCAPE_ADAPT_SUCCESS'; payload: { newImage: string; index: number; message: Message } }
    | { type: 'LANDSCAPE_ADAPT_FAILURE'; payload: Message }
    // Animation Actions
    | { type: 'TOGGLE_ANIMATION_PANEL' }
    | { type: 'START_ANIMATION'; payload: { originalImage: string, preparedImage: string, isPillarboxed: boolean } }
    | { type: 'SET_ANIMATION_PROMPT'; payload: Partial<{ clientRequest: string; subjectAction: string; cameraMove: string; mood: string; }> }
    | { type: 'UPDATE_ANIMATION_STATUS'; payload: { status: AppState['animationStatus']; message?: string } }
    | { type: 'VIDEO_GENERATION_SUCCESS'; payload: { videoUrl: string; message: Message } }
    | { type: 'VIDEO_GENERATION_FAILURE'; payload: Message }
    | { type: 'RESET_ANIMATION' }
    | { type: 'TOGGLE_ARA_SMART_ANIMATION' }
    | { type: 'START_ANIMATION_PLANNING' }
    | { type: 'ANIMATION_PLANNING_SUCCESS'; payload: { plan: string; message: Message } }
    | { type: 'ANIMATION_PLANNING_FAILURE'; payload: Message }
    // Composition Locker Actions
    | { type: 'START_SUBJECT_DETECTION' }
    | { type: 'SUBJECT_DETECTION_SUCCESS'; payload: CompositionLockerData | null }
    | { type: 'SET_MANUAL_ANCHOR'; payload: { x: number; y: number } | null };

const initialState: AppState = {
    appMode: 'persona',
    mainImage: null,
    faceFocusImage: null,
    outfitImage1: null,
    outfitImage2: null,
    referenceImage1: null,
    referenceImage2: null,
    reference1Modes: [],
    reference1Detail: '',
    reference2Modes: [],
    reference2Detail: '',
    selectedModels: [],
    selectedBackgrounds: [],
    customBackground: '',
    additionalOptions: '',
    isChangingOutfit: false,
    isOutfitStay: false,
    selectedAngles: [],
    selectedAspectRatio: '',
    chestProfile: 'off',
    isLoading: false,
    generatedImages: [],
    message: null,
    previewImage: null,
    isAutoModeOn: false,
    numberOfImages: 1,
    isPlanLoading: false,
    autoModePlans: [],
    reworkingPlanIndex: null,
    history: [],
    editingImage: null,
    isEditing: false,
    isApplyingEdit: false,
    adaptingImageIndex: null,
    refiningField: null,
    // Group Mode Initial State
    isGroupMode: false,
    groupMembers: [],
    groupTheme: '',
    interactivePose: '',
    // Animation Initial State
    isAnimationPanelVisible: false,
    animatingImage: null,
    preparedAnimatingImage: null,
    isAnimatingImagePillarboxed: false,
    animationClientRequest: '',
    animationSubjectAction: '',
    animationCameraMove: '',
    animationMood: '',
    animationStatus: 'idle',
    generatedVideoUrl: null,
    animationLoadingMessage: '',
    isAraSmartAnimationOn: false,
    araSmartAnimationPlan: null,
    isAnimationPlanLoading: false,
    // Composition Locker Initial State
    isCompositionLocked: false,
    compositionLockerData: null,
    manualAnchor: null,
    isDetectingSubject: false,
};

const appReducer = (state: AppState, action: AppAction): AppState => {
    switch (action.type) {
        case 'SET_STATE': {
            let newState = { ...state, ...action.payload };
            if ('mainImage' in action.payload && action.payload.mainImage === null) {
                // If main image is cleared, reset all locker state
                newState = {
                    ...newState,
                    isCompositionLocked: false,
                    compositionLockerData: null,
                    manualAnchor: null,
                    isDetectingSubject: false,
                };
            }
            return newState;
        }
        
        case 'SET_APP_MODE':
             // Reset creative options when switching modes to avoid irrelevant carry-over
            return {
                ...initialState,
                appMode: action.payload,
                mainImage: state.mainImage,
                history: state.history,
                message: { text: `Beralih ke Mode ${action.payload === 'persona' ? 'Persona' : 'Product'} Studio.`, type: 'info' }
            };

        case 'SET_IS_CHANGING_OUTFIT':
            return {
                ...state,
                isChangingOutfit: action.payload,
                isOutfitStay: action.payload ? false : state.isOutfitStay,
            };

        case 'SET_IS_OUTFIT_STAY':
            return {
                ...state,
                isOutfitStay: action.payload,
                isChangingOutfit: action.payload ? false : state.isChangingOutfit,
            };

        case 'TOGGLE_AUTO_MODE': {
            const isNowOn = !state.isAutoModeOn;
            return {
                ...state,
                isAutoModeOn: isNowOn,
                numberOfImages: isNowOn ? state.numberOfImages : 1,
                autoModePlans: [],
                isGroupMode: isNowOn ? false : state.isGroupMode, // Disable group mode if Auto mode is on
                groupMembers: isNowOn ? [] : state.groupMembers,
            };
        }
            
        case 'SET_NUMBER_OF_IMAGES':
            return { ...state, numberOfImages: action.payload, autoModePlans: [] };

        case 'START_PLANNING':
            return { ...state, isPlanLoading: true, message: action.payload.message, autoModePlans: [] };
        case 'PLANNING_SUCCESS':
            return { ...state, isPlanLoading: false, autoModePlans: action.payload.plans, message: action.payload.message };
        case 'PLANNING_FAILURE':
            return { ...state, isPlanLoading: false, message: action.payload };

        case 'START_REWORKING_PLAN':
            return { ...state, reworkingPlanIndex: action.payload.index, message: action.payload.message };
        case 'REWORK_PLAN_SUCCESS': {
            const updatedPlans = [...state.autoModePlans];
            updatedPlans[action.payload.index] = action.payload.newPlan;
            return { ...state, reworkingPlanIndex: null, autoModePlans: updatedPlans, message: action.payload.message };
        }
        case 'REWORK_PLAN_FAILURE':
            return { ...state, reworkingPlanIndex: null, message: action.payload };
        
        case 'START_GENERATION':
            return { ...state, isLoading: true, generatedImages: [], message: null };
        case 'GENERATION_SUCCESS':
            return {
                ...state,
                isLoading: false,
                generatedImages: action.payload.images,
                history: [...action.payload.images, ...state.history].slice(0, 10),
                message: action.payload.message,
            };
        case 'GENERATION_FAILURE':
            return { ...state, isLoading: false, message: action.payload };
        
        case 'START_EDITING':
            return { ...state, editingImage: action.payload, isEditing: true };
        case 'CANCEL_EDITING':
            return { ...state, editingImage: null, isEditing: false };
        case 'START_APPLYING_EDIT':
            return { ...state, isApplyingEdit: true, message: action.payload };
        case 'APPLY_EDIT_SUCCESS': {
            const newGeneratedImages = state.generatedImages.map(img => img === state.editingImage ? action.payload.newImage : img);
            const newHistory = [action.payload.newImage, ...state.history].slice(0, 10);
            return {
                ...state,
                isApplyingEdit: false,
                isEditing: false,
                editingImage: null,
                generatedImages: newGeneratedImages,
                history: newHistory,
                message: action.payload.message,
            };
        }
        case 'APPLY_EDIT_FAILURE':
            return { ...state, isApplyingEdit: false, message: action.payload };

        case 'RESET_OPTIONS':
            return {
                ...state,
                // Pose & Detail
                selectedModels: [],
                // Latar & Angle
                selectedBackgrounds: [],
                customBackground: '',
                selectedAngles: [],
                // Aspect Ratio
                selectedAspectRatio: '',
                // Instruksi Tambahan
                additionalOptions: '',
                chestProfile: 'off',
                // Mode Sutradara
                isAutoModeOn: false,
                numberOfImages: 1,
                autoModePlans: [],
                // Reference Image Instructions
                referenceImage1: null,
                referenceImage2: null,
                reference1Modes: [],
                reference1Detail: '',
                reference2Modes: [],
                reference2Detail: '',
                // Group Mode
                isGroupMode: false,
                groupMembers: [],
                groupTheme: '',
                interactivePose: '',
                message: { text: 'Semua opsi kreatif telah berhasil direset.', type: 'info' },
            };
        
        case 'HIDE_HISTORY_IMAGE':
            return {
                ...state,
                history: state.history.filter(img => img !== action.payload)
            };

        // --- GROUP MODE REDUCERS ---
        case 'SET_GROUP_MODE': {
            const isNowGroupMode = action.payload;
            if (isNowGroupMode) {
                // Switching TO group mode
                return {
                    ...state,
                    isGroupMode: true,
                    groupMembers: [{ id: nextGroupId++, image: null, instruction: '' }],
                    referenceImage1: null,
                    referenceImage2: null,
                    reference1Modes: [],
                    reference1Detail: '',
                    reference2Modes: [],
                    reference2Detail: '',
                    isAutoModeOn: false, // Disable Auto mode in group mode
                };
            } else {
                // Switching OFF group mode
                return {
                    ...state,
                    isGroupMode: false,
                    groupMembers: [],
                    groupTheme: '',
                    interactivePose: '',
                };
            }
        }
        case 'ADD_GROUP_MEMBER': {
             if (state.groupMembers.length >= 4) return state; // Max 4 additional members
             return {
                 ...state,
                 groupMembers: [...state.groupMembers, { id: nextGroupId++, image: null, instruction: '' }]
             };
        }
        case 'REMOVE_GROUP_MEMBER': {
            return {
                ...state,
                groupMembers: state.groupMembers.filter(member => member.id !== action.payload.id)
            };
        }
        case 'UPDATE_GROUP_MEMBER_IMAGE': {
            return {
                ...state,
                groupMembers: state.groupMembers.map(member =>
                    member.id === action.payload.id ? { ...member, image: action.payload.image } : member
                )
            };
        }
        case 'UPDATE_GROUP_MEMBER_INSTRUCTION': {
             return {
                ...state,
                groupMembers: state.groupMembers.map(member =>
                    member.id === action.payload.id ? { ...member, instruction: action.payload.instruction } : member
                )
            };
        }
        case 'SET_GROUP_THEME':
            return { ...state, groupTheme: action.payload };
        case 'SET_INTERACTIVE_POSE':
            return { ...state, interactivePose: action.payload };

        case 'START_REFINE':
            return { ...state, refiningField: action.payload, message: { text: 'Menyempurnakan instruksi...', type: 'info' } };
        case 'REFINE_SUCCESS': {
            const { field, newText } = action.payload;
            let newState: Partial<AppState> = {};
            if (field === 'ref1') newState.reference1Detail = newText;
            if (field === 'ref2') newState.reference2Detail = newText;
            if (field === 'additional') newState.additionalOptions = newText;
            return { ...state, refiningField: null, ...newState, message: { text: 'Instruksi berhasil disempurnakan!', type: 'success' } };
        }
        case 'REFINE_FAILURE':
            // FIX: The payload for REFINE_FAILURE is a Message object directly.
            // Do not access .message on it.
            return { ...state, refiningField: null, message: action.payload };
            
        case 'START_LANDSCAPE_ADAPT':
            return { ...state, adaptingImageIndex: action.payload, message: { text: 'Mengadaptasi ke lanskap...', type: 'info' } };
        case 'LANDSCAPE_ADAPT_SUCCESS': {
            const { newImage, index } = action.payload;
            const oldImage = state.generatedImages[index];
            const newGeneratedImages = [...state.generatedImages];
            newGeneratedImages[index] = newImage;

            const newHistory = state.history.map(h => h === oldImage ? newImage : h);
            
            return {
                ...state,
                adaptingImageIndex: null,
                generatedImages: newGeneratedImages,
                history: newHistory,
                message: action.payload.message
            };
        }
        case 'LANDSCAPE_ADAPT_FAILURE':
            return { ...state, adaptingImageIndex: null, message: action.payload };
        
        case 'TOGGLE_ANIMATION_PANEL': {
            const isVisible = !state.isAnimationPanelVisible;
             if (!isVisible) {
                // If closing, reset all animation state
                return {
                    ...state,
                    isAnimationPanelVisible: false,
                    animatingImage: null,
                    preparedAnimatingImage: null,
                    isAnimatingImagePillarboxed: false,
                    animationClientRequest: '',
                    animationSubjectAction: '',
                    animationCameraMove: '',
                    animationMood: '',
                    animationStatus: 'idle',
                    generatedVideoUrl: null,
                    animationLoadingMessage: '',
                    isAraSmartAnimationOn: false,
                    araSmartAnimationPlan: null,
                    isAnimationPlanLoading: false,
                };
            }
            return { ...state, isAnimationPanelVisible: isVisible };
        }
            
        case 'START_ANIMATION':
            return {
                ...state,
                animationStatus: 'idle',
                generatedVideoUrl: null,
                animationClientRequest: '',
                animationSubjectAction: '',
                animationCameraMove: '',
                animationMood: '',
                animatingImage: action.payload.originalImage,
                preparedAnimatingImage: action.payload.preparedImage,
                isAnimatingImagePillarboxed: action.payload.isPillarboxed,
                araSmartAnimationPlan: null, // Reset plan when a new image is selected
            };
        case 'SET_ANIMATION_PROMPT': {
            const { clientRequest, subjectAction, cameraMove, mood } = action.payload;
            return {
                ...state,
                animationClientRequest: clientRequest ?? state.animationClientRequest,
                animationSubjectAction: subjectAction ?? state.animationSubjectAction,
                animationCameraMove: cameraMove ?? state.animationCameraMove,
                animationMood: mood ?? state.animationMood,
            };
        }
        case 'UPDATE_ANIMATION_STATUS':
            return {
                ...state,
                animationStatus: action.payload.status,
                animationLoadingMessage: action.payload.message || state.animationLoadingMessage,
            };
        case 'VIDEO_GENERATION_SUCCESS':
            return {
                ...state,
                animationStatus: 'success',
                generatedVideoUrl: action.payload.videoUrl,
                message: action.payload.message,
                animationLoadingMessage: '',
            };
        case 'VIDEO_GENERATION_FAILURE':
            return {
                ...state,
                animationStatus: 'error',
                message: action.payload,
                animationLoadingMessage: '',
            };
        case 'RESET_ANIMATION':
            return {
                ...state,
                animatingImage: null,
                preparedAnimatingImage: null,
                isAnimatingImagePillarboxed: false,
                animationClientRequest: '',
                animationSubjectAction: '',
                animationCameraMove: '',
                animationMood: '',
                animationStatus: 'idle',
                generatedVideoUrl: null,
                animationLoadingMessage: '',
                isAraSmartAnimationOn: false,
                araSmartAnimationPlan: null,
                isAnimationPlanLoading: false,
                message: { text: 'Studio animasi telah direset.', type: 'info' }
            };

        case 'TOGGLE_ARA_SMART_ANIMATION':
            return {
                ...state,
                isAraSmartAnimationOn: !state.isAraSmartAnimationOn,
                araSmartAnimationPlan: null, // Reset plan on toggle
            };
        case 'START_ANIMATION_PLANNING':
            return { ...state, isAnimationPlanLoading: true, message: { text: 'Ara sedang membuat rencana animasi...', type: 'info' } };
        case 'ANIMATION_PLANNING_SUCCESS':
            return { ...state, isAnimationPlanLoading: false, araSmartAnimationPlan: action.payload.plan, message: action.payload.message };
        case 'ANIMATION_PLANNING_FAILURE':
            return { ...state, isAnimationPlanLoading: false, message: action.payload };

        // --- COMPOSITION LOCKER REDUCERS ---
        case 'START_SUBJECT_DETECTION':
            return { ...state, isDetectingSubject: true, compositionLockerData: null, manualAnchor: null };
        case 'SUBJECT_DETECTION_SUCCESS':
            return { ...state, isDetectingSubject: false, compositionLockerData: action.payload };
        case 'SET_MANUAL_ANCHOR':
            return { ...state, manualAnchor: action.payload };
        
        default:
            return state;
    }
};


const App: React.FC = () => {
    const [state, dispatch] = useReducer(appReducer, initialState);
    const {
        appMode, mainImage, faceFocusImage, outfitImage1, outfitImage2, referenceImage1, referenceImage2,
        reference1Modes, reference1Detail, reference2Modes, reference2Detail,
        selectedModels, selectedBackgrounds, customBackground, additionalOptions,
        isChangingOutfit, isOutfitStay, selectedAngles, selectedAspectRatio, chestProfile,
        isLoading, generatedImages, message, previewImage,
        isAutoModeOn, numberOfImages, isPlanLoading, autoModePlans, reworkingPlanIndex,
        history, editingImage, isEditing, isApplyingEdit, adaptingImageIndex, refiningField,
        isGroupMode, groupMembers, groupTheme, interactivePose,
        isAnimationPanelVisible, animatingImage, preparedAnimatingImage, isAnimatingImagePillarboxed, 
        animationClientRequest, animationSubjectAction, animationCameraMove, animationMood,
        animationStatus, generatedVideoUrl, animationLoadingMessage,
        isAraSmartAnimationOn, araSmartAnimationPlan, isAnimationPlanLoading,
        isCompositionLocked, compositionLockerData, manualAnchor, isDetectingSubject,
    } = state;
    
    const resultRef = useRef<HTMLDivElement>(null);
    const animationRef = useRef<HTMLDivElement>(null);

    // Generic setter for simple state updates
    const setState = (payload: Partial<AppState>) => dispatch({ type: 'SET_STATE', payload });

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => {
                setState({ message: null });
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);
    
    useEffect(() => {
        if (generatedImages.length > 0 && !isLoading && resultRef.current) {
            resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }, [generatedImages, isLoading]);
    
    // Automatic Subject Detection for Composition Locker
    useEffect(() => {
        if (mainImage && appMode === 'persona') {
            const runDetection = async () => {
                dispatch({ type: 'START_SUBJECT_DETECTION' });
                try {
                    const imagePart = dataUrlToPart(mainImage);
                    const detectionResult = await detectSubject(imagePart);
                    dispatch({ type: 'SUBJECT_DETECTION_SUCCESS', payload: detectionResult });
                } catch (error) {
                    console.error("Subject detection failed in App:", error);
                    dispatch({ type: 'SUBJECT_DETECTION_SUCCESS', payload: null });
                }
            };
            runDetection();
        }
    }, [mainImage, appMode]);

    const handleManualAnchorChange = (anchor: { x: number; y: number } | null) => {
        dispatch({ type: 'SET_MANUAL_ANCHOR', payload: anchor });
    };

    const handleAutoModeToggle = () => {
        dispatch({ type: 'TOGGLE_AUTO_MODE' });
    };

    const handleConfirmPlans = async () => {
        if (!isAutoModeOn) return;

        dispatch({ type: 'START_PLANNING', payload: { message: { text: `AI sedang membuat ${numberOfImages} rencana unik...`, type: 'info' } } });
        
        try {
            const allPlans = await generateMultipleAutoPlans({
                appMode,
                outfitImage1: isChangingOutfit ? outfitImage1 : null,
                selectedBackgrounds, customBackground, additionalOptions, reference1Detail, reference2Detail,
                numberOfPlans: numberOfImages,
            });
            dispatch({ type: 'PLANNING_SUCCESS', payload: { plans: allPlans, message: { text: 'Pratinjau rencana berhasil dibuat!', type: 'success' } } });
        } catch (error) {
            let errorMessage = "Gagal membuat rencana.";
            if (error instanceof ApiError) {
                errorMessage = error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            dispatch({ type: 'PLANNING_FAILURE', payload: { text: errorMessage, type: 'error' } });
        }
    };

    const handleReworkPlan = async (indexToRework: number) => {
        dispatch({ type: 'START_REWORKING_PLAN', payload: { index: indexToRework, message: { text: `AI sedang merevisi rencana untuk Gambar ${indexToRework + 1}...`, type: 'info' } } });
       
        try {
            const newPlan = await generateAutoPlan({
                appMode,
                outfitImage1: isChangingOutfit ? outfitImage1 : null,
                selectedBackgrounds, customBackground, additionalOptions, reference1Detail, reference2Detail
            });
            dispatch({ type: 'REWORK_PLAN_SUCCESS', payload: { index: indexToRework, newPlan, message: { text: `Rencana untuk Gambar ${indexToRework + 1} berhasil direvisi!`, type: 'success' } } });
        } catch (error) {
            let errorMessage = `Gagal merevisi rencana untuk Gambar ${indexToRework + 1}.`;
            if (error instanceof ApiError) {
                errorMessage = error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            dispatch({ type: 'REWORK_PLAN_FAILURE', payload: { text: errorMessage, type: 'error' } });
        }
    };

    const handleRefine = async (field: 'ref1' | 'ref2' | 'additional') => {
        dispatch({ type: 'START_REFINE', payload: field });
        try {
            let textToRefine = '';
            if (field === 'ref1') textToRefine = state.reference1Detail;
            if (field === 'ref2') textToRefine = state.reference2Detail;
            if (field === 'additional') textToRefine = state.additionalOptions;

            if (!textToRefine.trim()) {
                 // FIX: The payload for REFINE_FAILURE should be a Message object directly.
                 dispatch({ type: 'REFINE_FAILURE', payload: { text: 'Tidak ada teks untuk disempurnakan.', type: 'info' } });
                 return;
            }

            const newText = await refineUserPrompt(textToRefine);
            dispatch({ type: 'REFINE_SUCCESS', payload: { field, newText } });
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : "Gagal menyempurnakan instruksi.";
            // FIX: The payload for REFINE_FAILURE should be a Message object directly.
            dispatch({ type: 'REFINE_FAILURE', payload: { text: errorMessage, type: 'error' } });
        }
    };

    const handleDownload = (imageUrl: string) => {
        if (!imageUrl) return;
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = 'ara_studio_high_res.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleStartEdit = (imageUrl: string) => {
        dispatch({ type: 'START_EDITING', payload: imageUrl });
    };

    const handleCancelEdit = () => {
        dispatch({ type: 'CANCEL_EDITING' });
    };

    const handleApplyEdit = async (prompt: string, maskDataUrl: string | null) => {
        if (!editingImage || !prompt.trim()) return;
        
        dispatch({ type: 'START_APPLYING_EDIT', payload: { text: 'Menerapkan editan ajaib...', type: 'info' } });
        
        try {
            const editedImageB64 = await editImageWithGemini(editingImage, prompt, maskDataUrl);
            if (editedImageB64) {
                const newImageUrl = `data:image/png;base64,${editedImageB64}`;
                dispatch({ type: 'APPLY_EDIT_SUCCESS', payload: { newImage: newImageUrl, message: { text: 'Edit berhasil diterapkan!', type: 'success' } } });
            } else {
                throw new Error("Gagal mendapatkan gambar editan dari API.");
            }
        } catch (error) {
            let errorMessage = "Terjadi kesalahan saat mengedit.";
            if (error instanceof ApiError) {
                errorMessage = error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            dispatch({ type: 'APPLY_EDIT_FAILURE', payload: { text: `Gagal mengedit: ${errorMessage}`, type: 'error' } });
        }
    };

    const handleReset = () => {
        dispatch({ type: 'RESET_OPTIONS' });
    };

    const handleGenerate = async () => {
        if (!mainImage) {
            setState({ message: { text: 'Mohon unggah foto utama terlebih dahulu!', type: 'error' } });
            return;
        }
        
        dispatch({ type: 'START_GENERATION' });
        
        try {
            const mainImagePart = dataUrlToPart(mainImage);
            const faceFocusImagePart = faceFocusImage ? dataUrlToPart(faceFocusImage) : null;
            const outfitImagePart1 = outfitImage1 && isChangingOutfit ? dataUrlToPart(outfitImage1) : null;
            const outfitImagePart2 = outfitImage2 && isChangingOutfit ? dataUrlToPart(outfitImage2) : null;
            const referenceImage1Part = referenceImage1 ? dataUrlToPart(referenceImage1) : null;
            const referenceImage2Part = referenceImage2 ? dataUrlToPart(referenceImage2) : null;
            
            const groupMemberParts: GroupMember[] = groupMembers
                .filter(m => m.image)
                .map(m => ({
                    imagePart: m.image ? dataUrlToPart(m.image) : null,
                    instruction: m.instruction,
                }));

            // Composition Locker Data
            const finalAnchor = manualAnchor || compositionLockerData?.anchor;
            const lockerDataForApi = isCompositionLocked && finalAnchor && compositionLockerData?.scale
                ? { anchor: finalAnchor, scale: compositionLockerData.scale }
                : null;


            const baseParams: Omit<GenerateImageParams, 'autoPlan' | 'isVariation' | 'variationIndex'> = {
                appMode, mainImagePart, faceFocusImagePart, outfitImagePart1, outfitImagePart2, referenceImage1Part,
                referenceImage2Part, selectedModels, selectedBackgrounds, customBackground, additionalOptions,
                selectedAngles, selectedAspectRatio, reference1Modes, reference1Detail, reference2Modes,
                reference2Detail, chestProfile, isOutfitStay, isChangingOutfit,
                isGroupMode, groupMembers: groupMemberParts, groupTheme, interactivePose,
                isCompositionLocked, compositionLockerData: lockerDataForApi,
                // FIX: Added missing isAutoModeOn property
                isAutoModeOn,
            };

            if (isAutoModeOn) {
                // AUTO MODE - MULTI-IMAGE FLOW
                setState({ message: { text: `Meng-generate ${numberOfImages} gambar...`, type: 'info' } });
                
                let plansToExecute = autoModePlans;
                if (plansToExecute.length === 0) {
                     setState({ message: { text: `AI sedang membuat ${numberOfImages} rencana unik...`, type: 'info' } });
                    try {
                        plansToExecute = await generateMultipleAutoPlans({
                            appMode,
                            outfitImage1: isChangingOutfit ? outfitImage1 : null,
                            selectedBackgrounds, customBackground, additionalOptions, reference1Detail, reference2Detail,
                            numberOfPlans: numberOfImages
                        });
                        setState({ autoModePlans: plansToExecute, message: { text: `Rencana dibuat. Sekarang meng-generate ${numberOfImages} gambar...`, type: 'info' } });
                    } catch (error) {
                        const msg = error instanceof Error ? error.message : "Gagal membuat rencana untuk variasi.";
                        dispatch({ type: 'GENERATION_FAILURE', payload: { text: msg, type: 'error' } });
                        return;
                    }
                }
                
                const imagePromises = plansToExecute.map(plan => generateImageWithGemini({ ...baseParams, autoPlan: plan }));
                const imageResults = await Promise.all(imagePromises);
                const successfulImages = imageResults.filter((b64): b64 is string => b64 !== null).map(b64 => `data:image/png;base64,${b64}`);
                
                if (successfulImages.length > 0) {
                    dispatch({ type: 'GENERATION_SUCCESS', payload: { images: successfulImages, message: { text: `${successfulImages.length} dari ${numberOfImages} gambar berhasil digenerate!`, type: 'success' } } });
                } else {
                     throw new Error('Tidak ada gambar yang berhasil digenerate.');
                }

            } else {
                // MANUAL MODE - SINGLE OR MULTI-IMAGE FLOW
                const hasChanges = selectedModels.length > 0 || selectedBackgrounds.length > 0 || selectedAngles.length > 0 ||
                    selectedAspectRatio !== '' || (appMode === 'persona' && (isChangingOutfit || isOutfitStay || faceFocusImage !== null)) ||
                    (referenceImage1 !== null && reference1Modes.length > 0) || (referenceImage2 !== null && reference2Modes.length > 0) ||
                    additionalOptions.trim() !== '' || (appMode === 'persona' && chestProfile !== 'off') ||
                    (isGroupMode && (groupMembers.some(m => m.image) || groupTheme || interactivePose)) ||
                    isCompositionLocked;

                if (!hasChanges && mainImage && numberOfImages === 1) {
                    dispatch({ type: 'GENERATION_SUCCESS', payload: { images: [mainImage], message: { text: 'Menampilkan gambar asli karena tidak ada perubahan yang dipilih.', type: 'info' } } });
                    return;
                }
                
                setState({ message: { text: `Meng-generate ${numberOfImages} ${numberOfImages > 1 ? 'variasi' : 'gambar'}...`, type: 'info' } });

                const imagePromises = Array.from({ length: numberOfImages }).map((_, index) =>
                    generateImageWithGemini({
                        ...baseParams,
                        autoPlan: '',
                        isVariation: numberOfImages > 1,
                        variationIndex: index + 1
                    })
                );

                const imageResults = await Promise.all(imagePromises);
                const successfulImages = imageResults.filter((b64): b64 is string => b64 !== null).map(b64 => `data:image/png;base64,${b64}`);
                
                if (successfulImages.length > 0) {
                    const successMessage = numberOfImages > 1
                        ? `${successfulImages.length} dari ${numberOfImages} gambar berhasil digenerate!`
                        : 'Gambar berhasil digenerate!';
                    dispatch({ type: 'GENERATION_SUCCESS', payload: { images: successfulImages, message: { text: successMessage, type: 'success' } } });
                } else {
                    throw new Error('Tidak ada gambar yang berhasil digenerate.');
                }
            }
        } catch (error) {
            console.error('Error generating image:', error);
            let errorMessage = 'Terjadi kesalahan tidak dikenal.';
            if (error instanceof ApiError) {
                errorMessage = error.message;
            } else if (error instanceof Error) {
                errorMessage = error.message;
            }
            dispatch({ type: 'GENERATION_FAILURE', payload: { text: `Terjadi kesalahan: ${errorMessage}`, type: 'error' } });
        }
    };

    // --- Landscape Adapt Handler ---
    const handleLandscapeAdapt = async (imageUrl: string, index: number) => {
        dispatch({ type: 'START_LANDSCAPE_ADAPT', payload: index });
        try {
            const newImage = await expandImageToLandscapeWithGemini(imageUrl);
            dispatch({
                type: 'LANDSCAPE_ADAPT_SUCCESS',
                payload: { newImage, index, message: { text: 'Gambar berhasil diadaptasi ke lanskap!', type: 'success' } }
            });
        } catch (error) {
            const errorMessage = error instanceof ApiError ? error.message : "Gagal mengadaptasi gambar.";
            dispatch({ type: 'LANDSCAPE_ADAPT_FAILURE', payload: { text: errorMessage, type: 'error' } });
        }
    };

    // --- Animation Handlers ---
    const handleStartAnimation = async (imageUrl: string | null) => {
        if (!imageUrl) {
            dispatch({ type: 'RESET_ANIMATION' });
            return;
        }

        try {
            const { preparedDataUrl, isPillarboxed } = await prepareImageForVideo(imageUrl);
            dispatch({
                type: 'START_ANIMATION',
                payload: {
                    originalImage: imageUrl,
                    preparedImage: preparedDataUrl,
                    isPillarboxed: isPillarboxed,
                }
            });
            setTimeout(() => {
                animationRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
        } catch (error) {
             const errorMessage = error instanceof Error ? error.message : "Gagal mempersiapkan gambar untuk video.";
             setState({ message: { text: errorMessage, type: 'error' } });
        }
    };

    const handleGenerateAnimationPlan = async () => {
        if (!preparedAnimatingImage || !animationSubjectAction.trim() && !animationCameraMove.trim() && !animationMood.trim()) {
            setState({ message: { text: 'Isi setidaknya satu instruksi untuk Ara!', type: 'error' } });
            return;
        }
        dispatch({ type: 'START_ANIMATION_PLANNING' });
        try {
            const imagePart = dataUrlToPart(preparedAnimatingImage);
            const plan = await generateAraAnimationPlan({
                subjectAction: animationSubjectAction,
                cameraMove: animationCameraMove,
                mood: animationMood,
                imagePart
            });
            dispatch({ type: 'ANIMATION_PLANNING_SUCCESS', payload: { plan, message: { text: 'Rencana animasi berhasil dibuat!', type: 'success' } } });
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Gagal membuat rencana animasi.";
            dispatch({ type: 'ANIMATION_PLANNING_FAILURE', payload: { text: errorMessage, type: 'error' } });
        }
    };

    const handleGenerateVideo = async () => {
        const hasSmartPrompt = animationSubjectAction.trim() || animationCameraMove.trim() || animationMood.trim();
        if (!preparedAnimatingImage || (!animationClientRequest.trim() && !hasSmartPrompt)) {
            setState({ message: { text: 'Pilih gambar dan isi prompt/request terlebih dahulu!', type: 'error' } });
            return;
        }


        dispatch({ type: 'UPDATE_ANIMATION_STATUS', payload: { status: 'generating', message: 'Mempersiapkan...' } });

        try {
            let finalPrompt = '';

            if (isAraSmartAnimationOn) {
                if (!araSmartAnimationPlan) {
                    setState({ message: { text: 'Mohon minta rencana dari Ara terlebih dahulu sebelum membuat video!', type: 'error' } });
                    dispatch({ type: 'UPDATE_ANIMATION_STATUS', payload: { status: 'idle' } });
                    return;
                }
                finalPrompt = araSmartAnimationPlan;
            } else {
                dispatch({ type: 'UPDATE_ANIMATION_STATUS', payload: { status: 'generating', message: 'Menyempurnakan prompt...' } });
                finalPrompt = await refineAnimationPrompt(animationClientRequest);
            }

            if (!finalPrompt) {
                throw new ApiError("Prompt final tidak dapat dibuat. Coba lagi.");
            }

            const onProgressUpdate = (progressMessage: string) => {
                dispatch({ type: 'UPDATE_ANIMATION_STATUS', payload: { status: 'generating', message: progressMessage } });
            };

            const videoUrl = await generateVideoWithGemini(preparedAnimatingImage, finalPrompt, onProgressUpdate);

            dispatch({ type: 'VIDEO_GENERATION_SUCCESS', payload: { videoUrl, message: { text: 'Video berhasil dibuat!', type: 'success' } } });
        } catch (error) {
            console.error("Error generating video:", error);
            const errorMessage = error instanceof Error ? error.message : "Terjadi kesalahan tidak dikenal saat membuat video.";
            dispatch({ type: 'VIDEO_GENERATION_FAILURE', payload: { text: errorMessage, type: 'error' } });
        }
    };

    const handleResetAnimation = () => {
        dispatch({ type: 'RESET_ANIMATION' });
    };

    const handleHideHistoryImage = (imageUrl: string) => {
        dispatch({ type: 'HIDE_HISTORY_IMAGE', payload: imageUrl });
    };

    return (
        <div className="text-gray-800 min-h-screen flex justify-center py-8">
            {message && <MessageBox message={message.text} type={message.type} />}
            <div className="card bg-white rounded-3xl shadow-lg p-8 max-w-4xl w-full flex flex-col gap-12">
                <div>
                    <ControlPanel
                        appMode={appMode}
                        onAppModeChange={(mode) => dispatch({ type: 'SET_APP_MODE', payload: mode })}
                        onMainImageChange={(val) => setState({ mainImage: val })}
                        onFaceFocusImageChange={(val) => setState({ faceFocusImage: val })}
                        onOutfitImage1Change={(val) => setState({ outfitImage1: val })}
                        onOutfitImage2Change={(val) => setState({ outfitImage2: val })}
                        selectedModels={selectedModels}
                        onSelectedModelChange={(val) => setState({ selectedModels: val })}
                        selectedBackgrounds={selectedBackgrounds}
                        onSelectedBackgroundsChange={(val) => setState({ selectedBackgrounds: val })}
                        customBackground={customBackground}
                        onCustomBackgroundChange={(val) => setState({ customBackground: val })}
                        additionalOptions={additionalOptions}
                        onAdditionalOptionsChange={(val) => setState({ additionalOptions: val })}
                        isChangingOutfit={isChangingOutfit}
                        onIsChangingOutfitChange={(val) => dispatch({ type: 'SET_IS_CHANGING_OUTFIT', payload: val })}
                        isOutfitStay={isOutfitStay}
                        onIsOutfitStayChange={(val) => dispatch({ type: 'SET_IS_OUTFIT_STAY', payload: val })}
                        onGenerate={handleGenerate}
                        onReset={handleReset}
                        isLoading={isLoading || adaptingImageIndex !== null}
                        mainImage={mainImage}
                        faceFocusImage={faceFocusImage}
                        outfitImage1={outfitImage1}
                        outfitImage2={outfitImage2}
                        onSelectedAnglesChange={(val) => setState({ selectedAngles: val })}
                        selectedAngles={selectedAngles}
                        onSelectedAspectRatioChange={(val) => setState({ selectedAspectRatio: val })}
                        selectedAspectRatio={selectedAspectRatio}
                        referenceImage1={referenceImage1}
                        onReferenceImage1Change={(val) => setState({ referenceImage1: val })}
                        reference1Modes={reference1Modes}
                        onReference1ModesChange={(val) => setState({ reference1Modes: val })}
                        reference1Detail={reference1Detail}
                        onReference1DetailChange={(val) => setState({ reference1Detail: val })}
                        referenceImage2={referenceImage2}
                        onReferenceImage2Change={(val) => setState({ referenceImage2: val })}
                        reference2Modes={reference2Modes}
                        onReference2ModesChange={(val) => setState({ reference2Modes: val })}
                        reference2Detail={reference2Detail}
                        onReference2DetailChange={(val) => setState({ reference2Detail: val })}
                        chestProfile={chestProfile}
                        onChestProfileChange={(val) => setState({ chestProfile: val })}
                        isAutoModeOn={isAutoModeOn}
                        onAutoModeToggle={handleAutoModeToggle}
                        numberOfImages={numberOfImages}
                        onNumberOfImagesChange={(val) => dispatch({ type: 'SET_NUMBER_OF_IMAGES', payload: val })}
                        onRefine={handleRefine}
                        refiningField={refiningField}
                        // Group Mode Props
                        isGroupMode={isGroupMode}
                        onSetGroupMode={(val) => dispatch({ type: 'SET_GROUP_MODE', payload: val })}
                        groupMembers={groupMembers}
                        onAddGroupMember={() => dispatch({ type: 'ADD_GROUP_MEMBER' })}
                        onRemoveGroupMember={(id) => dispatch({ type: 'REMOVE_GROUP_MEMBER', payload: { id } })}
                        onUpdateGroupMemberImage={({ id, image }) => dispatch({ type: 'UPDATE_GROUP_MEMBER_IMAGE', payload: { id, image } })}
                        onUpdateGroupMemberInstruction={({ id, instruction }) => dispatch({ type: 'UPDATE_GROUP_MEMBER_INSTRUCTION', payload: { id, instruction } })}
                        groupTheme={groupTheme}
                        onSetGroupTheme={(theme) => dispatch({ type: 'SET_GROUP_THEME', payload: theme })}
                        interactivePose={interactivePose}
                        onSetInteractivePose={(pose) => dispatch({ type: 'SET_INTERACTIVE_POSE', payload: pose })}
                        // Composition Locker Props
                        isCompositionLocked={isCompositionLocked}
                        onIsCompositionLockedChange={(val) => setState({ isCompositionLocked: val })}
                        mainImageAnchor={manualAnchor || compositionLockerData?.anchor || null}
                        onMainImageAnchorChange={handleManualAnchorChange}
                        isDetectingSubject={isDetectingSubject}
                    />
                </div>
                <div ref={resultRef}>
                    <ResultPanel 
                        isLoading={isLoading} 
                        generatedImages={generatedImages} 
                        onImageClick={(val) => setState({ previewImage: val })}
                        onStartEdit={handleStartEdit}
                        onDownload={handleDownload}
                        onAnimate={handleStartAnimation}
                        onLandscapeAdapt={handleLandscapeAdapt}
                        adaptingImageIndex={adaptingImageIndex}
                    />
                </div>
                 <HistoryPanel 
                    history={history}
                    onImageClick={(val) => setState({ previewImage: val })}
                    onDownload={handleDownload}
                    onHide={handleHideHistoryImage}
                />

                <div className="mt-8">
                    <button
                        onClick={() => dispatch({ type: 'TOGGLE_ANIMATION_PANEL' })}
                        className="w-full text-left text-lg font-semibold text-purple-900 bg-purple-200/80 rounded-md p-4 flex justify-between items-center transition-all hover:bg-purple-200"
                        aria-expanded={isAnimationPanelVisible}
                    >
                        <span>Phase 2: 🎬 Studio Animasi Ara</span>
                        <span className={`transform transition-transform duration-300 ${isAnimationPanelVisible ? 'rotate-180' : 'rotate-0'}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        </span>
                    </button>
                </div>

                {isAnimationPanelVisible && (
                    <div ref={animationRef} className="animate-fade-in">
                        <AnimationPanel
                            animatingImage={preparedAnimatingImage}
                            isPillarboxed={isAnimatingImagePillarboxed}
                            onImageUpload={handleStartAnimation}
                            prompt={animationClientRequest}
                            onPromptChange={(p) => dispatch({ type: 'SET_ANIMATION_PROMPT', payload: { clientRequest: p } })}
                            subjectAction={animationSubjectAction}
                            onSubjectActionChange={(p) => dispatch({ type: 'SET_ANIMATION_PROMPT', payload: { subjectAction: p } })}
                            cameraMove={animationCameraMove}
                            onCameraMoveChange={(p) => dispatch({ type: 'SET_ANIMATION_PROMPT', payload: { cameraMove: p } })}
                            mood={animationMood}
                            onMoodChange={(p) => dispatch({ type: 'SET_ANIMATION_PROMPT', payload: { mood: p } })}
                            onGenerate={handleGenerateVideo}
                            onReset={handleResetAnimation}
                            status={animationStatus}
                            loadingMessage={animationLoadingMessage}
                            videoUrl={generatedVideoUrl}
                            isAraSmartOn={isAraSmartAnimationOn}
                            onAraSmartToggle={() => dispatch({ type: 'TOGGLE_ARA_SMART_ANIMATION' })}
                            onGeneratePlan={handleGenerateAnimationPlan}
                            isPlanLoading={isAnimationPlanLoading}
                            araSmartPlan={araSmartAnimationPlan}
                        />
                    </div>
                )}
            </div>

            {isEditing && (
                <MagicEditModal 
                    imageUrl={editingImage}
                    onClose={handleCancelEdit}
                    onApply={handleApplyEdit}
                    isApplying={isApplyingEdit}
                />
            )}

             {previewImage && (
                <div 
                    className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-fade-in"
                    onClick={() => setState({ previewImage: null })}
                >
                    <div className="relative max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}> 
                        <img src={previewImage} alt="Enlarged preview" className="w-full h-full object-contain rounded-lg shadow-2xl" />
                        <button 
                            onClick={() => setState({ previewImage: null })}
                            className="absolute -top-2 -right-2 bg-white text-black rounded-full h-8 w-8 flex items-center justify-center text-lg font-bold shadow-lg hover:bg-gray-200 transition-colors"
                            aria-label="Close preview"
                        >
                            &times;
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;
