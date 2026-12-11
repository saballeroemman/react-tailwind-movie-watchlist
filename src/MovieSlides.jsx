import { useState, useEffect } from 'react';

export default function MovieSlides() {
  const [slides, setSlides] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
  const BASE_URL = 'https://api.themoviedb.org/3';
  const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

  // Fetch top 5 trending movies for the slideshow
  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/trending/movie/week?api_key=${API_KEY}&language=en-US`
        );
        const data = await response.json();
        const validSlides = (data.results || [])
          .filter((movie) => movie.backdrop_path)
          .slice(0, 5);
        setSlides(validSlides);
      } catch (error) {
        console.error('Failed to load slideshow:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTrending();
  }, [API_KEY]);

  // Auto-advance slide every 5 seconds
  useEffect(() => {
    if (slides.length === 0) return;

    const timer = setInterval(() => {
      setCurrentIndex((prevIndex) =>
        prevIndex === slides.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000);

    return () => clearInterval(timer);
  }, [slides]);

  // Preload the next slide's high-res backdrop so transitions never flicker
  useEffect(() => {
    if (slides.length < 2) return;
    const nextIndex = currentIndex === slides.length - 1 ? 0 : currentIndex + 1;
    const img = new Image();
    img.src = `${IMAGE_BASE_URL}/w1280${slides[nextIndex].backdrop_path}`;
  }, [currentIndex, slides]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
  };

  if (loading || slides.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="w-full h-[280px] sm:h-[460px] bg-slate-900 rounded-2xl animate-pulse" />
      </div>
    );
  }

  const currentMovie = slides[currentIndex];
  
  return (
    // Added mt-3 sm:mt-0 for breathing room below the navbar on mobile only
    <div>
      {/* Changed h-[180px] to h-[280px] so mobile text fits without clipping */}
      <div className="relative w-full h-[280px] sm:h-[280px] lg:h-[340px] overflow-hidden shadow-2xl group bg-slate-950">
        {/* Background Backdrop Image */}
        <img
          src={`${IMAGE_BASE_URL}/w1280${currentMovie.backdrop_path}`}
          srcSet={`${IMAGE_BASE_URL}/w780${currentMovie.backdrop_path} 780w, ${IMAGE_BASE_URL}/w1280${currentMovie.backdrop_path} 1280w, ${IMAGE_BASE_URL}/original${currentMovie.backdrop_path} 1920w`}
          sizes="100vw"
          alt={currentMovie.title}
          className="w-full h-full object-cover object-[center_20%] transition-all duration-700"
        />

        {/* Dark Gradient Overlay so text is easy to read */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-transparent" />

        {/* Movie Details Overlay: Added pb-8 sm:pb-10 so text clears the bottom indicator dots */}
        <div className="absolute bottom-0 left-0 px-6 pt-6 pb-8 sm:p-10 max-w-2xl">
          <span className="inline-block bg-blue-600/90 text-white text-xs font-semibold px-3 py-1 rounded-full mb-2 sm:mb-3">
            Trending #{currentIndex + 1}
          </span>
          <h2 className="text-xl sm:text-4xl font-bold text-white mb-1.5 sm:mb-2">
            {currentMovie.title}
          </h2>
          <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 mb-2 sm:mb-3">
            <span className="text-yellow-400 font-bold">
              ★ {currentMovie.vote_average?.toFixed(1)}
            </span>
            <span>•</span>
            <span>{currentMovie.release_date?.split('-')[0]}</span>
          </div>
          <p className="text-slate-300 text-xs sm:text-base line-clamp-2 sm:line-clamp-3 mb-2 sm:mb-5">
            {currentMovie.overview}
          </p>
        </div>

        {/* Left Arrow Button */}
        <button
          onClick={prevSlide}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 bg-slate-950/60 hover:bg-slate-900 text-white p-2.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        >
          ❮
        </button>

        {/* Right Arrow Button */}
        <button
          onClick={nextSlide}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-950/60 hover:bg-slate-900 text-white p-2.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
        >
          ❯
        </button>

        {/* Bottom Indicator Dots */}
        <div className="absolute bottom-3 sm:bottom-4 right-6 flex gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={`h-2 rounded-full transition-all ${
                index === currentIndex
                  ? 'w-6 bg-blue-500'
                  : 'w-2 bg-slate-500 hover:bg-slate-300'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
