import React, { useState } from 'react';
import { ArtItem, MediaType } from '../types';
import { generateArtPrompt } from '../services/geminiService';

interface DetailViewProps {
  item: ArtItem;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
}

export const DetailView: React.FC<DetailViewProps> = ({ item, onClose, onToggleFavorite }) => {
  const [isRemixing, setIsRemixing] = useState(false);
  const [remixedPrompt, setRemixedPrompt] = useState<string | null>(null);

  const handleRemix = async () => {
    setIsRemixing(true);
    const newPrompt = await generateArtPrompt(item.prompt);
    setRemixedPrompt(newPrompt);
    setIsRemixing(false);
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(item.url);
      if (!response.ok) throw new Error('Network response was not ok');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const ext = item.type === MediaType.VIDEO ? 'mp4' : 'png';
      link.download = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (e) {
      console.warn("Download failed, falling back to open", e);
      window.open(item.url, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] bg-background-light dark:bg-background-dark flex flex-col h-screen">
      {/* Detail Header (Alternative to main header for modal feeling) */}
      <header className="flex items-center justify-between border-b border-gray-200 dark:border-border-dark bg-white dark:bg-background-dark px-6 py-3 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-surface-dark rounded-full transition-colors text-slate-900 dark:text-white">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h2>
        </div>
        <div className="flex gap-2">
            <button 
              onClick={() => onToggleFavorite(item.id)}
              className={`px-3 py-2 flex items-center gap-2 rounded-lg transition-colors border ${item.isFavorite ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-transparent border-gray-200 dark:border-border-dark text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-surface-dark'}`}
            >
                <span className={`material-symbols-outlined text-[20px] ${item.isFavorite ? 'fill-1' : ''}`}>favorite</span>
                <span className="text-sm font-medium hidden sm:inline">{item.isFavorite ? 'Favorited' : 'Favorite'}</span>
            </button>
            <button 
              onClick={handleDownload}
              className="px-3 py-2 flex items-center gap-2 rounded-lg transition-colors border bg-transparent border-gray-200 dark:border-border-dark text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-surface-dark"
            >
                <span className="material-symbols-outlined text-[20px]">download</span>
                <span className="text-sm font-medium hidden sm:inline">Download</span>
            </button>
            <button className="px-4 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 transition-colors">
                Edit
            </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left: Canvas */}
        <section className="flex-1 bg-[#0f0c14] relative flex flex-col items-center justify-center p-4 lg:p-8 overflow-hidden group">
          <div className="relative w-full h-full flex items-center justify-center">
            {item.type === MediaType.VIDEO ? (
                 <video 
                    src={item.url} 
                    controls 
                    autoPlay 
                    loop 
                    className="max-w-full max-h-full object-contain rounded shadow-2xl"
                 />
            ) : (
                <img
                src={item.url}
                alt={item.title}
                className="max-w-full max-h-full object-contain rounded shadow-2xl drop-shadow-[0_0_25px_rgba(0,0,0,0.5)]"
                />
            )}
          </div>
          
          {/* Controls */}
          <div className="absolute bottom-6 flex items-center gap-2 px-4 py-2 bg-background-dark/80 backdrop-blur-md border border-border-dark rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button className="p-2 text-white hover:text-primary transition-colors"><span className="material-symbols-outlined">add</span></button>
            <button className="p-2 text-white hover:text-primary transition-colors"><span className="material-symbols-outlined">remove</span></button>
            <div className="w-px h-4 bg-border-dark mx-1"></div>
            <button className="p-2 text-white hover:text-primary transition-colors"><span className="material-symbols-outlined">fit_screen</span></button>
          </div>
        </section>

        {/* Right: Sidebar */}
        <aside className="w-full lg:w-[420px] bg-white dark:bg-background-dark border-l border-gray-200 dark:border-border-dark flex flex-col h-full overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-8">
            {/* Header Info */}
            <div className="space-y-4">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold leading-tight text-slate-900 dark:text-white">{item.title}</h1>
                        <div className="flex items-center gap-2 mt-2">
                             <div 
                                className="size-6 rounded-full bg-cover bg-center" 
                                style={{backgroundImage: `url(${item.author.avatar})`}}
                             ></div>
                             <span className="text-sm font-medium text-slate-700 dark:text-white">{item.author.name}</span>
                        </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                        <span className="px-2 py-1 rounded bg-slate-100 dark:bg-surface-dark border border-gray-200 dark:border-border-dark text-xs text-slate-500 dark:text-text-secondary font-mono">{item.width}x{item.height}</span>
                        <span className="text-xs text-slate-400 dark:text-text-secondary">{item.createdAt}</span>
                    </div>
                </div>
            </div>

            {/* Prompt */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px]">auto_awesome</span>
                        Prompt
                    </h3>
                </div>
                <div className="bg-slate-50 dark:bg-surface-dark border border-gray-200 dark:border-border-dark rounded-lg p-4 relative group">
                    <p className="text-slate-600 dark:text-gray-300 text-sm leading-relaxed font-mono whitespace-pre-wrap">
                        {item.prompt}
                    </p>
                    <button className="absolute top-2 right-2 p-1.5 bg-primary text-white rounded opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                        <span className="material-symbols-outlined text-[16px]">content_copy</span>
                    </button>
                </div>
            </div>

             {/* Negative Prompt */}
             {item.negativePrompt && (
                <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-text-secondary">Negative Prompt</h3>
                    <div className="bg-slate-50 dark:bg-surface-dark/50 border border-gray-200 dark:border-border-dark rounded-lg p-3">
                        <p className="text-slate-500 dark:text-text-secondary text-xs leading-relaxed font-mono">
                            {item.negativePrompt}
                        </p>
                    </div>
                </div>
             )}

            {/* Generation Data */}
            <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Generation Data</h3>
                <div className="grid grid-cols-2 gap-3">
                     <div className="bg-slate-50 dark:bg-surface-dark border border-gray-200 dark:border-border-dark rounded p-3">
                        <p className="text-slate-500 dark:text-text-secondary text-xs uppercase mb-1">Model</p>
                        <p className="text-slate-900 dark:text-white text-sm font-mono truncate">{item.generationData.model}</p>
                     </div>
                     <div className="bg-slate-50 dark:bg-surface-dark border border-gray-200 dark:border-border-dark rounded p-3">
                        <p className="text-slate-500 dark:text-text-secondary text-xs uppercase mb-1">Steps</p>
                        <p className="text-slate-900 dark:text-white text-sm font-mono">{item.generationData.steps}</p>
                     </div>
                     <div className="bg-slate-50 dark:bg-surface-dark border border-gray-200 dark:border-border-dark rounded p-3">
                        <p className="text-slate-500 dark:text-text-secondary text-xs uppercase mb-1">CFG Scale</p>
                        <p className="text-slate-900 dark:text-white text-sm font-mono">{item.generationData.cfgScale}</p>
                     </div>
                     <div className="bg-slate-50 dark:bg-surface-dark border border-gray-200 dark:border-border-dark rounded p-3">
                        <p className="text-slate-500 dark:text-text-secondary text-xs uppercase mb-1">Seed</p>
                        <p className="text-slate-900 dark:text-white text-sm font-mono truncate">{item.generationData.seed}</p>
                     </div>
                </div>
            </div>

            {/* Actions */}
            <div className="space-y-4 pt-2">
                <button 
                  onClick={handleRemix}
                  disabled={isRemixing}
                  className="w-full flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 disabled:opacity-50 text-white rounded-lg h-10 font-medium transition-all"
                >
                    <span className={`material-symbols-outlined text-[20px] ${isRemixing ? 'animate-spin' : ''}`}>
                        {isRemixing ? 'autorenew' : 'brush'}
                    </span>
                    {isRemixing ? 'Generating Prompt...' : 'Remix Prompt with Gemini'}
                </button>
                {remixedPrompt && (
                    <div className="p-3 bg-purple-50 dark:bg-primary/10 border border-primary/20 rounded-lg animate-in fade-in slide-in-from-top-2">
                        <p className="text-xs font-bold text-primary mb-1">Gemini Suggestion:</p>
                        <p className="text-sm text-slate-700 dark:text-gray-200 italic">{remixedPrompt}</p>
                        <button className="mt-2 text-xs text-primary underline" onClick={() => navigator.clipboard.writeText(remixedPrompt)}>Copy</button>
                    </div>
                )}
            </div>

          </div>
        </aside>
      </main>
    </div>
  );
};