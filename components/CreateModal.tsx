import React, { useState } from 'react';
import { generateImage } from '../services/geminiService';

interface CreateModalProps {
    onClose: () => void;
}

export const CreateModal: React.FC<CreateModalProps> = ({ onClose }) => {
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;
        
        setIsGenerating(true);
        setError(null);
        setGeneratedImage(null);
        
        try {
            const base64Image = await generateImage(prompt);
            setGeneratedImage(base64Image);
        } catch (e) {
            setError("Failed to generate image. Please try again or refine your prompt.");
            console.error(e);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative w-full max-w-2xl bg-white dark:bg-background-dark rounded-xl shadow-2xl border border-gray-200 dark:border-border-dark overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-gray-200 dark:border-border-dark flex justify-between items-center">
                    <div className="flex items-center gap-2 text-primary">
                        <span className="material-symbols-outlined">auto_awesome</span>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create with AI</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-900 dark:text-text-secondary dark:hover:text-white">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
                
                <div className="p-6 overflow-y-auto flex-1">
                    {!generatedImage ? (
                        <div className="flex flex-col gap-4">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">Describe what you want to see</label>
                            <textarea
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                className="w-full h-32 rounded-lg border border-gray-300 dark:border-border-dark bg-slate-50 dark:bg-[#141118] px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none resize-none"
                                placeholder="A futuristic city with flying cars in a cyberpunk style..."
                            />
                            {error && (
                                <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-300 rounded text-sm">
                                    {error}
                                </div>
                            )}
                            <button
                                onClick={handleGenerate}
                                disabled={isGenerating || !prompt.trim()}
                                className="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary/90 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isGenerating ? (
                                    <>
                                        <span className="material-symbols-outlined animate-spin">refresh</span>
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <span className="material-symbols-outlined">brush</span>
                                        Generate Image
                                    </>
                                )}
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-4">
                            <img src={generatedImage} alt="Generated Art" className="w-full rounded-lg shadow-lg" />
                            <div className="flex gap-4 w-full">
                                <button onClick={() => setGeneratedImage(null)} className="flex-1 py-2 border border-gray-300 dark:border-border-dark rounded-lg text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-surface-dark">
                                    Discard
                                </button>
                                <button className="flex-1 py-2 bg-primary text-white rounded-lg hover:bg-primary/90">
                                    Save to Gallery
                                </button>
                            </div>
                        </div>
                    )}
                </div>
                 {!generatedImage && (
                    <div className="p-4 bg-slate-50 dark:bg-surface-dark border-t border-gray-200 dark:border-border-dark text-xs text-slate-500 dark:text-text-secondary text-center">
                        Powered by Google Gemini 2.5 Flash Image
                    </div>
                 )}
            </div>
        </div>
    );
};