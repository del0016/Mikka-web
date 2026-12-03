import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface ImageCarouselProps {
  title: string;
  images: string[];
  onImageClick: (index: number) => void;
  className?: string;
  hideTitle?: boolean;
}

export function ImageCarousel({ title, images, onImageClick, className = '', hideTitle = false }: ImageCarouselProps) {
  const [currentStartIndex, setCurrentStartIndex] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);

  // Adjust items per view based on screen size
  useEffect(() => {
    const updateItemsPerView = () => {
      if (typeof window === 'undefined') return;
      
      if (window.innerWidth < 640) {
        setItemsPerView(1); // Mobile: 1 item
      } else if (window.innerWidth < 1024) {
        setItemsPerView(2); // Tablet: 2 items  
      } else {
        setItemsPerView(3); // Desktop: 3 items
      }
    };

    updateItemsPerView();
    
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', updateItemsPerView);
      return () => window.removeEventListener('resize', updateItemsPerView);
    }
  }, []);
  
  const canGoPrev = currentStartIndex > 0;
  const canGoNext = currentStartIndex + itemsPerView < images.length;
  
  const goToPrev = () => {
    if (canGoPrev) {
      setCurrentStartIndex(prev => Math.max(0, prev - 1));
    }
  };
  
  const goToNext = () => {
    if (canGoNext) {
      setCurrentStartIndex(prev => Math.min(images.length - itemsPerView, prev + 1));
    }
  };
  
  // Ensure we have valid images array
  if (!images || images.length === 0) {
    return (
      <div className={`space-y-6 ${className}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-title text-3xl text-primary">{title}</h3>
        </div>
        <div className="text-center text-muted-foreground">
          No hay imágenes disponibles
        </div>
      </div>
    );
  }

  const visibleImages = images.slice(currentStartIndex, currentStartIndex + itemsPerView);
  
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Title */}
      {!hideTitle && (
        <div className="flex items-center justify-between">
          <h3 className="font-[Italianno] text-3xl text-primary text-[36px]">{title}</h3>
          <div className="flex items-center space-x-2">

            <div className="flex space-x-1">
              <Button
                variant="outline"
                size="sm"
                onClick={goToPrev}
                disabled={!canGoPrev}
                className="h-8 w-8 p-0"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={goToNext}
                disabled={!canGoNext}
                className="h-8 w-8 p-0"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Navigation controls when title is hidden */}
      {hideTitle && (
        <div className="flex justify-end">
          <div className="flex space-x-1">
            <Button
              variant="outline"
              size="sm"
              onClick={goToPrev}
              disabled={!canGoPrev}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goToNext}
              disabled={!canGoNext}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
      
      {/* Images Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleImages.map((image, index) => {
          const actualIndex = currentStartIndex + index;
          return (
            <div
              key={actualIndex}
              className="relative aspect-[4/3] rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-all cursor-pointer group"
              onClick={() => onImageClick(actualIndex)}
            >
              <ImageWithFallback
                src={image}
                alt={`${title} - Imagen ${actualIndex + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              
              {/* Overlay indicator */}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <svg className="w-6 h-6 text-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                  </svg>
                </div>
              </div>
              
              {/* Image number indicator */}

            </div>
          );
        })}
      </div>
      
      {/* Dots indicator */}
      <div className="flex justify-center space-x-2">
        {Array.from({ length: Math.ceil(images.length / itemsPerView) }, (_, pageIndex) => {
          const isActive = Math.floor(currentStartIndex / itemsPerView) === pageIndex;
          return (
            <button
              key={pageIndex}
              onClick={() => setCurrentStartIndex(pageIndex * itemsPerView)}
              className={`w-2 h-2 rounded-full transition-colors ${
                isActive ? 'bg-primary' : 'bg-muted-foreground/30'
              }`}
              aria-label={`Ir a página ${pageIndex + 1}`}
            />
          );
        })}
      </div>
    </div>
  );
}