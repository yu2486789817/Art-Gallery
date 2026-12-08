import React from 'react';
import { ArtItem, MediaType } from '../types';

interface ArtGridProps {
  items: ArtItem[];
  onItemClick: (item: ArtItem) => void;
  onToggleFavorite: (id: string) => void;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  onClearFilters: () => void;
}

export const ArtGrid: React.FC<ArtGridProps> = ({
  items,
  onItemClick,
  onToggleFavorite,
  activeFilter,
  onFilterChange,
  onClearFilters
}) => {
  // Normalized tags to match data more closely
  const filterTags = ['Favorites', 'Character', 'Landscape', 'Abstract', 'Sci-Fi', 'Nature', 'Anime'];

  return (
    <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Controls */}
      <div className="mb-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white mb-2">My AI Collection</h1>
            <p className="text-slate-500 dark:text-text-secondary">Manage and curate your generated masterpieces.</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500 dark:text-text-secondary hidden sm:inline">Sort by:</span>
            <div className="relative group">
              <button className="flex items-center gap-2 rounded-lg bg-white dark:bg-surface-dark px-3 py-2 text-sm font-medium text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-surface-dark-lighter transition-colors">
                <span>Newest First</span>
                <span className="material-symbols-outlined text-[18px]">expand_more</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-gray-200 dark:border-border-dark pb-6">
          <div className="flex h-10 items-center rounded-lg bg-slate-200 dark:bg-surface-dark p-1 shrink-0">
            {['All', 'Image', 'Video'].map((type) => (
                <button 
                    key={type}
                    onClick={() => onFilterChange(type)}
                    className={`flex h-full items-center justify-center rounded-md px-4 text-sm font-medium transition-colors ${
                        activeFilter === type 
                        ? 'bg-white dark:bg-background-dark shadow-xs text-primary' 
                        : 'text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white'
                    }`}
                >
                    {type}
                </button>
            ))}
          </div>
          <div className="flex flex-1 w-full overflow-x-auto no-scrollbar gap-2 mask-linear-fade">
            {filterTags.map((tag) => (
              <button
                key={tag}
                onClick={() => onFilterChange(tag)}
                className={`flex h-9 shrink-0 items-center justify-center rounded-lg border px-4 transition-colors text-sm font-medium ${
                    activeFilter === tag
                    ? 'bg-primary/20 border-primary/20 text-primary font-semibold' 
                    : 'bg-white dark:bg-surface-dark border-slate-200 dark:border-transparent text-slate-700 dark:text-white hover:bg-slate-50 dark:hover:bg-surface-dark-lighter'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4 pb-12">
        {items.length > 0 ? (
            items.map((item) => (
            <div
                key={item.id}
                onClick={() => onItemClick(item)}
                className="break-inside-avoid relative group rounded-xl overflow-hidden bg-surface-dark shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer"
            >
                <img
                src={item.type === MediaType.VIDEO && item.thumbnailUrl ? item.thumbnailUrl : item.url}
                alt={item.title}
                className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                />
                
                {/* Video Indicator */}
                {item.type === MediaType.VIDEO && (
                <div className="absolute top-3 right-3 bg-black/50 backdrop-blur-md rounded-full px-2 py-1 flex items-center gap-1 z-10">
                    <span className="material-symbols-outlined text-white text-[14px]">videocam</span>
                    <span className="text-white text-[10px] font-bold">{item.duration}</span>
                </div>
                )}

                {/* Play Button Overlay for Video */}
                {item.type === MediaType.VIDEO && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none">
                        <div className="w-12 h-12 bg-white/20 backdrop-blur-xs rounded-full flex items-center justify-center ring-1 ring-white/50 group-hover:scale-110 transition-transform duration-300">
                        <span className="material-symbols-outlined text-white text-3xl">play_arrow</span>
                        </div>
                    </div>
                )}

                {/* Hover Info */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                    <div className="flex justify-between items-start mb-1">
                    <h3 className="text-white font-bold text-lg leading-tight truncate pr-2">{item.title}</h3>
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(item.id);
                        }}
                        className="text-white/80 hover:text-primary transition-colors hover:scale-110 active:scale-90"
                    >
                        <span className={`material-symbols-outlined ${item.isFavorite ? 'fill-1 text-primary' : ''}`}>favorite</span>
                    </button>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                    <span className="px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs text-[10px] font-medium text-white uppercase tracking-wider">{item.generationData.model}</span>
                    <span className="text-xs text-gray-300">{item.width}x{item.height}</span>
                    </div>
                </div>
                </div>
            </div>
            ))
        ) : (
            <div className="[column-span:all] py-20 flex flex-col items-center justify-center text-center animate-appear-bounce">
                <span className="material-symbols-outlined text-6xl text-slate-300 dark:text-surface-dark-lighter mb-4">image_not_supported</span>
                <h3 className="text-xl font-bold text-slate-700 dark:text-white mb-2">No artworks found</h3>
                <p className="text-slate-500 dark:text-text-secondary max-w-md">
                    Try adjusting your filters or search terms to find what you're looking for.
                </p>
                <button 
                    onClick={onClearFilters}
                    className="mt-6 px-6 py-2 bg-slate-200 dark:bg-surface-dark text-slate-700 dark:text-white rounded-lg font-medium hover:bg-slate-300 dark:hover:bg-surface-dark-lighter transition-colors"
                >
                    Clear Filters
                </button>
            </div>
        )}
      </div>

       {/* Load More Trigger */}
       {items.length > 0 && (
            <div className="flex justify-center py-8">
                <button className="flex items-center gap-2 px-6 py-3 rounded-full border border-gray-200 dark:border-border-dark bg-white dark:bg-background-dark text-slate-600 dark:text-text-secondary hover:bg-slate-50 dark:hover:bg-surface-dark hover:text-primary transition-all font-medium text-sm">
                <span className="material-symbols-outlined animate-spin-slow text-[20px]">refresh</span>
                                Loading more art...
                </button>
            </div>
       )}
    </div>
  );
};