
import { GoogleGenAI, Modality, Part, Type } from "@google/genai";
import { MODELS, BACKGROUND_OPTIONS, ANGLES, PRODUCT_CONCEPTS } from '../constants';

export class ApiError extends Error {
    public readonly originalError?: any;

    constructor(message: string, originalError?: any) {
        super(message);
        this.name = 'ApiError';
        this.originalError = originalError;
        // This is for V8 environments (like Node.js, Chrome)
        // Fix: Cast Error to any to access V8-specific captureStackTrace
        if ((Error as any).captureStackTrace) {
            (Error as any).captureStackTrace(this, ApiError);
        }
    }
}

export interface GroupMember {
    imagePart: Part | null;
    instruction: string;
}

export interface CompositionLockerData {
    anchor: { x: number; y: number };
    scale: number;
    bbox: { x: number; y: number; w: number; h: number };
}

export interface GenerateImageParams {
    appMode: 'persona' | 'product';
    mainImagePart: Part;
    faceFocusImagePart: Part | null;
    selectedModels: string[];
    selectedBackgrounds: string[];
    customBackground: string;
    additionalOptions: string;
    outfitImagePart1: Part | null;
    outfitImagePart2: Part | null;
    selectedAngles: string[];
    selectedAspectRatio: string;
    referenceImage1Part: Part | null;
    reference1Modes: string[];
    reference1Detail: string;
    referenceImage2Part: Part | null;
    reference2Modes: string[];
    reference2Detail: string;
    chestProfile: string;
    isAutoModeOn: boolean;
    isOutfitStay: boolean;
    isChangingOutfit: boolean;
    autoPlan?: string;
    isVariation?: boolean;
    variationIndex?: number;
    // Group Mode Params
    isGroupMode: boolean;
    groupMembers: GroupMember[];
    groupTheme: string;
    interactivePose: string;
    // Composition Locker Params
    isCompositionLocked: boolean;
    compositionLockerData: { anchor: { x: number; y: number }; scale: number } | null;
}

export interface GeneratePlanParams {
    appMode: 'persona' | 'product';
    outfitImage1: string | null;
    selectedBackgrounds: string[];
    customBackground: string;
    additionalOptions: string;
    reference1Detail: string;
    reference2Detail: string;
}

export interface GenerateMultiplePlansParams extends GeneratePlanParams {
    numberOfPlans: number;
}

export interface GenerateAnimationPlanParams {
    subjectAction: string;
    cameraMove: string;
    mood: string;
    imagePart: Part;
}


export const dataUrlToPart = (dataUrl: string): Part => {
    const [header, data] = dataUrl.split(',');
    if (!header || !data) {
        throw new Error('Format data URL tidak valid.');
    }
    const mimeTypeMatch = header.match(/:(.*?);/);
    if (!mimeTypeMatch || !mimeTypeMatch[1]) {
        throw new Error('Mime type tidak dapat ditemukan dari data URL.');
    }
    const mimeType = mimeTypeMatch[1];
    
    return {
        inlineData: {
            data,
            mimeType,
        },
    };
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const detectSubject = async (imagePart: Part): Promise<CompositionLockerData | null> => {
    const prompt = `Analyze the provided image to identify the primary human subject. Your task is to return a JSON object with the subject's bounding box and a central anchor point.
1.  **Bounding Box ('bbox'):** Determine the tightest possible bounding box around the entire subject.
2.  **Anchor Point ('anchor'):** Identify the center of the subject's torso. This is the most stable point for composition. If the torso is not visible, use the center of the head. If no clear single subject is visible, use the centroid of the largest detected bounding box.
3.  **Scale ('scale'):** Represent the subject's scale as the height of their bounding box relative to the image height.
All coordinates and dimensions (for bbox, anchor, and scale) MUST be normalized to a range of [0, 1], where (0,0) is the top-left corner and (1,1) is the bottom-right corner of the image.

If no human subject can be clearly identified, return a JSON object with null for all properties.`;
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        bbox: {
                            type: Type.OBJECT,
                            properties: {
                                x: { type: Type.NUMBER },
                                y: { type: Type.NUMBER },
                                w: { type: Type.NUMBER },
                                h: { type: Type.NUMBER },
                            },
                            required: ['x', 'y', 'w', 'h'],
                        },
                        anchor: {
                            type: Type.OBJECT,
                            properties: {
                                x: { type: Type.NUMBER },
                                y: { type: Type.NUMBER }
                            },
                            required: ['x', 'y'],
                        },
                        scale: { type: Type.NUMBER },
                    },
                    required: ['bbox', 'anchor', 'scale'],
                },
            },
        });
        const jsonText = response.text.trim();
        if (!jsonText || jsonText.toLowerCase() === 'null') return null;

        const result = JSON.parse(jsonText);
        // Basic validation of the parsed result
        return (result && result.anchor && result.bbox && typeof result.scale === 'number')
            ? result
            : null;

    } catch (e) {
        console.error("Failed to detect subject with Gemini:", e);
        return null; // Fail silently to not disrupt UX
    }
};

export const refineUserPrompt = async (rawPrompt: string): Promise<string> => {
    const prompt = `You are an expert prompt engineer. A user has provided a raw instruction for an image generation AI. Your task is to refine this into a clear, detailed, and unambiguous prompt that an AI can easily execute. Preserve the user's core intent but enhance the description for better results.

User's raw instruction: "${rawPrompt}"

Return ONLY the refined prompt text. Do not add any introductory phrases like "Here is the refined prompt:".`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const refinedPrompt = response.text.trim();
        if (!refinedPrompt) {
            throw new ApiError("Gagal menyempurnakan prompt. AI memberikan respons kosong.");
        }
        return refinedPrompt;
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError("Gagal berkomunikasi dengan AI untuk penyempurnaan prompt.", error);
    }
};

const getNegativePrompt = (userPrompt: string): string => {
    let standardNegativePrompt = [
        'deformed', 'disfigured', 'ugly', 'bad anatomy', 'mutated hands', 
        'extra limbs', 'extra fingers', 'blurry', 'low quality', 'jpeg artifacts', 
        'cartoon', '3D', 'painting', 'drawing', 'text', 'watermark', 'signature', 
        'out of frame', 'cropped', 'poorly drawn face'
    ];

    const lowercasedUserPrompt = userPrompt.toLowerCase();

    // Smart cancellation logic
    if (lowercasedUserPrompt.includes('cartoon') || lowercasedUserPrompt.includes('painterly') || lowercasedUserPrompt.includes('sketch')) {
        standardNegativePrompt = standardNegativePrompt.filter(p => p !== 'cartoon' && p !== '3D' && p !== 'painting' && p !== 'drawing');
    }
    if (lowercasedUserPrompt.includes('blur')) {
        standardNegativePrompt = standardNegativePrompt.filter(p => p !== 'blurry');
    }
    if (lowercasedUserPrompt.includes('text') || lowercasedUserPrompt.includes('signature') || lowercasedUserPrompt.includes('watermark')) {
        standardNegativePrompt = standardNegativePrompt.filter(p => p !== 'text' && p !== 'watermark' && p !== 'signature');
    }
     if (lowercasedUserPrompt.includes('crop')) {
        standardNegativePrompt = standardNegativePrompt.filter(p => p !== 'cropped' && p !== 'out of frame');
    }


    return `\n\n**Negative Prompt (Things to AVOID):** ${standardNegativePrompt.join(', ')}.`;
}

