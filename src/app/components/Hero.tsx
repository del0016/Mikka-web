import { ImageWithFallback } from './figma/ImageWithFallback';
import { useState, useEffect, useRef } from 'react';

export function Hero() {
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Set a timeout to fallback to image if video takes too long
    timeoutRef.current = setTimeout(() => {
      if (!videoLoaded) {
        console.log('⏰ Video loading timeout, falling back to image');
        setVideoError(true);
      }
    }, 5000); // 5 second timeout

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [videoLoaded]);

  const handleVideoError = () => {
    console.log('❌ Video failed to load, showing fallback image');
    setVideoError(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  const handleVideoLoaded = () => {
    console.log('✅ Video loaded successfully');
    setVideoLoaded(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  return (
    <section id="inicio" className="relative h-screen flex items-end justify-start overflow-hidden">
      {/* Background container */}
      <div className="absolute inset-0 z-0 bg-neutral-900">
        {/* Video element - preload and show */}
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="w-full h-full object-cover"
          onLoadedData={handleVideoLoaded}
          onError={handleVideoError}
          onCanPlay={handleVideoLoaded}
          style={{ 
            opacity: videoLoaded ? 1 : 0,
            transition: 'opacity 0.5s ease-in-out'
          }}
        >
          <source src="https://hpokiqxxpjajosjzvrhi.supabase.co/storage/v1/object/public/video%20hero/IMG_7310.MP4" type="video/mp4" />
        </video>
        
        {/* Fallback image - only shows if video fails */}
        {videoError && (
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1558442069-3213d209b19f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbnRlcmlvciUyMGRlc2lnbiUyMHZpZGVvJTIwYmFja2dyb3VuZHxlbnwxfHx8fDE3NTgwNDMyMzV8MA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Interior design background"
            className="w-full h-full object-cover"
            style={{
              opacity: 1,
              transition: 'opacity 0.5s ease-in-out'
            }}
          />
        )}
        
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-black/20"></div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 text-left text-white px-4 md:px-8 lg:px-12 pb-8 md:pb-12 lg:pb-16 max-w-4xl">
        <blockquote className="font-[Italianno] text-[64px] mb-6 leading-tight font-normal not-italic">
          "Cada espacio, un reflejo de tu esencia"
        </blockquote>

      </div>
    </section>
  );
}