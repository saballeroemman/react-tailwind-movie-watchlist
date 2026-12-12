import MovieDetailsModal from './MovieDetails';
import { useState, useEffect } from 'react';
import { Plus, Check } from 'lucide-react';

function WatchlistButton({ inWatchlist, onToggle }) {
  const handleWatchlistClick = (e) => {
    e.stopPropagation();
    onToggle();
  };

  return (
    <button
      onClick={handleWatchlistClick}
      className={`w-full mt-3 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all duration-200 active:scale-95 cursor-pointer ${
        inWatchlist
          ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/50 hover:bg-emerald-600/30'
          : 'bg-white/10 text-white border border-white/20 backdrop-blur-md hover:bg-white/20'
      }`}
    >
      {inWatchlist ? (
        <>
          <Check className="h-4 w-4 stroke-[2.5]" />
          <span>Added to Watchlist</span>
        </>
      ) : (
        <>
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Add to Watchlist</span>
        </>
      )}
    </button>
  );
}

export default function MovieList({ searchQuery = '', activeTab = 'discover' }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);

  const [watchlist, setWatchlist] = useState(() => {
    return JSON.parse(localStorage.getItem('watchlist')) || [];
  });

  const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
  const BASE_URL = 'https://api.themoviedb.org/3';
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

  // Sync watchlist with localStorage
  useEffect(() => {
    const syncWatchlist = () => {
      setWatchlist(JSON.parse(localStorage.getItem('watchlist')) || []);
    };

    window.addEventListener('watchlistUpdated', syncWatchlist);
    return () => window.removeEventListener('watchlistUpdated', syncWatchlist);
  }, []);

  const handleToggleWatchlist = (item) => {
    const exists = watchlist.some((saved) => saved.id === item.id);
    let updatedWatchlist;

    if (exists) {
      updatedWatchlist = watchlist.filter((saved) => saved.id !== item.id);
    } else {
      const resolvedMediaType =
        item.media_type || (activeTab === 'series' ? 'tv' : 'movie');

      const itemToSave = {
        id: item.id,
        title: item.title || item.name,
        poster_path: item.poster_path,
        vote_average: item.vote_average,
        release_date: item.release_date || item.first_air_date,
        media_type: resolvedMediaType,
        watched: false,
      };
      updatedWatchlist = [...watchlist, itemToSave];
    }

    setWatchlist(updatedWatchlist);
    localStorage.setItem('watchlist', JSON.stringify(updatedWatchlist));
    window.dispatchEvent(new Event('watchlistUpdated'));
  };

  // Fetch data with built-in 400ms debounce when typing in search
  useEffect(() => {
    const trimmedQuery = searchQuery.trim();
    if (activeTab === 'watchlist' && !trimmedQuery) return;

    const controller = new AbortController();
    const delay = trimmedQuery && page === 1 ? 400 : 0;

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        let endpoint = `${BASE_URL}/trending/all/week?api_key=${API_KEY}&language=en-US&page=${page}`;

        if (trimmedQuery) {
          endpoint = `${BASE_URL}/search/multi?api_key=${API_KEY}&language=en-US&query=${encodeURIComponent(
            trimmedQuery
          )}&page=${page}`;
        } else if (activeTab === 'movies') {
          endpoint = `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=${page}`;
        } else if (activeTab === 'series') {
          endpoint = `${BASE_URL}/tv/popular?api_key=${API_KEY}&language=en-US&page=${page}`;
        }

        const response = await fetch(endpoint, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();
        const filteredResults = (data.results || []).filter(
          (entry) => entry.media_type !== 'person'
        );

        setItems((prevItems) =>
          page === 1 ? filteredResults : [...prevItems, ...filteredResults]
        );
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [API_KEY, page, searchQuery, activeTab]);

  const getSectionHeading = () => {
    if (searchQuery.trim()) return `Search Results for "${searchQuery.trim()}"`;
    if (activeTab === 'movies') return 'Popular Movies';
    if (activeTab === 'series') return 'Popular TV Series';
    return 'Trending Now';
  };

  if (error) return <p className="text-center text-red-500 mt-10">Error: {error}</p>;

  return (
    <div className="min-h-screen p-6 text-white max-w-7xl mx-auto">
      <h1 className="text-xl font-bold mb-4">{getSectionHeading()}</h1>

      {!loading && items.length === 0 ? (
        <p className="text-center text-slate-400 mt-12">
          No titles found matching "{searchQuery.trim()}".
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {items.map((item) => {
            const isInWatchlist = watchlist.some((saved) => saved.id === item.id);
            const title = item.title || item.name;
            const date = item.release_date || item.first_air_date;
            const mediaType =
              item.media_type || (activeTab === 'series' ? 'tv' : 'movie');

            return (
              <div
                key={`${mediaType}-${item.id}`}
                onClick={() => setSelectedItem({ id: item.id, mediaType })}
                className="bg-slate-900 rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform flex flex-col justify-between cursor-pointer"
              >
                <img
                  src={
                    item.poster_path
                      ? `${IMAGE_BASE_URL}${item.poster_path}`
                      : 'https://placehold.co'
                  }
                  alt={title}
                  className="w-full aspect-[2/3] object-cover"
                />
                <div className="p-4">
                  <h2 className="font-semibold text-sm truncate">{title}</h2>
                  <div className="flex justify-between items-center mt-2 text-xs text-slate-400">
                    <span>{date ? date.split('-')[0] : 'N/A'}</span>
                    <span className="text-yellow-400 font-bold">
                      ★ {item.vote_average ? item.vote_average.toFixed(1) : '0.0'}
                    </span>
                  </div>

                  <WatchlistButton
                    inWatchlist={isInWatchlist}
                    onToggle={() => handleToggleWatchlist(item)}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {items.length > 0 && (
        <div className="flex justify-center mt-8">
          <button
            onClick={() => setPage((prevPage) => prevPage + 1)}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 text-white font-medium px-6 py-2.5 rounded-lg transition-colors cursor-pointer"
          >
            {loading ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}

      {selectedItem && (
        <MovieDetailsModal
          movieId={selectedItem.id}
          mediaType={selectedItem.mediaType}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );
}