const buildReferenceInstruction = (modes: string[], detail: string): string => {
    const instructions: string[] = [];
    if (modes.length === 0) return '';

    modes.forEach(mode => {
        switch (mode) {
            case 'object':
                if (detail.trim()) {
                    instructions.push(`Incorporate the following object/subject from this reference image into the final scene: '${detail}'.`);
                } else {
                    instructions.push(`Incorporate the primary object/subject from this reference image into the final scene.`);
                }
                break;
            case 'style':
                instructions.push('Apply the artistic style, color palette, and lighting from this reference image to the final scene.');
                break;
            case 'background':
                instructions.push('Use this reference image as the primary inspiration for the background location.');
                break;
            case 'pose':
                instructions.push("**POSE REPLICATION (CRITICAL COMMAND):** Your primary task is to precisely replicate the body pose, posture, and positioning of the person in this reference image onto the main subject from the source image. You MUST DISCARD the main subject's original pose entirely. The final pose MUST be an exact match to this reference.");
                break;
            case 'composition':
                instructions.push("Analyze the overall layout and framing of this reference image. The final generated image must replicate this composition, including subject placement within the frame.");
                break;
            case 'hairstyle':
                instructions.push("Use the person in this reference image as the exclusive reference for the main subject's hairstyle, including its cut, color, and texture.");
                break;
            case 'greenscreen':
                instructions.push("Intelligently extract the main subject from their original photo and place them into the background environment from this reference image. Ensure the lighting, shadows, and scale of the subject are seamlessly and realistically blended into the new background.");
                break;
            case 'custom':
                if (detail.trim()) {
                    instructions.push(detail); // User's custom instruction
                }
                break;
        }
    });

    return instructions.join(' ');
};

export const generateAutoPlan = async (params: GeneratePlanParams): Promise<string> => {
    const {
        appMode,
        selectedBackgrounds,
        customBackground,
        additionalOptions,
        reference1Detail,
        reference2Detail,
        outfitImage1,
    } = params;
    
    // Build the context for the AI director
    let context = "Here is the creative brief:\n";
    const isProductMode = appMode === 'product';
    
    let backgroundDetails = [...selectedBackgrounds];
    if (customBackground) {
        backgroundDetails = backgroundDetails.filter(b => b !== 'custom').concat(`a custom background described as: "${customBackground}"`);
    }

    if (backgroundDetails.length > 0) {
        context += `- Location options: ${backgroundDetails.join('; or ')}\n`;
    }

    if (isProductMode) {
        context += `- Subject: This is a product photoshoot. The main subject is an item, not a person.\n`;
    } else {
        if (outfitImage1) {
            context += `- Wardrobe: The subject will be wearing an outfit provided in a reference image.\n`;
        } else {
            context += `- Wardrobe: The subject's original clothing from the source photo MUST be preserved.\n`;
        }
    }

    if (reference1Detail) {
        context += `- Reference 1 notes: ${reference1Detail}\n`;
    }
    if (reference2Detail) {
        context += `- Reference 2 notes: ${reference2Detail}\n`;
    }
    if (additionalOptions) {
        context += `- Director's Notes from user: "${additionalOptions}"\n`;
    }

    if (context === "Here is the creative brief:\n") {
        context = "The user has not provided any specific context. Please create a generally appealing and dynamic photoshoot plan.";
    }

    const personaPrompt = `You are an expert AI Art Director, equipped with a "Variety Shot Recognition" system. Your task is to devise a unique and creative plan for a photorealistic photoshoot of a person. This system FORBIDS redundant or overly similar concepts. When asked to generate multiple plans, each plan MUST be conceptually distinct from the others, exploring a different creative direction in **pose, gesture, camera angle, and mood**. Your primary goal is to produce significant, high-impact variations.

Based on the provided brief, generate a concise, single-paragraph action plan. Describe a specific **pose**, **camera angle**, and overall **mood/atmosphere**. Be descriptive and inspiring.`;

    const productPrompt = `You are an expert AI Art Director, specializing in product photography. Your task is to devise a unique and creative concept for a photorealistic product shot. You must avoid generic or repetitive ideas. When asked for multiple plans, each must explore a different creative direction in **staging, lighting, camera angle, and mood**.

Based on the provided brief for the product, generate a concise, single-paragraph action plan. Describe the **product's placement/staging**, the **lighting style**, the **camera angle**, and the overall **mood/atmosphere**. Be descriptive and inspiring.`;


    const prompt = `${isProductMode ? productPrompt : personaPrompt}

${context}

Your plan MUST start with "Baik, ini rencananya:". Do not add any other introductory text.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        
        const planText = response.text.trim();
        if (!planText) {
            throw new ApiError("AI tidak dapat memberikan rencana. Coba lagi.");
        }
        return planText;
    } catch (error) {
        if (error instanceof ApiError) throw error;
        console.error("Error in generateAutoPlan:", error);
        throw new ApiError("Gagal berkomunikasi dengan AI untuk membuat rencana.", error);
    }
};

export const generateMultipleAutoPlans = async (params: GenerateMultiplePlansParams): Promise<string[]> => {
    const {
        appMode,
        selectedBackgrounds,
        customBackground,
        additionalOptions,
        reference1Detail,
        reference2Detail,
        outfitImage1,
        numberOfPlans,
    } = params;
    
    // Build the context for the AI director
    let context = "Here is the creative brief:\n";
    const isProductMode = appMode === 'product';
    
    let backgroundDetails = [...selectedBackgrounds];
    if (customBackground) {
        backgroundDetails = backgroundDetails.filter(b => b !== 'custom').concat(`a custom background described as: "${customBackground}"`);
    }

    if (backgroundDetails.length > 0) {
        context += `- Location options: ${backgroundDetails.join('; or ')}\n`;
    }

    if (isProductMode) {
        context += `- Subject: This is a product photoshoot. The main subject is an item, not a person.\n`;
    } else {
        if (outfitImage1) {
            context += `- Wardrobe: The subject will be wearing an outfit provided in a reference image.\n`;
        } else {
            context += `- Wardrobe: The subject's original clothing from the source photo MUST be preserved.\n`;
        }
    }

    if (reference1Detail) {
        context += `- Reference 1 notes: ${reference1Detail}\n`;
    }
    if (reference2Detail) {
        context += `- Reference 2 notes: ${reference2Detail}\n`;
    }
    if (additionalOptions) {
        context += `- Director's Notes from user: "${additionalOptions}"\n`;
    }

    if (context === "Here is the creative brief:\n") {
        context = "The user has not provided any specific context. Please create generally appealing and dynamic photoshoot plans.";
    }

    const personaDescription = `You are an expert AI Art Director. Based on the user's brief, devise a set of completely unique and creative plans for a photorealistic photoshoot. Each plan MUST be conceptually distinct, exploring different poses, gestures, camera angles, and moods. The plan text MUST start with "Baik, ini rencananya:".`;
    const productDescription = `You are an expert AI Art Director. Based on the user's brief, devise a set of completely unique and creative concepts for a product photoshoot. Each plan MUST be conceptually distinct, exploring different staging, lighting, camera angles, and moods. The plan text MUST start with "Baik, ini rencananya:".`;
    const mainDescription = isProductMode ? productDescription : personaDescription;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: context, // The user's brief
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    description: mainDescription,
                    properties: {
                        plans: {
                            type: Type.ARRAY,
                            description: `An array of exactly ${numberOfPlans} unique photoshoot plans.`,
                            items: {
                                type: Type.STRING,
                                description: "A single, concise, paragraph-long photoshoot plan. The plan MUST start with the phrase 'Baik, ini rencananya:'."
                            }
                        }
                    },
                    required: ["plans"]
                }
            }
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);

        if (!result || !Array.isArray(result.plans) || result.plans.length === 0) {
            throw new ApiError("AI tidak mengembalikan rencana dalam format yang diharapkan.");
        }

        // The model might not respect the exact number of plans requested, so we slice it.
        return result.plans.slice(0, numberOfPlans);

    } catch (error) {
        if (error instanceof ApiError) throw error;
        console.error("Error in generateMultipleAutoPlans:", error);
        throw new ApiError("Gagal berkomunikasi dengan AI untuk membuat beberapa rencana.", error);
    }
};

