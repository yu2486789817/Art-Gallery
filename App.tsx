import React, { useState, useEffect } from 'react';
import { ViewState, ArtItem, MediaType } from './types';
import { MOCK_ART } from './constants';
import { Header } from './components/Header';
import { ArtGrid } from './components/ArtGrid';
import { DetailView } from './components/DetailView';
import { UploadForm } from './components/UploadForm';
import { CreateModal } from './components/CreateModal';

const App: React.FC = () => {
  const [currentView, setView] = useState<ViewState>('FEED');
  const [selectedItem, setSelectedItem] = useState<ArtItem | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [artItems, setArtItems] = useState<ArtItem[]>(MOCK_ART);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  const handleItemClick = (item: ArtItem) => {
    setSelectedItem(item);
  };

  const closeDetail = () => {
    setSelectedItem(null);
  };

  const handleUploadClick = () => {
    setView('UPLOAD');
    setSelectedItem(null);
  };

  const handleUploadCancel = () => {
    setView('FEED');
  };

  const handleUploadSave = () => {
    // Logic to save would go here
    alert("Saved! (This is a demo)");
    setView('FEED');
  };

  const toggleFavorite = (id: string) => {
    setArtItems(prev => prev.map(item => 
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    ));
    
    // Also update selectedItem if it exists and matches
    if (selectedItem && selectedItem.id === id) {
      setSelectedItem(prev => prev ? { ...prev, isFavorite: !prev.isFavorite } : null);
    }
  };

  const filteredArtItems = artItems.filter((item) => {
    // 1. Search Filter
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || (
        item.title.toLowerCase().includes(query) ||
        item.prompt.toLowerCase().includes(query) ||
        item.tags.some(tag => tag.toLowerCase().includes(query)) ||
        item.generationData.model.toLowerCase().includes(query)
    );

    if (!matchesSearch) return false;

    // 2. Tag/Category Filter
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Image') return item.type === MediaType.IMAGE;
    if (activeFilter === 'Video') return item.type === MediaType.VIDEO;
    if (activeFilter === 'Favorites') return item.isFavorite;

    // Check strict tag match or if the item tags include the filter (case insensitive)
    return item.tags.some(tag => tag.toLowerCase() === activeFilter.toLowerCase());
  });

  return (
    <div className="min-h-screen bg-background-light dark:bg-background-dark text-slate-900 dark:text-white font-display">
      
      {/* Conditionally render header based on view, or keep it consistent */}
      {currentView !== 'UPLOAD' && (
        <Header 
            currentView={currentView} 
            setView={setView} 
            onUploadClick={handleUploadClick} 
            onCreateClick={() => setShowCreateModal(true)}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1">
        {currentView === 'FEED' && (
          <ArtGrid 
            items={filteredArtItems} 
            onItemClick={handleItemClick} 
            onToggleFavorite={toggleFavorite}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
          />
        )}

        {currentView === 'UPLOAD' && (
          <UploadForm onCancel={handleUploadCancel} onSave={handleUploadSave} />
        )}
      </main>

      {/* Detail View Overlay (Modal style or Fullscreen) */}
      {selectedItem && (
        <DetailView 
            item={selectedItem} 
            onClose={closeDetail} 
            onToggleFavorite={toggleFavorite}
        />
      )}

      {/* Create Modal */}
      {showCreateModal && (
          <CreateModal onClose={() => setShowCreateModal(false)} />
      )}

    </div>
  );
};

export default App;