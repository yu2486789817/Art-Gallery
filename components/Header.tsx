import React from 'react';
import { ViewState } from '../types';

interface HeaderProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  onUploadClick: () => void;
  onCreateClick: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  currentView, 
  setView, 
  onUploadClick, 
  searchQuery,
  setSearchQuery
}) => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-200 dark:border-border-dark bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md">
      <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo Section */}
          <div className="flex items-center gap-2 lg:gap-8 shrink-0 cursor-pointer" onClick={() => setView('FEED')}>
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                <span className="material-symbols-outlined text-xl">dataset</span>
              </div>
              <h2 className="hidden md:block text-lg font-bold leading-tight tracking-tight text-slate-900 dark:text-white">ArtVault</h2>
            </div>
            {/* Desktop Nav Links */}
            <nav className="hidden lg:flex items-center gap-6">
              <button 
                onClick={() => setView('FEED')}
                className={`text-sm font-medium transition-colors ${currentView === 'FEED' ? 'text-primary' : 'text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white'}`}
              >
                Gallery
              </button>
              <button className="text-sm font-medium text-slate-500 dark:text-text-secondary hover:text-slate-900 dark:hover:text-white transition-colors">
                Collections
              </button>
            </nav>
          </div>

          {/* Search Bar */}
          <div className="flex max-w-md flex-1 items-center px-4">
            <div className="relative w-full group">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400 dark:text-text-secondary group-focus-within:text-primary transition-colors">
                <span className="material-symbols-outlined text-[20px]">search</span>
              </div>
              <input
                className="block w-full rounded-full border-none bg-slate-200 dark:bg-surface-dark py-2 pl-10 pr-4 text-sm text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-text-secondary focus:ring-2 focus:ring-primary/50 transition-all"
                placeholder="Search prompts, models, or tags..."
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={onUploadClick}
              className="flex h-9 items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-white shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>Upload</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};