export const editImageWithGemini = async (
    base64ImageData: string, 
    prompt: string,
    maskDataUrl: string | null
): Promise<string | null> => {
    const model = 'gemini-2.5-flash-image-preview';
    const imagePart = dataUrlToPart(base64ImageData);
    
    let finalPrompt: string;
    const parts: Part[] = [imagePart];

    // The model expects the order: [image, mask, text_prompt] for inpainting,
    // or [image, text_prompt] for a general edit.
    if (maskDataUrl) {
        // SCENARIO 1: INPAINTING (Mask is provided)
        const maskPart = dataUrlToPart(maskDataUrl);
        parts.push(maskPart); // Order: Image, then Mask
        finalPrompt = `You are a world-class digital artist specializing in photorealistic inpainting. The user has provided an image, a mask, and an instruction. Your task is to follow the instruction to modify **ONLY the area of the image marked in white in the mask**. The result must be seamlessly blended into the original image, perfectly matching the lighting, shadows, texture, and overall photographic style.
User's instruction: "${prompt}"`;
    } else {
        // SCENARIO 2: GENERAL EDIT (No mask)
        finalPrompt = `You are an expert photo editor. Your task is to perform a photorealistic edit on the provided image based on the user's instruction. Preserve all parts of the image that are not related to the instruction. The result must be a high-quality, seamlessly edited photograph.
User's instruction: "${prompt}"`;
    }
    
    const textPart = { text: finalPrompt };
    parts.push(textPart); // Order: [Image, Mask (optional), Text]

    try {
        const response = await ai.models.generateContent({
            model,
            contents: {
                parts: parts,
            },
            config: {
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const candidate = response.candidates?.[0];

        if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
                if (part.inlineData?.data) {
                    return part.inlineData.data; // Success!
                }
            }
        }
        
        const finishReason = candidate?.finishReason;
        if (finishReason && finishReason !== 'STOP') {
            let reasonText = `alasan teknis (${finishReason})`;
             if (finishReason === 'SAFETY' || finishReason === 'PROHIBITED_CONTENT') {
                 reasonText = 'kebijakan keamanan';
             } else if (finishReason === 'RECITATION') {
                 reasonText = 'kebijakan sitasi';
             }
            throw new ApiError(`Edit gambar dihentikan karena ${reasonText}. Coba prompt yang berbeda.`);
        }

        const textResponse = response.text;
        if (textResponse && textResponse.trim()) {
            throw new ApiError(`Model merespons dengan teks, bukan gambar editan: "${textResponse.trim()}"`);
        }

        throw new ApiError('Gagal mengedit gambar. Respons dari API kosong atau tidak berisi gambar.');
    } catch (error) {
        if (error instanceof ApiError) {
            throw error; // Re-throw our custom errors
        }
        console.error("Error editing image with Gemini:", error);
        throw new ApiError("Terjadi kesalahan teknis saat mengedit gambar.", error);
    }
};

export const expandImageToLandscapeWithGemini = (dataUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = async () => {
            try {
                const { naturalWidth, naturalHeight } = img;
                const sourceAspectRatio = naturalWidth / naturalHeight;
                const TARGET_ASPECT_RATIO = 16 / 9;

                if (Math.abs(sourceAspectRatio - TARGET_ASPECT_RATIO) < 0.01) {
                    // Already landscape, no need to adapt
                    resolve(dataUrl);
                    return;
                }

                // --- Prepare Canvases ---
                const TARGET_WIDTH = 1344;
                const TARGET_HEIGHT = 756;

                // Base canvas for the combined image sent to the API
                const baseCanvas = document.createElement('canvas');
                baseCanvas.width = TARGET_WIDTH;
                baseCanvas.height = TARGET_HEIGHT;
                const baseCtx = baseCanvas.getContext('2d');
                if (!baseCtx) return reject(new Error("Tidak dapat membuat konteks kanvas dasar."));
                baseCtx.fillStyle = 'black';
                baseCtx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);

                // Mask canvas for defining the outpainting area
                const maskCanvas = document.createElement('canvas');
                maskCanvas.width = TARGET_WIDTH;
                maskCanvas.height = TARGET_HEIGHT;
                const maskCtx = maskCanvas.getContext('2d');
                if (!maskCtx) return reject(new Error("Tidak dapat membuat konteks kanvas topeng."));

                let drawWidth, drawHeight, drawX, drawY;

                if (sourceAspectRatio > TARGET_ASPECT_RATIO) { // Letterboxing for wide images
                    drawWidth = TARGET_WIDTH;
                    drawHeight = TARGET_WIDTH / sourceAspectRatio;
                    drawX = 0;
                    drawY = (TARGET_HEIGHT - drawHeight) / 2;
                } else { // Pillarboxing for tall images
                    drawHeight = TARGET_HEIGHT;
                    drawWidth = TARGET_HEIGHT * sourceAspectRatio;
                    drawY = 0;
                    drawX = (TARGET_WIDTH - drawWidth) / 2;
                }

                baseCtx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
                const baseDataUrl = baseCanvas.toDataURL('image/jpeg');
                
                // Create mask: white where we want AI to paint, black where original image is
                maskCtx.fillStyle = 'white';
                maskCtx.fillRect(0, 0, TARGET_WIDTH, TARGET_HEIGHT);
                maskCtx.fillStyle = 'black';
                maskCtx.fillRect(drawX, drawY, drawWidth, drawHeight);
                const maskDataUrl = maskCanvas.toDataURL('image/png');

                // --- Call API ---
                const prompt = "This is a high-fidelity outpainting task. Photorealistically expand the central image (defined by the black area in the mask) to fill the entire 16:9 frame. The new areas (defined by the white area in the mask) must seamlessly continue the existing scene, objects, lighting, textures, and artistic style. The final output must be a single, coherent, and flawless landscape image.";
                const model = 'gemini-2.5-flash-image-preview';
                
                const baseImagePart = dataUrlToPart(baseDataUrl);
                const maskPart = dataUrlToPart(maskDataUrl);

                const response = await ai.models.generateContent({
                    model,
                    contents: { parts: [baseImagePart, maskPart, { text: prompt }] },
                    config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
                });

                const candidate = response.candidates?.[0];
                if (candidate?.content?.parts) {
                    for (const part of candidate.content.parts) {
                        if (part.inlineData?.data) {
                            resolve(`data:image/png;base64,${part.inlineData.data}`);
                            return;
                        }
                    }
                }
                
                const finishReason = candidate?.finishReason;
                if (finishReason === 'SAFETY' || finishReason === 'PROHIBITED_CONTENT') {
                     throw new ApiError(`Proses adaptasi dihentikan karena kebijakan keamanan.`);
                }
                
                throw new ApiError('Gagal mengadaptasi gambar. Coba gambar yang berbeda.');

            } catch (error) {
                if (error instanceof ApiError) reject(error);
                else reject(new ApiError("Terjadi kesalahan teknis saat mengadaptasi gambar.", error));
            }
        };
        img.onerror = () => {
            reject(new Error("Gagal memuat gambar untuk adaptasi."));
        };
        img.src = dataUrl;
    });
};

