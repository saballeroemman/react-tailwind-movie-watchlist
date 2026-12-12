import { StrictMode, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import NavigationBar from './NavigationBar.jsx';
import MovieList from './Movies.jsx';
import MovieSlides from './MovieSlides.jsx';
import Watchlist from './Watchlist.jsx';
import ScrollToTop from './ScrollButton.jsx';
import Footer from './Footer.jsx';
import './index.css';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('discover');

  // 1. Read initial count from localStorage
  const [watchlistCount, setWatchlistCount] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('watchlist')) || [];
    return saved.length;
  });

  // 2. Listen for your custom 'watchlistUpdated' event
  useEffect(() => {
    const syncWatchlistCount = () => {
      const saved = JSON.parse(localStorage.getItem('watchlist')) || [];
      setWatchlistCount(saved.length);
    };

    window.addEventListener('watchlistUpdated', syncWatchlistCount);
    window.addEventListener('storage', syncWatchlistCount);

    return () => {
      window.removeEventListener('watchlistUpdated', syncWatchlistCount);
      window.removeEventListener('storage', syncWatchlistCount);
    };
  }, []);

  // Dynamically update the browser tab name
  useEffect(() => {
    const trimmedQuery = searchQuery.trim();

    if (trimmedQuery) {
      document.title = `Search: "${trimmedQuery}" | Integers`;
      return;
    }

    const tabTitles = {
      discover: 'Discover | Integers',
      movies: 'Popular Movies | Integers',
      series: 'TV Series | Integers',
      watchlist: 'My Watchlist | Integers',
    };

    document.title = tabTitles[activeTab] || 'Integers';
  }, [activeTab, searchQuery]);

  return (
    <div className="bg-slate-950 min-h-screen flex flex-col">
      <NavigationBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        watchlistCount={watchlistCount} // <-- Passes live count to NavigationBar
      />

      <main className="flex-1">
        {activeTab === 'watchlist' && !searchQuery.trim() ? (
          <Watchlist />
        ) : (
          <>
            {activeTab === 'discover' && !searchQuery.trim() && <MovieSlides />}
            <MovieList
              key={`${activeTab}-${searchQuery}`}
              searchQuery={searchQuery}
              activeTab={activeTab}
            />
          </>
        )}
      </main>

      <Footer
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        setSearchQuery={setSearchQuery}
      />
      <ScrollToTop />
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
