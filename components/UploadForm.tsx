import React, { useState, useRef, useEffect } from 'react';
import { analyzeImage, fileToGenerativePart } from '../services/geminiService';

interface UploadFormProps {
  onCancel: () => void;
  onSave: () => void;
}

export const UploadForm: React.FC<UploadFormProps> = ({ onCancel, onSave }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [tagInput, setTagInput] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetAnalysisState = () => {
    setAnalysisComplete(false);
    setAnalysisProgress(0);
    setTitle('');
    setTags([]);
    setDescription('');
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      resetAnalysisState();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      resetAnalysisState();
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisComplete(false);

    // Simulate progress for the "upload" and processing phases
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) return prev;
        // Slow down as it gets higher
        const increment = prev < 50 ? 5 : 2;
        return prev + increment;
      });
    }, 200);

    try {
      const base64 = await fileToGenerativePart(selectedFile);
      const result = await analyzeImage(base64, selectedFile.type);
      
      clearInterval(progressInterval);
      setAnalysisProgress(100);
      
      // Delay to show 100% completion before showing result
      setTimeout(() => {
          setIsAnalyzing(false);
          setAnalysisComplete(true);
          setTitle(result.title);
          setTags(result.tags);
          setDescription(result.description);
      }, 600);

    } catch (error) {
      clearInterval(progressInterval);
      console.error("Analysis failed", error);
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      alert("Failed to analyze image. Please try again.");
    }
  };

  const addTag = () => {
    if (tagInput.trim()) {
        setTags([...tags, tagInput.trim()]);
        setTagInput('');
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  }

  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col gap-8 px-4 md:px-8 lg:px-12 py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl md:text-4xl font-black leading-tight tracking-tight text-slate-900 dark:text-white">Upload Media</h1>
        <p className="text-slate-500 dark:text-text-secondary text-base font-normal">Add to your personal AI collection and organize your assets.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start h-full">
        {/* Left: Drag Drop Area */}
        <div className="lg:col-span-7 flex flex-col h-full min-h-[500px]">
          <div 
            className="flex-1 flex flex-col items-center justify-center gap-6 rounded-xl border-2 border-dashed border-gray-300 dark:border-border-dark bg-slate-50 dark:bg-surface-dark/50 hover:bg-slate-100 dark:hover:bg-surface-dark hover:border-primary/50 transition-all cursor-pointer group relative overflow-hidden px-6 py-12"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
             {previewUrl ? (
                 <div className="relative w-full h-full flex items-center justify-center">
                     <img src={previewUrl} alt="Preview" className="max-w-full max-h-[400px] object-contain rounded-lg shadow-lg z-10" />
                     
                     {/* Progress Overlay */}
                     {isAnalyzing && (
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-20 flex flex-col items-center justify-center rounded-lg animate-in fade-in duration-300">
                            <div className="w-64 flex flex-col gap-3">
                                <div className="flex justify-between text-xs font-bold text-white uppercase tracking-wider">
                                    <span>Processing</span>
                                    <span>{analysisProgress}%</span>
                                </div>
                                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-gradient-to-r from-primary to-purple-400 transition-all duration-300 ease-out shadow-[0_0_10px_rgba(127,19,236,0.5)]"
                                        style={{ width: `${analysisProgress}%` }}
                                    ></div>
                                </div>
                                <p className="text-xs text-white/70 text-center mt-1 animate-pulse">
                                    Gemini is analyzing composition...
                                </p>
                            </div>
                        </div>
                     )}

                     {/* Success Badge */}
                     {analysisComplete && !isAnalyzing && (
                        <div className="absolute top-4 right-4 z-20 bg-green-500/90 backdrop-blur-md text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in zoom-in slide-in-from-bottom-2 border border-green-400/50">
                            <span className="material-symbols-outlined text-[20px] font-bold fill-1">check_circle</span>
                            <span className="text-sm font-bold">Analysis Complete</span>
                        </div>
                     )}
                 </div>
             ) : (
                <>
                    <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="relative flex flex-col items-center gap-4 z-10">
                        <div className="size-20 rounded-full bg-slate-200 dark:bg-surface-dark-lighter flex items-center justify-center text-slate-400 dark:text-text-secondary group-hover:text-primary group-hover:scale-110 transition-all duration-300 shadow-lg shadow-black/5">
                            <span className="material-symbols-outlined text-4xl">cloud_upload</span>
                        </div>
                        <div className="flex flex-col items-center gap-1 text-center">
                            <p className="text-lg font-bold text-slate-900 dark:text-white">Click or Drag to Upload</p>
                            <p className="text-sm text-slate-500 dark:text-text-secondary">Supports JPG, PNG, MP4. Max size 50MB.</p>
                        </div>
                        <div className="h-px w-16 bg-gray-300 dark:bg-border-dark my-2"></div>
                        <div className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all transform active:scale-95">
                            <span className="material-symbols-outlined text-[20px]">folder_open</span>
                            <span>Browse Files</span>
                        </div>
                    </div>
                </>
             )}
            <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*,video/*" 
                onChange={handleFileSelect}
            />
          </div>
          
          {selectedFile && !isAnalyzing && !analysisComplete && (
               <button 
                onClick={(e) => { e.stopPropagation(); handleAnalyze(); }}
                className="mt-4 w-full py-3 bg-gradient-to-r from-primary to-purple-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">auto_awesome</span>
                Analyze with Gemini
              </button>
          )}

           {analysisComplete && (
              <button 
                onClick={(e) => { e.stopPropagation(); handleAnalyze(); }}
                className="mt-4 w-full py-3 bg-slate-200 dark:bg-surface-dark text-slate-600 dark:text-text-secondary font-bold rounded-lg hover:bg-slate-300 dark:hover:bg-surface-dark-lighter transition-all flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined">refresh</span>
                Re-analyze
              </button>
          )}
        </div>

        {/* Right: Form */}
        <div className="lg:col-span-5 flex flex-col gap-6">
             {/* Gemini Feature Highlight */}
            <div className="rounded-xl border border-gray-200 dark:border-border-dark bg-white dark:bg-surface-dark p-5 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                        <div className="mt-1 p-1.5 rounded bg-purple-100 dark:bg-primary/20 text-primary">
                            <span className="material-symbols-outlined text-[20px]">auto_awesome</span>
                        </div>
                        <div className="flex flex-col">
                            <p className="text-sm font-bold text-slate-900 dark:text-white">AI Metadata Extraction</p>
                            <p className="text-xs text-slate-500 dark:text-text-secondary mt-0.5">Use Gemini to generate titles, tags and descriptions.</p>
                        </div>
                    </div>
                    <label className="relative flex h-[24px] w-[44px] cursor-pointer items-center rounded-full border-none bg-slate-300 dark:bg-surface-dark-lighter p-0.5 has-[:checked]:justify-end has-[:checked]:bg-primary transition-colors">
                        <div className="h-[20px] w-[20px] rounded-full bg-white shadow-sm transform transition-transform"></div>
                        <input checked={true} readOnly className="invisible absolute" type="checkbox" />
                    </label>
                </div>
            </div>

            <div className={`rounded-xl border border-gray-200 dark:border-border-dark bg-white dark:bg-surface-dark p-6 shadow-sm flex flex-col gap-5 transition-opacity duration-500 ${isAnalyzing ? 'opacity-50 pointer-events-none' : 'opacity-100'}`}>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Asset Details</h3>
                
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Title</label>
                    <input 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 dark:border-border-dark bg-slate-50 dark:bg-[#141118] px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" 
                        placeholder="Enter artwork title"
                    />
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Tags</label>
                    <div className="w-full rounded-lg border border-gray-300 dark:border-border-dark bg-slate-50 dark:bg-[#141118] px-2 py-2 flex flex-wrap gap-2 items-center focus-within:border-primary focus-within:ring-1 focus-within:ring-primary transition-all">
                        {tags.map(tag => (
                             <span key={tag} className="bg-primary/20 text-primary text-xs font-bold px-2 py-1 rounded flex items-center gap-1 animate-in zoom-in duration-200">
                                #{tag}
                                <button onClick={() => removeTag(tag)} className="hover:text-white hover:bg-primary/50 rounded-full p-0.5 transition-colors"><span className="material-symbols-outlined text-[10px] font-bold">close</span></button>
                            </span>
                        ))}
                       
                        <input 
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addTag()}
                            className="flex-1 min-w-[100px] bg-transparent border-none text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-0 px-2 py-1" 
                            placeholder="Add tags..."
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-200">Description / Prompt</label>
                    <textarea 
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full h-32 rounded-lg border border-gray-300 dark:border-border-dark bg-slate-50 dark:bg-[#141118] px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all resize-none" 
                        placeholder="Enter the prompt or description..."
                    ></textarea>
                </div>

                <div className="flex items-center gap-4 pt-2">
                    <button onClick={onCancel} className="flex-1 py-3 px-6 rounded-lg border border-transparent bg-transparent text-slate-500 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                        Cancel
                    </button>
                    <button onClick={onSave} className="flex-[2] py-3 px-6 rounded-lg bg-primary text-white font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 hover:shadow-primary/40 transition-all flex justify-center items-center gap-2">
                        <span className="material-symbols-outlined text-[20px]">upload</span>
                        Save & Upload
                    </button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};