export const adjustImageAspectRatio = (dataUrl: string, arString: string): Promise<{ adjustedDataUrl: string; isAdjusted: boolean; }> => {
    return new Promise((resolve, reject) => {
        const parts = arString.split(':');
        if (parts.length !== 2) return reject(new Error("Format rasio aspek tidak valid."));
        
        const w = parseInt(parts[0], 10);
        const h = parseInt(parts[1], 10);
        if (isNaN(w) || isNaN(h) || w <= 0 || h <= 0) {
            return reject(new Error("Nomor rasio aspek tidak valid."));
        }
        const TARGET_ASPECT_RATIO = w / h;
        
        const img = new Image();
        img.onload = () => {
            const imgRatio = img.naturalWidth / img.naturalHeight;
            
            if (Math.abs(imgRatio - TARGET_ASPECT_RATIO) < 0.01) {
                resolve({ adjustedDataUrl: dataUrl, isAdjusted: false });
                return;
            }

            const MAX_DIM = 1920;
            const TARGET_WIDTH = TARGET_ASPECT_RATIO >= 1 ? MAX_DIM : Math.round(MAX_DIM * TARGET_ASPECT_RATIO);
            const TARGET_HEIGHT = TARGET_ASPECT_RATIO < 1 ? MAX_DIM : Math.round(MAX_DIM / TARGET_ASPECT_RATIO);
            
            const canvas = document.createElement('canvas');
            canvas.width = TARGET_WIDTH;
            canvas.height = TARGET_HEIGHT;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject(new Error("Tidak dapat membuat konteks kanvas."));

            // 1. Draw blurred background
            ctx.filter = 'blur(24px) brightness(0.7)';
            
            const canvasRatio = TARGET_WIDTH / TARGET_HEIGHT;
            let bgWidth, bgHeight, bgX, bgY;
            if (imgRatio > canvasRatio) { // Image is wider than canvas -> scale by height
                bgHeight = TARGET_HEIGHT;
                bgWidth = bgHeight * imgRatio;
                bgX = (TARGET_WIDTH - bgWidth) / 2;
                bgY = 0;
            } else { // Image is taller or same ratio -> scale by width
                bgWidth = TARGET_WIDTH;
                bgHeight = bgWidth / imgRatio;
                bgX = 0;
                bgY = (TARGET_HEIGHT - bgHeight) / 2;
            }
            ctx.drawImage(img, bgX, bgY, bgWidth, bgHeight);
            
            ctx.filter = 'none'; // Reset filter

            // 2. Draw the original image centered on top
            let destWidth, destHeight, destX, destY;
            if (imgRatio > TARGET_ASPECT_RATIO) { // Image is wider than target -> fit width
                destWidth = TARGET_WIDTH;
                destHeight = destWidth / imgRatio;
                destX = 0;
                destY = (TARGET_HEIGHT - destHeight) / 2;
            } else { // Image is taller or same ratio -> fit height
                destHeight = TARGET_HEIGHT;
                destWidth = destHeight * imgRatio;
                destY = 0;
                destX = (TARGET_WIDTH - destWidth) / 2;
            }

            ctx.drawImage(img, destX, destY, destWidth, destHeight);
            
            const adjustedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
            resolve({ adjustedDataUrl, isAdjusted: true });
        };
        img.onerror = () => reject(new Error("Gagal memuat gambar untuk penyesuaian."));
        img.src = dataUrl;
    });
};

export const prepareImageForVideo = (dataUrl: string): Promise<{ preparedDataUrl: string; isPillarboxed: boolean; }> => {
    return adjustImageAspectRatio(dataUrl, '16:9').then(({ adjustedDataUrl, isAdjusted }) => ({
        preparedDataUrl: adjustedDataUrl,
        isPillarboxed: isAdjusted
    }));
};

