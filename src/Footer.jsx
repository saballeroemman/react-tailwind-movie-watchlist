import { Clapperboard, Film, Tv, Bookmark, Compass } from 'lucide-react';

export default function Footer({
  activeTab = 'discover',
  setActiveTab = () => {},
  setSearchQuery = () => {},
}) {
  const currentYear = new Date().getFullYear();

  const handleLinkClick = (tabId) => {
    setActiveTab(tabId);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'movies', label: 'Movies', icon: Film },
    { id: 'series', label: 'TV Series', icon: Tv },
    { id: 'watchlist', label: 'My Watchlist', icon: Bookmark },
  ];

  return (
    <footer className="bg-[#1D1C1E] text-[#E7E6E6] border-t border-slate-800 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* Brand & Tagline */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => handleLinkClick('discover')}
              className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-[#E7E6E6] hover:text-indigo-300 transition-colors cursor-pointer"
            >
              <Clapperboard className="w-6 h-6 text-indigo-400" />
              <span>Integers</span>
            </button>
            <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
              Discover trending movies, explore top-rated TV series, and organize your personal watchlist in one place.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Browse
            </h3>
            <ul className="space-y-2 text-sm">
              {navLinks.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;

                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => handleLinkClick(id)}
                      className={`inline-flex items-center gap-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'text-indigo-400 font-semibold'
                          : 'text-slate-300 hover:text-indigo-300'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 ${
                          id === 'watchlist' || isActive
                            ? 'text-indigo-400'
                            : 'text-slate-500'
                        }`}
                      />
                      <span>{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Data Attribution (Required by TMDB Terms of Use) */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Data Source
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              This product uses the{' '}
              <a
                href="https://www.themoviedb.org/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:underline font-medium"
              >
                TMDB API
              </a>{' '}
              but is not endorsed or certified by TMDB.
            </p>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="border-t border-slate-800/80 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {currentYear} Integers. All rights reserved.</p>
          <p>Built with React &amp; Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}
