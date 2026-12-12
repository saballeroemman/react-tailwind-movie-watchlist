import { useState, useEffect } from 'react';
import { X, Star, Calendar, Clock, Tv, Check, Plus } from 'lucide-react';

export default function MovieDetailsModal({
  movieId,
  mediaType = 'movie',
  onClose,
}) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isInWatchlist, setIsInWatchlist] = useState(() => {
    const savedWatchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
    return savedWatchlist.some((item) => item.id === movieId);
  });

  const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
  const BASE_URL = 'https://api.themoviedb.org/3';
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';
  const BACKDROP_BASE_URL = 'https://image.tmdb.org/t/p/w500';

  // Fetch full movie or TV details and cast when movieId or mediaType changes
  useEffect(() => {
    if (!movieId) return;

    const fetchDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const endpointType = mediaType === 'tv' ? 'tv' : 'movie';
        const response = await fetch(
          `${BASE_URL}/${endpointType}/${movieId}?api_key=${API_KEY}&language=en-US&append_to_response=credits`
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch details (${response.status})`);
        }

        const data = await response.json();
        setDetails(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [movieId, mediaType, API_KEY]);

  // Lock background scroll and close on Escape key press
  useEffect(() => {
    if (!movieId) return;

    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [movieId, onClose]);

  if (!movieId) return null;

  // Normalize Movie vs. TV fields
  const title = details?.title || details?.name;
  const releaseDate = details?.release_date || details?.first_air_date;
  const runtime = details?.runtime;
  const seasons = details?.number_of_seasons;
  const cast = details?.credits?.cast?.slice(0, 6) || [];

  // Toggle movie/TV show in localStorage watchlist
  const handleToggleWatchlist = () => {
    if (!details) return;

    const savedWatchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
    let updatedWatchlist;

    if (isInWatchlist) {
      updatedWatchlist = savedWatchlist.filter((item) => item.id !== details.id);
    } else {
      const itemToSave = {
        id: details.id,
        title: title,
        poster_path: details.poster_path,
        vote_average: details.vote_average,
        release_date: releaseDate,
        media_type: mediaType === 'tv' ? 'tv' : 'movie',
        watched: false,
      };
      updatedWatchlist = [...savedWatchlist, itemToSave];
    }

    localStorage.setItem('watchlist', JSON.stringify(updatedWatchlist));
    setIsInWatchlist(!isInWatchlist);
    window.dispatchEvent(new Event('watchlistUpdated'));
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl text-white"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/75 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {loading ? (
          <div className="h-96 flex items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />
          </div>
        ) : error ? (
          <div className="h-64 flex items-center justify-center text-red-400 p-6">
            <p>Error: {error}</p>
          </div>
        ) : (
          details && (
            <>
              {/* High-Res w1280 Backdrop Header */}
              <div className="relative h-56 sm:h-72 w-full bg-slate-950">
                {details.backdrop_path && (
                  <img
                    src={`${BACKDROP_BASE_URL}${details.backdrop_path}`}
                    alt={title}
                    className="h-full w-full object-cover object-[center_20%]"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />
              </div>

              {/* Main Body */}
              <div className="relative px-6 pb-8 -mt-20 sm:-mt-24 flex flex-col sm:flex-row gap-6">
                {/* Left Column: Poster + Watchlist Button */}
                <div className="flex flex-col gap-3 w-36 sm:w-44 shrink-0">
                  <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-xl border border-slate-700/60 bg-slate-800">
                    <img
                      src={
                        details.poster_path
                          ? `${IMAGE_BASE_URL}${details.poster_path}`
                          : 'https://placehold.co'
                      }
                      alt={title}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Watchlist Button */}
                  <button
                    onClick={handleToggleWatchlist}
                    className={`w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer shadow-md ${
                      isInWatchlist
                        ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-600/30'
                        : 'bg-blue-600 text-white hover:bg-blue-500 active:scale-[0.98]'
                    }`}
                  >
                    {isInWatchlist ? (
                      <>
                        <Check className="h-4 w-4 stroke-[2.5]" />
                        <span>In Watchlist</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4 stroke-[2.5]" />
                        <span>Add to Watchlist</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right Column: Title, Metadata, Overview, Genres & Cast */}
                <div className="flex-1 pt-2 sm:pt-12">
                  <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1">
                    {title}
                  </h2>

                  {details.tagline && (
                    <p className="text-sm italic text-slate-400 mb-3">
                      "{details.tagline}"
                    </p>
                  )}

                  {/* Metadata Row */}
                  <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300 mb-4">
                    <span className="inline-flex items-center gap-1 text-yellow-400 font-bold">
                      <Star className="h-4 w-4 fill-yellow-400" />
                      {details.vote_average?.toFixed(1)}
                    </span>

                    {releaseDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        {releaseDate.split('-')[0]}
                      </span>
                    )}

                    {runtime > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-4 w-4 text-slate-400" />
                        {runtime} min
                                           </span>
                    )}

                    {seasons > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Tv className="h-4 w-4 text-slate-400" />
                        {seasons} {seasons === 1 ? 'Season' : 'Seasons'}
                      </span>
                    )}
                  </div>

                  {/* Genres */}
                  {details.genres?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {details.genres.map((genre) => (
                        <span
                          key={genre.id}
                          className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300"
                        >
                          {genre.name}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Overview */}
                  <p className="text-sm leading-relaxed text-slate-300 mb-5">
                    {details.overview || 'No description available.'}
                  </p>

                  {/* Top Cast */}
                  {cast.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                        Top Cast
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {cast.map((actor) => (
                          <span
                            key={actor.id}
                            className="rounded-lg bg-slate-800/80 px-2.5 py-1 text-xs text-slate-200"
                          >
                            {actor.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )
        )}
      </div>
    </div>
  );
}