export const refineAnimationPrompt = async (rawPrompt: string): Promise<string> => {
    const prompt = `You are a creative assistant. A user has provided a raw, potentially messy prompt for animating an image. Your task is to refine this into a clear, concise, and cinematic instruction for a video generation AI. Combine related ideas and create a fluid, single-paragraph description of the desired animation.

User's raw prompt: "${rawPrompt}"

Return ONLY the refined, single-paragraph prompt.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        const refinedPrompt = response.text.trim();
        if (!refinedPrompt) {
            throw new ApiError("Gagal menafsirkan prompt. Coba lagi dengan instruksi yang lebih jelas.");
        }
        return refinedPrompt;
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError("Gagal menyempurnakan prompt animasi.", error);
    }
};

export const generateAraAnimationPlan = async (params: GenerateAnimationPlanParams): Promise<string> => {
    const { subjectAction, cameraMove, mood, imagePart } = params;

    const prompt = `You are Ara, an expert AI Video Director. Your task is to create a cinematic animation plan based on a static image and a high-level client request provided in structured components.

Your task is to follow a structured process:
1.  **Analyze the Image:** First, carefully analyze the provided image. Identify the subject's expression, the setting, the overall mood (e.g., happy, somber, mysterious), and key visual elements.
2.  **Deconstruct User Request:** Review the user's instructions provided in three parts:
    -   **Subject's Action:** "${subjectAction || 'No specific action requested.'}"
    -   **Camera Movement:** "${cameraMove || 'No specific movement requested.'}"
    -   **Mood & Atmosphere:** "${mood || 'No specific mood requested.'}"
3.  **Synthesize & Create a Shot Plan:** Based on your image analysis and the user's request, formulate a coherent shot plan. Decide what subtle animations will best enhance the image. If the user's request is minimal, use your creative judgment to propose a fitting animation. For example, a happy portrait might get a gentle smile and a slow zoom, while a landscape might get moving clouds and a panning camera.
4.  **Translate to Cinematic Prompt:** Finally, translate your shot plan into a single, concise, and cinematic prompt that is perfect for a text-to-video AI model. The prompt must describe a cohesive scene, integrating subtle animations for the subject, dynamic camera movements (like slow zooms or pans), and atmospheric effects (like lens flare, dust particles, or gentle breezes) that bring the image to life.

Return ONLY the final, single-paragraph cinematic prompt. Do not add any introductory text like "Baik, ini rencananya:".`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [imagePart, { text: prompt }] },
        });
        const plan = response.text.trim();
        if (!plan) {
            throw new ApiError("Gagal membuat rencana animasi. Coba lagi dengan request yang berbeda.");
        }
        return plan;
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError("Gagal berkomunikasi dengan AI untuk membuat rencana animasi.", error);
    }
};

export const generateVideoWithGemini = async (
    base64ImageData: string,
    finalPrompt: string,
    onProgress: (message: string) => void
): Promise<string> => {
    try {
        onProgress("Mengirim permintaan ke server video AI...");
        const imagePart = dataUrlToPart(base64ImageData);

        // 1. Start video generation
        let operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: finalPrompt,
            image: {
                imageBytes: imagePart.inlineData.data,
                mimeType: imagePart.inlineData.mimeType,
            },
            config: {
                numberOfVideos: 1
            }
        });

        const loadingMessages = [
            "Studio video sedang menyiapkan properti dan pencahayaan...",
            "Merender setiap frame... Proses ini bisa memakan waktu beberapa menit, mohon bersabar.",
            "AI sedang menyusun adegan sinematik Anda...",
            "Hampir selesai, menambahkan sentuhan akhir!",
        ];
        let messageIndex = 0;

        // 2. Poll for result
        while (!operation.done) {
            onProgress(loadingMessages[messageIndex % loadingMessages.length]);
            messageIndex++;
            await new Promise(resolve => setTimeout(resolve, 10000));
            operation = await ai.operations.getVideosOperation({ operation });
        }

        if (operation.error) {
            throw new ApiError(`Gagal membuat video: ${operation.error.message || 'Unknown error'}`);
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (!downloadLink) {
            throw new ApiError("Tidak ada video yang dihasilkan. Coba prompt atau gambar yang berbeda.");
        }

        onProgress("Mengunduh video yang sudah jadi...");
        
        // 3. Fetch the video and create a blob URL
        const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
        if (!videoResponse.ok) {
            throw new ApiError(`Gagal mengunduh video dari server. Status: ${videoResponse.status}`);
        }
        const videoBlob = await videoResponse.blob();
        return URL.createObjectURL(videoBlob);

    } catch (error) {
        if (error instanceof ApiError) throw error;
        console.error("Error in generateVideoWithGemini:", error);
        throw new ApiError("Gagal berkomunikasi dengan AI untuk membuat video.", error);
    }
};

const faceFocusInstruction = `-   **Role:** HIGHEST PRIORITY BLUEPRINT FOR IDENTITY. This 'Face Focus' image is the **single source of truth** for the subject's identity. Your task is to perform a high-fidelity 'face swap' operation.
-   **Action:** Reconstruct the subject's entire head and face in the final image to **perfectly match** the person in this Face Focus image. This includes, but is not limited to:
    -   Exact facial structure (jawline, cheekbones, nose, etc.).
    -   Precise eye shape, color, and spacing.
    -   Exact lip shape and mouth.
    -   Skin tone and texture.
    -   Complete hairstyle, color, and texture.
-   **CRITICAL (DO NOT IGNORE):** You **MUST COMPLETELY DISREGARD AND IGNORE** the face, head, and hair of the person in the 'PRIMARY SUBJECT' source image. That image is ONLY for body pose and original clothing reference. The identity MUST come exclusively from this Face Focus image.`;

const outfitChangeInstruction = `
-   **Role:** WARDROBE ONLY. These images are **strictly and exclusively references** for the new outfit. Their only purpose is to provide the clothing.
-   **ZERO TOLERANCE POLICY for 'Bleeding' (ABSOLUTELY CRITICAL):** You are **absolutely forbidden** from copying, imitating, or being influenced by ANY element from the outfit reference photo OTHER THAN THE CLOTHING ITSELF. The final generated image **MUST NOT** resemble the reference photo's scene in any way. It **MUST** be a completely new and unique scene. Specifically, you **MUST IGNORE and DISCARD** the following from the outfit reference photo(s):
    -   The original **background**.
    -   The original **person/model**, including their face, hair, body shape, and skin tone.
    -   The original **pose** and any gestures.
    -   The original **photographic style**, including lighting, color grading, shadows, grain, and camera angle.
    -   Any **text, logos, watermarks, numbers, or props** that are not physically part of the clothing's design.
    -   **Failure to comply with this zero-tolerance policy will result in an unacceptable output.**
-   **Task: Transplant Outfit**
    1.  **Analyze Garment (Mandatory):** Perform a detailed analysis of the outfit. Faithfully replicate the garment, paying close attention to Fabric & Texture, Fit & Silhouette, Cut & Style, Color & Pattern, and all Details (buttons, zippers, etc.).
    2.  **Synthesize (if applicable):** If two images show the same outfit from different angles, synthesize a 3D understanding. If they show different items, combine them into a single, coherent outfit.
    3.  **Apply to Subject:** Transplant the complete, analyzed outfit onto the main subject.
-   **FINAL VERIFICATION CHECK (MANDATORY):** Before outputting, you MUST verify: "Does the person in my final image perfectly match the identity from the 'PRIMARY SUBJECT' and 'FACE FOCUS' assets? Is the scene and style completely different from this 'WARDROBE' reference?" If not, you have failed the ZERO TOLERANCE policy and must regenerate.
`;

const lightingInstruction = `
- **Lighting & Blending (CRITICAL):** The lighting on the subject (highlights, shadows, ambient light) MUST realistically match the lighting conditions of the new background. Ensure the subject is seamlessly blended into the environment. Cast natural shadows from the subject onto the ground or surrounding surfaces.`;

const qualityInstruction = `**- QUALITY STANDARD (CRITICAL):** The final image MUST be of professional photographic quality. It must be hyper-realistic, highly detailed, with sharp focus, and perfect lighting. There should be no digital artifacts, signs of AI generation, or inconsistencies. Ensure all elements are coherent and well-integrated.`;

const getChestInstruction = (chestProfile: string): string => {
    if (chestProfile === 'level1') {
        return "For the female subject, refine the upper body's proportions to create a fuller, more pronounced bust line. Emphasize a natural and aesthetically pleasing silhouette.";
    }
    if (chestProfile === 'level2a') {
        return "For the female subject, sculpt and enhance the bust area for a more prominent and well-defined appearance. Emphasize the natural curvature and create a subtle, realistic separation between the breasts, as would be visible with the worn outfit. Use soft highlights and shadows to add volume and depth. The final result must be anatomically correct and maintain a natural, aesthetically pleasing silhouette.";
    }
    if (chestProfile === 'level2b') {
        return "For the female subject, sculpt and enhance the bust contour for a more prominent and well-defined appearance. Emphasize the natural curvature and create a subtle, realistic central line visible with the outfit. Use soft highlights and shadows to add volume and depth, ensuring the result remains anatomically correct with a natural, aesthetically pleasing silhouette.";
    }
    return '';
};

const buildManualModePayload = (params: GenerateImageParams): { parts: Part[], textPrompt: string } => {
    const {
        appMode, mainImagePart, faceFocusImagePart, outfitImagePart1, outfitImagePart2, referenceImage1Part,
        referenceImage2Part, selectedModels, selectedBackgrounds, customBackground, additionalOptions,
        selectedAngles, reference1Modes, reference1Detail, reference2Modes, reference2Detail,
        chestProfile, isOutfitStay, isChangingOutfit,
        isGroupMode, groupMembers, groupTheme, interactivePose,
        isCompositionLocked, compositionLockerData,
        isVariation, variationIndex,
    } = params;

    const parts: Part[] = [];
    const isProductMode = appMode === 'product';

    let backgroundOptions = [...selectedBackgrounds];
    if (customBackground) {
        backgroundOptions = backgroundOptions.filter(b => b !== 'custom').concat(customBackground);
    }
    const backgroundPrompt = backgroundOptions.join(', or in a similar setting to ');

    if (isGroupMode) {
        // --- GROUP MODE PAYLOAD ---
        let missionStatement = `Your mission is to create a single, coherent, photorealistic **GROUP PHOTO** featuring multiple people based on the provided assets and instructions. The final composition must be seamless and believable.`;
    
        const introText = `You are a master photographer specializing in creating realistic group compositions.\n${missionStatement}\n\n--- ASSET MANIFEST ---\nThe user has provided the following assets. Their specific roles are defined below.`;
        parts.push({ text: introText });

        // --- Asset: Person 1 (Primary Subject) ---
        let person1Block = `\n**ASSET #1: PERSON 1 (Primary Subject)**\n- Role: This is the main subject. You MUST PRESERVE their likeness (face, hair, body build, etc.).\n- Clothing: ${isChangingOutfit ? "You will receive separate instructions to CHANGE the clothing." : isOutfitStay ? "You MUST PRESERVE the ORIGINAL CLOTHING." : "Use the clothing from this source image."}\n`;
        parts.push({ text: person1Block });
        parts.push(mainImagePart);

        // --- Asset: Face Focus (for Person 1) ---
        if (faceFocusImagePart) {
            let faceFocusBlock = `\n**ASSET #2: FACE FOCUS (For Person 1)**\n${faceFocusInstruction}\n`;
            parts.push({ text: faceFocusBlock });
            parts.push(faceFocusImagePart);
        }
        
        // --- Assets: Additional Group Members ---
        let assetCounter = faceFocusImagePart ? 3 : 2;
        groupMembers.forEach((member, index) => {
             if (member.imagePart) {
                const personNumber = index + 2;
                
                const expressionKeywords = ['smile', 'laugh', 'sad', 'frown', 'surprised', 'happy', 'serious', 'senyum', 'tertawa', 'sedih', 'cemberut', 'kaget', 'serius', 'tersenyum', 'marah'];
                const userInstruction = member.instruction.toLowerCase();
                const hasExpressionInstruction = expressionKeywords.some(keyword => userInstruction.includes(keyword));

                let personBlock = `\n**ASSET #${assetCounter}: PERSON ${personNumber}**
-   **Role:** This is an additional person to be included in the scene.
-   **IDENTITY LOCK (CRITICAL):** You **MUST** preserve the unique identity of this person with absolute fidelity from this reference image. This includes their **face, head shape, hairstyle & color, outfit, and body build**. DO NOT alter these attributes unless explicitly instructed to do so in the 'Group Composition Directive' below. Do not blend their features with anyone else.
`;
                if (!hasExpressionInstruction) {
                    personBlock += `-   **EXPRESSION LOCK (CRITICAL):** You **MUST** replicate the facial expression from this person's reference photo exactly. DO NOT change their expression.\n`;
                }
                
                personBlock += `-   **POSE/BACKGROUND (CRITICAL):** DO NOT COPY their original pose or background from this reference image. Place them in the new scene according to their specific instructions.\n`;

                parts.push({ text: personBlock });
                parts.push(member.imagePart);
                assetCounter++;
             }
        });

        // --- Asset: Wardrobe (for Person 1) ---
        if (isChangingOutfit && outfitImagePart1) {
            let wardrobeBlock = `\n**ASSET #${assetCounter}: WARDROBE (For Person 1)**\n${outfitChangeInstruction}\n`;
            parts.push({ text: wardrobeBlock });
            parts.push(outfitImagePart1);
            if (outfitImagePart2) {
                parts.push(outfitImagePart2);
            }
            assetCounter++;
        }

        parts.push({ text: `\n--- END OF MANIFEST ---` });

        let creativeDirections = `**- COHESION (CRITICAL):** All subjects must be rendered in the same artistic style and appear to be in the same environment. Pay meticulous attention to consistent lighting, shadows, scale, and perspective to ensure the final image is a believable and seamless composition.\n`;
        
        if (groupTheme) {
            creativeDirections += `**- GROUP THEME:** The overall theme for this photo is **'${groupTheme}'**. All elements, including the background, lighting, subject interactions, and mood, must align with this theme.\n`;
        }

        let contextInstructions = '';
        
        if (backgroundPrompt) {
            contextInstructions += `**- LOCATION:** Stage the new scene in one of these locations: ${backgroundPrompt}.\n`;
            contextInstructions += `${lightingInstruction}\n`;
        }

        let compositionDirectives = '';
        if (interactivePose) {
            compositionDirectives += `- **Overall Interaction:** The group should be posed **'${interactivePose}'**. Arrange the subjects according to this directive. Use the individual instructions below as specific refinements for each person's role within that interaction.\n`;
        }

        if (selectedModels.length > 0) {
            compositionDirectives += `- **Person 1:** ${selectedModels.join(', ')}.\n`;
        }
        
        groupMembers.forEach((member, index) => {
            if (member.imagePart && member.instruction.trim()) {
                compositionDirectives += `- **Person ${index + 2}:** ${member.instruction.trim()}.\n`;
            }
        });

        if (compositionDirectives) {
            creativeDirections += `**- GROUP COMPOSITION DIRECTIVE (MUST FOLLOW):**\n${compositionDirectives}`;
        }

        if (selectedAngles.length > 0) {
            const angleDescriptions = selectedAngles.map(angleValue => ANGLES.find(a => a.value === angleValue)?.label || angleValue);
            creativeDirections += `**- CAMERA & FRAMING:** Capture the scene primarily from a ${angleDescriptions[0]} shot, with influence from ${angleDescriptions.slice(1).join(', ')}.\n`;
        }
        
        const chestInstruction = getChestInstruction(chestProfile);
        const combinedAdditionalOptions = `${additionalOptions} ${chestInstruction}`.trim();

        if (combinedAdditionalOptions) {
            creativeDirections += `**- ADDITIONAL DIRECTIONS:** ${combinedAdditionalOptions}.\n`;
        }

        const textPrompt = `\n--- CREATIVE DIRECTIONS ---
${qualityInstruction}
${creativeDirections}
${contextInstructions}
`;
        return { parts, textPrompt };

    } else {
        // --- SINGLE PERSON / PRODUCT MODE PAYLOAD ---
        let missionStatement: string;
        let contextInstructions: string = '';
        const mainSubjectType = isProductMode ? 'product/item' : 'primary subject';
        const finalPoseInstructions = selectedModels;

        if (isCompositionLocked) {
             missionStatement = `Your mission is to **re-render the entire scene from scratch**, creating a new photorealistic image. The main subject's position and scale should be used as a **strong compositional reference** from the source image.`;
            
             contextInstructions = `**- COMPOSITIONAL GUIDE (CRITICAL COMMAND):** You must use the subject's position and scale from the source image as a strong guide. This is a guideline, not a pixel-perfect lock. Aim to place the subject's core (torso) **around** the anchor point and match their relative scale **approximately** (e.g., 75-100% of the original scale).\n`;
             if (compositionLockerData?.anchor && compositionLockerData.scale) {
                const { anchor, scale } = compositionLockerData;
                contextInstructions += `For guidance, the subject's torso should be centered near **${(anchor.x * 100).toFixed(0)}% from the left and ${(anchor.y * 100).toFixed(0)}% from the top**. Their height should occupy roughly **${(scale * 100).toFixed(0)}% of the image height**.\n`;
            }
            
            if (finalPoseInstructions.length > 0) {
                 // **CONFLICT RESOLUTION**: If user provides a pose, it's the priority.
                contextInstructions += `- **POSE PRIORITY:** The user has requested a specific pose. Your **primary objective is to execute this pose correctly**. The compositional guide (anchor and scale) is your **secondary objective**, telling you *where* to place the subject while they are performing the requested pose. The POSE is the more important command.\n`;
            } else {
                // No manual pose, AI has freedom within the guide.
                contextInstructions += `- **POSE FREEDOM:** You **MUST NOT** copy the pose from the source image. You have creative freedom to generate a new, fitting pose that respects the compositional guide.\n`;
            }

            if (backgroundPrompt) {
                 contextInstructions += `**- BACKGROUND & LIGHTING INTEGRATION:** Generate a new background based on this prompt: "${backgroundPrompt}". The lighting on the subject must originate naturally from the new background's light sources.\n`;
            } else {
                contextInstructions += `**- BACKGROUND PRESERVATION:** You **MUST preserve the original background and lighting exactly** as they appear in the source image.\n`;
            }

        } else if (backgroundPrompt) {
            missionStatement = `Your mission is to create a **brand new photorealistic image**. Use the provided assets according to their roles. You **MUST create a new staging/pose, new background, and new lighting** based on the following creative directions.`;
            contextInstructions += `**- LOCATION:** Stage the new scene in one of these locations: ${backgroundPrompt}.\n`;
            contextInstructions += `${lightingInstruction}\n`;
        } else {
            missionStatement = `Your mission is to **modify the provided photograph of the ${mainSubjectType}**. You **MUST PRESERVE the original background and lighting exactly**. Your only task is to change the subject's staging/pose and apply other modifications as directed below.`;
        }

        const introText = `You are a master photographer with an eye for hyper-realistic detail.
${missionStatement}

--- ASSET MANIFEST ---
The user has provided the following assets. Their specific roles are defined below.
`;
        parts.push({ text: introText });

        let primarySubjectClothingInstruction = '';
        if (isChangingOutfit) {
            primarySubjectClothingInstruction = `-   **Clothing:** You will receive separate instructions to CHANGE the clothing. DO NOT use the clothing from this source image.\n`;
        } else if (isOutfitStay) {
            primarySubjectClothingInstruction = `-   **Clothing (CRITICAL):** You **MUST PRESERVE and accurately replicate the ORIGINAL CLOTHING** from this image. Do not alter it.\n`;
        }

        const personaInstructions = `-   **Role:** You MUST PRESERVE the likeness and identity of the person in this image. The face, however, should be reconstructed based on the 'FACE FOCUS' image if provided.\n-   **CRITICAL:** DO NOT COPY the original pose, background, or lighting (unless no new background is specified, or composition guide is on).\n${primarySubjectClothingInstruction}`;
        const productInstructions = `-   **Role:** This image contains the primary subject (a product/item). You MUST PRESERVE the product's appearance, branding, and details with absolute fidelity. \n-   **CRITICAL:** DO NOT COPY the original staging, background, or lighting (unless no new background is specified).`;

        const assetManifest = [
            {
                condition: true,
                title: `PRIMARY SUBJECT (Source ${isProductMode ? 'Product' : 'Image'})`,
                instruction: isProductMode ? productInstructions : personaInstructions,
                imageParts: [mainImagePart]
            },
            {
                condition: !isProductMode && !!faceFocusImagePart,
                title: 'FACE FOCUS (Highest Priority Reference)',
                instruction: faceFocusInstruction,
                imageParts: faceFocusImagePart ? [faceFocusImagePart] : []
            },
            {
                condition: !isProductMode && isChangingOutfit && !!outfitImagePart1,
                title: 'WARDROBE (Outfit Reference)',
                instruction: outfitChangeInstruction,
                imageParts: [outfitImagePart1, outfitImagePart2].filter((p): p is Part => p !== null)
            },
            {
                condition: !!(referenceImage1Part && reference1Modes.length > 0),
                title: 'CREATIVE ASSET 1 (Reference Image)',
                instruction: `-   **Role:** ${buildReferenceInstruction(reference1Modes, reference1Detail)}`,
                imageParts: referenceImage1Part ? [referenceImage1Part] : []
            },
            {
                condition: !!(referenceImage2Part && reference2Modes.length > 0),
                title: 'CREATIVE ASSET 2 (Reference Image)',
                instruction: `-   **Role:** ${buildReferenceInstruction(reference2Modes, reference2Detail)}`,
                imageParts: referenceImage2Part ? [referenceImage2Part] : []
            }
        ];

        let assetCounter = 1;
        assetManifest.forEach(asset => {
            if (asset.condition && asset.imageParts.length > 0) {
                const assetBlockText = `\n**ASSET #${assetCounter}: ${asset.title}**\n${asset.instruction}\n`;
                parts.push({ text: assetBlockText });
                parts.push(...asset.imageParts);
                assetCounter++;
            }
        });

        parts.push({ text: `--- END OF MANIFEST ---` });
        
        let creativeDirections = '';
        
        if (isVariation) {
            creativeDirections += `**- VARIATION DIRECTIVE:** This is variation #${variationIndex}. While adhering to all other instructions, introduce a subtle but noticeable creative difference from other potential variations (e.g., a slight change in camera angle, subject's expression, or lighting detail).\n`;
        }
        
        if (finalPoseInstructions.length > 0) {
            const directiveTitle = isProductMode ? 'CONCEPT & STAGING DIRECTIVE' : 'POSE DIRECTIVE';
            const directiveIntro = isProductMode 
                ? 'Stage the product with a new concept that precisely combines the following elements:'
                : 'Direct the subject to adopt a new pose that precisely combines the following elements:';

            const poseInstructionsText = finalPoseInstructions.map(pose => `- ${pose}`).join('\n');
            creativeDirections += `**- ${directiveTitle} (MUST FOLLOW):**
${directiveIntro}
${poseInstructionsText}\n`;
        }

        if (selectedAngles.length > 0) {
            const angleDescriptions = selectedAngles.map(angleValue => {
                const angleObject = ANGLES.find(a => a.value === angleValue);
                return angleObject ? `'${angleObject.label}'` : `'${angleValue}'`;
            });
            
            let angleInstruction = `**- CAMERA & FRAMING (CRITICAL COMMAND):** The camera work is paramount. You **MUST** adhere to the following camera angle directives with absolute precision.\n`;

            if (angleDescriptions.length === 1) {
                angleInstruction += `The entire scene **MUST** be captured from a single, specific perspective: a ${angleDescriptions[0]} shot.\n`;
            } else {
                angleInstruction += `This is a complex shot. You **MUST** blend the following camera angles. The first angle listed is the primary, most dominant perspective, and the subsequent angles are secondary influences that must also be evident in the final composition: ${angleDescriptions.join(', with influence from ')}.\n`;
            }
            creativeDirections += angleInstruction;
        }
        
        const chestInstruction = isProductMode ? '' : getChestInstruction(chestProfile);
        const combinedAdditionalOptions = additionalOptions || chestInstruction
            ? `${additionalOptions}${additionalOptions && chestInstruction ? '. ' : ''}${chestInstruction}`
            : '';

        if (combinedAdditionalOptions) {
            creativeDirections += `**- ADDITIONAL DIRECTIONS:** ${combinedAdditionalOptions}.\n`;
        }


        const textPrompt = `\n--- CREATIVE DIRECTIONS ---
${qualityInstruction}
${creativeDirections}
${contextInstructions}
`;
        return { parts, textPrompt };
    }
}

