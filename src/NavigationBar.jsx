import { useState } from 'react';
import { Menu, X, Search, Clapperboard, Bookmark } from 'lucide-react';

function NavigationBar({
  searchQuery = '',
  setSearchQuery = () => {},
  activeTab = 'discover',
  setActiveTab = () => {},
  watchlistCount = 0, // <-- Added prop with safe default
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'discover', label: 'Discover' },
    { id: 'movies', label: 'Movies' },
    { id: 'series', label: 'TV Series' },
  ];

  const handleNavClick = (tabId) => {
    setActiveTab(tabId);
    setSearchQuery('');
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-[#1D1C1E] text-[#E7E6E6] border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Brand / Logo */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('discover')}
              className="flex items-center gap-2 text-xl font-bold tracking-tight text-[#E7E6E6] hover:text-indigo-300 transition-colors cursor-pointer"
            >
              <Clapperboard className="w-6 h-6 text-indigo-400" />
              <span>Integers</span>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`text-sm font-medium transition-colors cursor-pointer ${
                  activeTab === item.id && !searchQuery.trim()
                    ? 'text-indigo-400 font-semibold'
                    : 'text-slate-300 hover:text-indigo-300'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleNavClick('watchlist')}
              className={`flex items-center gap-1.5 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === 'watchlist' && !searchQuery.trim()
                  ? 'text-indigo-400 font-semibold'
                  : 'text-slate-300 hover:text-indigo-300'
              }`}
            >
              <Bookmark className="w-4 h-4 text-indigo-400" />
              <span>Watchlist</span>

              {/* Desktop Counter Badge */}
              {watchlistCount > 0 && (
                <span className="ml-0.5 px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {watchlistCount}
                </span>
              )}
            </button>
          </div>

          {/* Search Input (Desktop & Tablet) */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden sm:flex items-center flex-1 max-w-xs lg:max-w-sm"
          >
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies & TV..."
                className="w-full bg-slate-800 text-sm text-white placeholder-slate-400 pl-9 pr-8 py-1.5 rounded-full border border-slate-700 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>

          {/* Mobile Menu Toggle Button */}
          <div className="flex md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              type="button"
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-t border-slate-800 px-4 pt-3 pb-4 space-y-3">
          <form onSubmit={handleSearchSubmit} className="sm:hidden">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies & TV..."
                className="w-full bg-slate-800 text-sm text-white placeholder-slate-400 pl-9 pr-8 py-2 rounded-lg border border-slate-700 focus:outline-none focus:border-indigo-500"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

          <div className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`text-left px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  activeTab === item.id
                    ? 'bg-indigo-600/20 text-indigo-400'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleNavClick('watchlist')}
              className={`flex items-center justify-between px-3 py-2 rounded-md text-base font-medium transition-colors ${
                activeTab === 'watchlist'
                  ? 'bg-indigo-600/20 text-indigo-400'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-indigo-400" />
                <span>Watchlist</span>
              </span>

              {/* Mobile Counter Badge */}
              {watchlistCount > 0 && (
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {watchlistCount}
                </span>
              )}
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default NavigationBar;
