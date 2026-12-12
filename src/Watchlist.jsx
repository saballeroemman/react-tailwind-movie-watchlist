import { useState, useEffect } from 'react';
import { Bookmark, CheckCircle2, Circle, Trash2, Film } from 'lucide-react';
import MovieDetailsModal from './MovieDetails';

export default function Watchlist() {
  const [watchlist, setWatchlist] = useState(() => {
    return JSON.parse(localStorage.getItem('watchlist')) || [];
  });
  const [filter, setFilter] = useState('all'); // 'all' | 'unwatched' | 'watched'
  const [selectedItem, setSelectedItem] = useState(null); // Stores { id, mediaType }

  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

  // Keep in sync if items are added/removed from MovieList or MovieDetailsModal
  useEffect(() => {
    const syncWatchlist = () => {
      setWatchlist(JSON.parse(localStorage.getItem('watchlist')) || []);
    };

    window.addEventListener('watchlistUpdated', syncWatchlist);
    window.addEventListener('storage', syncWatchlist);
    return () => {
      window.removeEventListener('watchlistUpdated', syncWatchlist);
      window.removeEventListener('storage', syncWatchlist);
    };
  }, []);

  // Helper to save changes and notify other components
  const saveAndSync = (updatedList) => {
    setWatchlist(updatedList);
    localStorage.setItem('watchlist', JSON.stringify(updatedList));
    window.dispatchEvent(new Event('watchlistUpdated'));
  };

  // Toggle watched / unwatched status
  const handleToggleWatched = (e, movieId, mediaType) => {
    e.stopPropagation();
    const updated = watchlist.map((item) =>
      item.id === movieId && (item.media_type || 'movie') === mediaType
        ? { ...item, watched: !item.watched }
        : item
    );
    saveAndSync(updated);
  };

  // Remove item from watchlist
  const handleRemove = (e, movieId, mediaType) => {
    e.stopPropagation();
    const updated = watchlist.filter(
      (item) => !(item.id === movieId && (item.media_type || 'movie') === mediaType)
    );
    saveAndSync(updated);
  };

  // Filter items based on active tab
  const filteredMovies = watchlist.filter((movie) => {
    if (filter === 'watched') return movie.watched;
    if (filter === 'unwatched') return !movie.watched;
    return true;
  });

  const watchedCount = watchlist.filter((m) => m.watched).length;
  const unwatchedCount = watchlist.length - watchedCount;

  return (
    <section id="watchlist" className="min-h-[60vh] p-6 text-white max-w-7xl mx-auto">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2.5">
          <Bookmark className="w-6 h-6 text-indigo-400" />
          <h1 className="text-xl font-bold">My Watchlist</h1>
          <span className="bg-slate-800 text-slate-300 text-xs font-semibold px-2.5 py-0.5 rounded-full">
            {watchlist.length}
          </span>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            All ({watchlist.length})
          </button>
          <button
            onClick={() => setFilter('unwatched')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              filter === 'unwatched'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            To Watch ({unwatchedCount})
          </button>
          <button
            onClick={() => setFilter('watched')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              filter === 'watched'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Watched ({watchedCount})
          </button>
        </div>
      </div>

      {/* Empty State */}
      {watchlist.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center bg-slate-900/60 border border-slate-800 rounded-2xl py-16 px-4">
          <Film className="w-12 h-12 text-slate-600 mb-3" />
          <h2 className="text-lg font-semibold text-slate-200">Your watchlist is empty</h2>
          <p className="text-sm text-slate-400 max-w-md mt-1">
            Browse popular movies or TV series and click "Add to Watchlist" to save them here.
          </p>
        </div>
      ) : filteredMovies.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-sm">
          No items in the "{filter === 'watched' ? 'Watched' : 'To Watch'}" list yet.
        </div>
      ) : (
        /* Watchlist Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {filteredMovies.map((movie) => {
            const mediaType = movie.media_type === 'tv' ? 'tv' : 'movie';

            return (
              <div
                key={`${mediaType}-${movie.id}`}
                onClick={() => setSelectedItem({ id: movie.id, mediaType })}
                className="group bg-slate-900 rounded-lg overflow-hidden shadow-lg hover:scale-105 transition-transform flex flex-col justify-between cursor-pointer relative"
              >
                {/* Watched or Media Type Badge */}
                <div className="absolute top-2 left-2 z-10 flex items-center gap-1">
                  <span className="bg-slate-950/80 backdrop-blur-sm text-indigo-300 border border-indigo-500/30 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                    {mediaType === 'tv' ? 'TV' : 'Movie'}
                  </span>
                  {movie.watched && (
                    <span className="bg-emerald-600/90 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                      Watched
                    </span>
                  )}
                </div>

                {/* Remove Button */}
                <button
                  onClick={(e) => handleRemove(e, movie.id, mediaType)}
                  title="Remove from watchlist"
                  aria-label="Remove from watchlist"
                  className="absolute top-2 right-2 z-10 p-1.5 rounded-full bg-slate-950/70 text-slate-300 hover:bg-red-600 hover:text-white transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                <img
                  src={
                    movie.poster_path
                      ? `${IMAGE_BASE_URL}${movie.poster_path}`
                      : 'https://placehold.co'
                  }
                  alt={movie.title}
                  className={`w-full aspect-[2/3] object-cover transition-opacity ${
                    movie.watched ? 'opacity-75' : 'opacity-100'
                  }`}
                />

                <div className="p-4">
                  <h2 className="font-semibold text-sm truncate">{movie.title}</h2>
                  <div className="flex justify-between items-center mt-2 text-xs text-slate-400">
                    <span>{movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}</span>
                    <span className="text-yellow-400 font-bold">
                      ★ {movie.vote_average ? movie.vote_average.toFixed(1) : '0.0'}
                    </span>
                  </div>

                  {/* Mark as Watched / Unwatched Toggle */}
                  <button
                    onClick={(e) => handleToggleWatched(e, movie.id, mediaType)}
                    className={`w-full mt-3 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-all active:scale-95 cursor-pointer ${
                      movie.watched
                        ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-600/30'
                        : 'bg-white/10 text-white border border-white/20 hover:bg-white/20'
                    }`}
                  >
                    {movie.watched ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Watched</span>
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        <span>Mark Watched</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Movie & TV Details Modal */}
      {selectedItem && (
        <MovieDetailsModal
          movieId={selectedItem.id}
          mediaType={selectedItem.mediaType}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </section>
  );
}