const buildAutoModePayload = (params: GenerateImageParams): { parts: Part[], textPrompt: string } => {
     const {
        appMode, mainImagePart, faceFocusImagePart, outfitImagePart1, outfitImagePart2, referenceImage1Part,
        reference1Modes, reference1Detail, referenceImage2Part, reference2Modes, reference2Detail,
        isOutfitStay, isChangingOutfit, autoPlan, selectedBackgrounds, customBackground,
        additionalOptions, chestProfile, isCompositionLocked, compositionLockerData
    } = params;

    const parts: Part[] = [];
    const isProductMode = appMode === 'product';
    
    let primarySubjectClothingInstruction = '';
    if (isChangingOutfit) {
        primarySubjectClothingInstruction = `-   **Clothing:** You will receive separate instructions to CHANGE the clothing. DO NOT use the clothing from this source image.\n`;
    } else if (isOutfitStay) {
        primarySubjectClothingInstruction = `-   **Clothing (CRITICAL):** You **MUST PRESERVE and accurately replicate the ORIGINAL CLOTHING** from this image. Do not alter it.\n`;
    }

    const personaInstructions = `-   **Role:** You MUST PRESERVE the likeness and identity of the person in this image. The face, however, should be reconstructed based on the 'FACE FOCUS' image if provided.\n-   **CRITICAL:** DO NOT COPY the original pose, background, or lighting.\n${primarySubjectClothingInstruction}`;
    const productInstructions = `-   **Role:** This image contains the primary subject (a product/item). You MUST PRESERVE the product's appearance, branding, and details with absolute fidelity. \n-   **CRITICAL:** DO NOT COPY the original staging, background, or lighting.`;

    const assetManifest = [
        {
            condition: true,
            title: `PRIMARY SUBJECT (Source ${isProductMode ? 'Product' : 'Image'})`,
            instruction: isProductMode ? productInstructions : personaInstructions,
            imageParts: [mainImagePart]
        },
        {
            condition: !isProductMode && !!faceFocusImagePart,
            title: 'FACE FOCUS (Highest Priority Reference)',
            instruction: faceFocusInstruction,
            imageParts: faceFocusImagePart ? [faceFocusImagePart] : []
        },
        {
            condition: !isProductMode && isChangingOutfit && !!outfitImagePart1,
            title: 'WARDROBE (Outfit Reference)',
            instruction: outfitChangeInstruction,
            imageParts: [outfitImagePart1, outfitImagePart2].filter((p): p is Part => p !== null)
        },
        {
            condition: !!(referenceImage1Part && reference1Modes.length > 0),
            title: 'CREATIVE ASSET 1 (Reference Image)',
            instruction: `-   **Role:** ${buildReferenceInstruction(reference1Modes, reference1Detail)}`,
            imageParts: referenceImage1Part ? [referenceImage1Part] : []
        },
        {
            condition: !!(referenceImage2Part && reference2Modes.length > 0),
            title: 'CREATIVE ASSET 2 (Reference Image)',
            instruction: `-   **Role:** ${buildReferenceInstruction(reference2Modes, reference2Detail)}`,
            imageParts: referenceImage2Part ? [referenceImage2Part] : []
        }
    ];

    let manifestText = `You are a master cinematographer and director known for producing ultra-realistic, high-quality visuals. Your mission is to create a new, photorealistic photograph based on a clear asset manifest and a creative brief.

--- ASSET MANIFEST ---
You are provided with the following assets. Each has a specific role.
`;
    parts.push({ text: manifestText });

    let assetCounter = 1;
    assetManifest.forEach(asset => {
        if (asset.condition && asset.imageParts.length > 0) {
            const assetBlockText = `\n**${assetCounter}. ${asset.title}:**\n${asset.instruction}\n`;
            parts.push({ text: assetBlockText });
            parts.push(...asset.imageParts);
            assetCounter++;
        }
    });

    parts.push({ text: `--- END OF MANIFEST ---` });

    let textPrompt = "\n--- CREATIVE BRIEF ---\n";
    textPrompt += `${qualityInstruction}\n\n`;
    textPrompt += `You will now execute a pre-approved plan from the AI Art Director.\n\n`;
    textPrompt += `**Action Plan:** ${autoPlan || 'Create a dynamic, interesting, and unique photorealistic image based on the provided assets.'}\n`;

    let backgroundOptions = [...selectedBackgrounds];
    if (customBackground) {
        backgroundOptions = backgroundOptions.filter(b => b !== 'custom').concat(customBackground);
    }
    const backgroundPrompt = backgroundOptions.join(', or in a similar setting to ');

    if (backgroundPrompt) {
        textPrompt += `- **Location:** Stage the scene here: ${backgroundPrompt}.\n`;
        textPrompt += `${lightingInstruction}\n`;
    }

    const chestInstruction = isProductMode ? '' : getChestInstruction(chestProfile);
    const combinedAdditionalOptions = additionalOptions || chestInstruction
        ? `${additionalOptions}${additionalOptions && chestInstruction ? '. ' : ''}${chestInstruction}`
        : ''

    if (combinedAdditionalOptions) {
        textPrompt += `- **Additional Director's Notes:** ${combinedAdditionalOptions}. These notes are crucial and must refine the creative direction.\n`;
    }
    
    if (isCompositionLocked && compositionLockerData?.anchor && compositionLockerData.scale) {
        const { anchor, scale } = compositionLockerData;
        textPrompt += `\n**- COMPOSITIONAL GUIDE (STRONG COMMAND):** You must use the subject's position from the source image as a strong guide. Place their torso **around** ${(anchor.x * 100).toFixed(0)}% from the left and ${(anchor.y * 100).toFixed(0)}% from the top. Their body height must occupy **approximately** ${(scale * 100).toFixed(0)}% of the total image height. Execute the AI's plan **WITHIN** these compositional guidelines.\n`;
    }

    return { parts, textPrompt };
}


