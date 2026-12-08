import React, { useState, useRef, useEffect } from 'react';
import { parseImageMetadata, ParsedMetadata } from '../utils/pngParser';
import { predictTags } from '../services/taggerService';

interface UploadFormProps {
  onCancel: () => void;
  onSave: () => void;
}

interface UploadItem {
  id: string;
  file: File;
  previewUrl: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  metadata: ParsedMetadata | null;
  autoTags: string[];
}

export const UploadForm: React.FC<UploadFormProps> = ({ onCancel, onSave }) => {
  const [collectionTitle, setCollectionTitle] = useState('');
  const [items, setItems] = useState<UploadItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(Array.from(e.target.files));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files) {
      processFiles(Array.from(e.dataTransfer.files));
    }
  };

  const processFiles = async (files: File[]) => {
    const newItems: UploadItem[] = files.map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      previewUrl: URL.createObjectURL(file),
      status: 'pending',
      metadata: null,
      autoTags: []
    }));

    setItems(prev => [...prev, ...newItems]);

    // Process each item
    for (const item of newItems) {
      updateItemStatus(item.id, 'processing');
      
      try {
        // 1. Parse PNG Metadata (Local)
        let metadata = null;
        try {
            metadata = await parseImageMetadata(item.file);
        } catch (e) {
            console.warn("No WebUI metadata found for", item.file.name);
        }

        // 2. Auto Tagging (ONNX Tagger Interface)
        const tags = await predictTags(item.file);

        setItems(prev => prev.map(i => i.id === item.id ? {
          ...i,
          status: 'done',
          metadata: metadata,
          autoTags: tags
        } : i));

      } catch (e) {
        updateItemStatus(item.id, 'error');
      }
    }
  };

  const updateItemStatus = (id: string, status: UploadItem['status']) => {
    setItems(prev => prev.map(i => i.id === id ? { ...i, status } : i));
  };

  const removeItem = (id: string) => {
    setItems(prev => {
        const item = prev.find(i => i.id === id);
        if (item) URL.revokeObjectURL(item.previewUrl);
        return prev.filter(i => i.id !== id);
    });
  };

  return (
    <div className="w-full max-w-[1920px] mx-auto flex flex-col gap-6 px-4 md:px-8 py-8 h-[calc(100vh-64px)] overflow-hidden">
      
      {/* Top Bar: Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
        <div className="flex flex-col gap-1">
             <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Batch Upload</h1>
             <p className="text-sm text-slate-500 dark:text-text-secondary">Upload multiple images to create a set.</p>
        </div>
        
        <div className="flex items-center gap-4 flex-1 md:justify-end">
            <div className="flex-1 md:max-w-md">
                <input 
                    value={collectionTitle}
                    onChange={(e) => setCollectionTitle(e.target.value)}
                    placeholder="Collection Title (Required)"
                    className="w-full rounded-lg border border-gray-300 dark:border-border-dark bg-white dark:bg-surface-dark px-4 py-2.5 text-slate-900 dark:text-white focus:border-primary focus:ring-1 focus:ring-primary outline-hidden"
                />
            </div>
            <div className="flex items-center gap-2">
                <button onClick={onCancel} className="px-4 py-2.5 rounded-lg text-slate-600 dark:text-text-secondary font-medium hover:bg-slate-100 dark:hover:bg-white/5 transition-colors">
                    Cancel
                </button>
                <button 
                    onClick={onSave}
                    disabled={!collectionTitle.trim() || items.length === 0 || items.some(i => i.status === 'processing')}
                    className="px-6 py-2.5 rounded-lg bg-primary text-white font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                    <span className="material-symbols-outlined text-[20px]">save</span>
                    Save Set
                </button>
            </div>
        </div>
      </div>

      {/* Main Content: Split View */}
      <div className="flex-1 flex gap-6 overflow-hidden">
         {/* Drop Zone (Collapses if items exist, but remains accessible) */}
         <div 
            className={`transition-all duration-300 ease-in-out flex flex-col ${items.length > 0 ? 'w-[200px] shrink-0' : 'w-full'} rounded-xl border-2 border-dashed border-gray-300 dark:border-border-dark bg-slate-50 dark:bg-surface-dark/30 hover:bg-slate-100 dark:hover:bg-surface-dark/50 hover:border-primary/50 cursor-pointer relative overflow-hidden`}
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
          >
             <input type="file" ref={fileInputRef} className="hidden" multiple accept="image/*" onChange={handleFileSelect} />
             
             <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                <div className="size-12 rounded-full bg-slate-200 dark:bg-surface-dark-lighter flex items-center justify-center text-slate-400 mb-3">
                    <span className="material-symbols-outlined text-2xl">add_photo_alternate</span>
                </div>
                {items.length === 0 ? (
                    <>
                        <p className="font-bold text-slate-700 dark:text-white">Drag photos here</p>
                        <p className="text-xs text-slate-500 mt-1">or click to browse</p>
                    </>
                ) : (
                    <p className="text-xs font-bold text-slate-500">Add More</p>
                )}
             </div>
         </div>

         {/* Gallery Grid */}
         {items.length > 0 && (
             <div className="flex-1 overflow-y-auto pr-2">
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-20">
                    {items.map((item) => (
                        <div key={item.id} className="group relative bg-white dark:bg-surface-dark rounded-xl border border-gray-200 dark:border-border-dark overflow-hidden flex flex-col shadow-xs">
                            {/* Remove Button */}
                            <button 
                                onClick={() => removeItem(item.id)}
                                className="absolute top-2 right-2 z-10 size-6 bg-black/50 hover:bg-red-500 text-white rounded-full flex items-center justify-center backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <span className="material-symbols-outlined text-[14px]">close</span>
                            </button>

                            {/* Image Preview */}
                            <div className="aspect-[2/3] relative bg-[#0f0c14]">
                                {item.status !== 'error' && (
                                    <img src={item.previewUrl} alt="Preview" className="w-full h-full object-contain" />
                                )}
                                {item.status === 'processing' && (
                                    <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center flex-col gap-2">
                                        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                        <span className="text-xs text-white font-medium">Tagging...</span>
                                    </div>
                                )}
                                {item.status === 'error' && (
                                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center flex-col gap-2 p-4 text-center">
                                        <span className="material-symbols-outlined text-3xl text-red-400">broken_image</span>
                                        <span className="text-xs text-white font-medium">Not a readable image</span>
                                        <span className="text-[10px] text-slate-400 font-mono break-all">{item.file.name}</span>
                                    </div>
                                )}
                            </div>

                            {/* Info Area */}
                            <div className="p-3 flex-1 flex flex-col gap-2">
                                {/* Metadata Status */}
                                <div className="flex items-center gap-2">
                                    <div className={`size-2 rounded-full ${item.metadata ? 'bg-green-500' : 'bg-gray-500'}`}></div>
                                    <span className="text-xs text-slate-500 dark:text-text-secondary font-mono">
                                        {item.metadata ? 'PNG Info' : 'No Metadata'}
                                    </span>
                                </div>

                                {/* Auto Tags */}
                                <div className="flex-1">
                                    <p className="text-[10px] uppercase font-bold text-slate-400 mb-1 flex items-center gap-1">
                                        <span className="material-symbols-outlined text-[12px]">label_important</span>
                                        wd-vit-large-tagger-v3
                                    </p>
                                    <div className="flex flex-wrap gap-1 max-h-[100px] overflow-y-auto no-scrollbar">
                                        {item.autoTags.length > 0 ? (
                                            item.autoTags.map(tag => (
                                                <span key={tag} className="px-1.5 py-0.5 bg-primary/10 text-primary rounded text-[10px] font-medium truncate max-w-full">
                                                    {tag}
                                                </span>
                                            ))
                                        ) : item.status === 'error' ? (
                                            <span className="text-xs text-red-400 italic">Could not be tagged</span>
                                        ) : (
                                            <span className="text-xs text-slate-400 italic">Waiting for tagger...</span>
                                        )}
                                    </div>
                                </div>
                                
                                {/* Generation Data Preview (if available) */}
                                {item.metadata && (
                                    <div className="pt-2 border-t border-gray-100 dark:border-white/5 mt-auto">
                                         <p className="text-[10px] text-slate-500 line-clamp-2 font-mono leading-tight">
                                            {item.metadata.positive}
                                         </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                 </div>
             </div>
         )}
      </div>
    </div>
  );
};