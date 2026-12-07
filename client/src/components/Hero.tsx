import React, { useState, useEffect, useCallback } from 'react';
import { ChevronRight, ChevronLeft } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCMS } from '../context/CMSContext';

interface HeroProps {
  onShopNow: () => void;
  onExploreProducts?: () => void;
  onSelectCategory?: (category: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ onShopNow, onSelectCategory }) => {
  const { language } = useLanguage();
  const { siteContent } = useCMS();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const homeCms = siteContent?.home?.status === 'PUBLISHED' ? siteContent.home : null;

  // Slides matching the flagship homepage layout - Exclusively authentic SS OIL 3-Generations heritage
  const slides = [
    {
      id: '3-generations-heritage',
      bannerImage: '/banners/ssoil_3generations_hero_banner.jpg?v=3gen_3cans_panoramic_v6',
      headline: (
        <>
          {language === 'ta' ? (
            homeCms?.heroTamilTitle || (
              <>
                பாரம்பரிய வாகை மரச்செக்கு
                <br />
                தூய எண்ணெய்கள்
              </>
            )
          ) : (
            homeCms?.heroTitle || (
              <>
                Pure Mara Chekku
                <br />
                Cold-Pressed Oils
              </>
            )
          )}
        </>
      ),
      subheadline:
        language === 'ta'
          ? homeCms?.heroTamilSubtitle ||
            'எங்களின் நவீன, பயன்படுத்த எளிதான பேக்கேஜிங்கில் பாரம்பரிய எண்ணெய்களின் செழுமையை அனுபவியுங்கள்.'
          : homeCms?.heroSubtitle ||
            'Timeless Purity, Modern Convenience',
      buttonText:
        language === 'ta'
          ? homeCms?.buttonTamilText || 'இப்போதே வாங்க'
          : homeCms?.buttonText || 'SHOP NOW',
      category: 'all',
    },
  ];

  const handleNext = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const handlePrev = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  // Auto-slide every 5 seconds (5000ms)
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      handleNext();
    }, 5000);

    return () => clearInterval(timer);
  }, [handleNext, isPaused]);

  const activeSlide = slides[currentSlide];

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-[#0a1e12] text-white select-none w-full max-w-none p-0 m-0"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Full Width Hero Banner Viewport: Displays 100% FULL image without cutting heads or hiding logo */}
      <div className="relative w-full max-w-none overflow-hidden p-0 m-0 bg-[#0a1e12]">

        {/* Full-Width Foreground Banner Image - 100% Width & Auto-Height (Zero Cropping) */}
        {slides.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id}
              className={`w-full max-w-none transition-opacity duration-700 ease-in-out ${
                isActive ? 'block opacity-100' : 'hidden opacity-0'
              }`}
            >
              <img
                src={slide.bannerImage}
                alt={`SS OIL Hero Banner ${index + 1}`}
                className="w-full h-auto block pointer-events-none select-none max-w-none"
                style={{ width: '100%', height: 'auto', display: 'block' }}
                loading={index === 0 ? 'eager' : 'lazy'}
              />
            </div>
          );
        })}

        {/* Text Overlay - Clean, elegant title & Shop Now button */}
        <div className="absolute inset-0 z-20 max-w-7xl mx-auto h-full px-4 sm:px-8 lg:px-14 flex flex-col justify-end pb-4 sm:pb-6 md:pb-8 lg:pb-10 pointer-events-none">
          <div
            key={currentSlide}
            className="pointer-events-auto max-w-xs sm:max-w-md lg:max-w-lg space-y-1.5 sm:space-y-2 animate-fadeIn"
          >
            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  onShopNow();
                }}
                className="px-5 sm:px-7 py-2 sm:py-2.5 bg-[#f59e0b] hover:bg-[#fbbf24] active:bg-[#d97706] text-black font-extrabold text-xs sm:text-sm tracking-wider uppercase transition-all duration-150 shadow-xl cursor-pointer hover:scale-105 active:scale-95"
              >
                {activeSlide.buttonText}
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Controls (Only shown when multiple slides exist) */}
        {slides.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              aria-label="Previous Banner Slide"
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 text-white/80 hover:text-white p-1 sm:p-1.5 transition-all cursor-pointer hover:scale-110 focus:outline-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]"
            >
              <ChevronLeft className="w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8 stroke-[2.5]" />
            </button>

            <button
              onClick={handleNext}
              aria-label="Next Banner Slide"
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 text-white/80 hover:text-white p-1 sm:p-1.5 transition-all cursor-pointer hover:scale-110 focus:outline-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]"
            >
              <ChevronRight className="w-5 h-5 sm:w-7 sm:h-7 lg:w-8 lg:h-8 stroke-[2.5]" />
            </button>

            <div className="absolute bottom-2 sm:bottom-3 left-1/2 -translate-x-1/2 z-30 flex items-center space-x-1.5 sm:space-x-2">
              {slides.map((slide, idx) => (
                <button
                  key={slide.id}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 sm:h-2 transition-all duration-300 rounded-full cursor-pointer focus:outline-none ${
                    idx === currentSlide
                      ? 'w-6 sm:w-8 bg-[#f59e0b]'
                      : 'w-2 sm:w-2.5 bg-white/50 hover:bg-white/90 drop-shadow'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