export const generateImageWithGemini = async (params: GenerateImageParams): Promise<string | null> => {
    const model = 'gemini-2.5-flash-image-preview';

    const { parts: baseParts, textPrompt: initialTextPrompt } = params.isAutoModeOn
        ? buildAutoModePayload(params)
        : buildManualModePayload(params);
    
    let textPrompt = initialTextPrompt;

    if (params.selectedAspectRatio) {
        textPrompt += `- **ASPECT RATIO:** The final image aspect ratio MUST be **${params.selectedAspectRatio}**.\n`;
    }

    const userTextForNegativePrompt =
        params.additionalOptions +
        params.selectedBackgrounds.join(' ') +
        params.customBackground +
        params.selectedModels.join(' ') +
        params.selectedAngles.join(' ') +
        params.reference1Detail +
        params.reference2Detail +
        (params.autoPlan || '');
    
    textPrompt += getNegativePrompt(userTextForNegativePrompt);
    const finalParts = [...baseParts, { text: textPrompt }];
    
    const MAX_RETRIES = 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            const response = await ai.models.generateContent({
                model: model,
                contents: { parts: finalParts },
                config: {
                    responseModalities: [Modality.IMAGE, Modality.TEXT],
                },
            });

            const candidate = response.candidates?.[0];

            if (candidate?.content?.parts) {
                for (const part of candidate.content.parts) {
                    if (part.inlineData?.data) {
                        return part.inlineData.data; // Success!
                    }
                }
            }

            const finishReason = candidate?.finishReason;
            if (finishReason && finishReason !== 'STOP') {
                let reasonText = `alasan teknis (${finishReason})`;
                switch (finishReason) {
                    case 'SAFETY':
                    case 'PROHIBITED_CONTENT':
                        reasonText = 'kebijakan keamanan';
                        break;
                    case 'RECITATION':
                        reasonText = 'kebijakan sitasi';
                        break;
                }
                // This is a definitive failure, no point in retrying.
                throw new ApiError(`Generasi gambar dihentikan karena ${reasonText}. Coba sederhanakan prompt Anda atau ubah gambar input.`);
            }
            
            const textResponse = response.text;
            if (textResponse && textResponse.trim()) {
                lastError = new ApiError(`Model merespons dengan teks, bukan gambar: "${textResponse.trim()}"`);
            } else {
                lastError = new ApiError('Respons dari API kosong atau tidak berisi gambar.');
            }
            
            console.warn(`Attempt ${attempt}/${MAX_RETRIES}: ${lastError.message}. Retrying...`);

        } catch (error) {
            if (error instanceof ApiError) {
                // Re-throw definitive errors from our logic (like SAFETY)
                throw error;
            }
            lastError = new ApiError('Terjadi kesalahan teknis saat menghubungi API.', error);
            console.warn(`Attempt ${attempt}/${MAX_RETRIES} failed with network/API error: ${lastError.message}. Retrying...`);
        }

        if (attempt < MAX_RETRIES) {
            await new Promise(resolve => setTimeout(resolve, 500 * attempt));
        }
    }

    if (lastError) {
        throw lastError;
    }
    
    throw new ApiError('Gagal meng-generate gambar setelah beberapa kali percobaan.');
};
