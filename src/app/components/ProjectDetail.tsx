import { ArrowLeft, Calendar, MapPin, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Navbar } from './Navbar';
import { ImageGalleryModal } from './ImageGalleryModal';
import { ImageCarousel } from './ImageCarousel';
import { useState } from 'react';
import { Toaster } from './ui/sonner';

interface ProjectDetailProps {
  project: {
    id: number;
    title: string;
    description: string;
    image: string;
    video?: string;
    category: string;
    year: string;
    location: string;
    duration: string;
    client: string;
    details: string;
    gallery: string[];
    features: string[];
    afterImages?: string[];
    beforeImages?: string[];
  };
  onBack: () => void;
}

export function ProjectDetail({ project, onBack }: ProjectDetailProps) {
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [currentGalleryType, setCurrentGalleryType] = useState<'before' | 'after' | undefined>(undefined);
  const [currentGallery, setCurrentGallery] = useState<string[]>([]);

  const openGallery = (index: number, galleryType?: 'before' | 'after') => {
    setCurrentImageIndex(index);
    setCurrentGalleryType(galleryType);
    
    let targetGallery: string[] = [];
    
    if (galleryType === 'before' && project.beforeImages && project.beforeImages.length > 0) {
      targetGallery = project.beforeImages;
    } else if (galleryType === 'after' && project.afterImages && project.afterImages.length > 0) {
      targetGallery = project.afterImages;
    } else if (project.gallery && project.gallery.length > 0) {
      targetGallery = project.gallery;
    }
    
    setCurrentGallery(targetGallery);
    setIsGalleryOpen(true);
  };

  const closeGallery = () => {
    setIsGalleryOpen(false);
  };

  const nextImage = () => {
    if (currentGallery.length > 0) {
      setCurrentImageIndex((prev) => (prev + 1) % currentGallery.length);
    }
  };

  const prevImage = () => {
    if (currentGallery.length > 0) {
      setCurrentImageIndex((prev) => (prev - 1 + currentGallery.length) % currentGallery.length);
    }
  };

  const goToImage = (index: number) => {
    setCurrentImageIndex(index);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar showBackButton={true} onBackClick={onBack} />

      {/* Hero del proyecto */}
      <section className="pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4">
          {/* Layout de dos columnas para todos los proyectos */}
          <div className="flex flex-col lg:flex-row items-center gap-10">
              {/* Columna izquierda: Título + Detalles */}
              <div className="flex flex-col gap-6 flex-1">
                {/* Título alineado a la izquierda */}
                <h1 className="font-[Italianno] text-5xl lg:text-7xl text-primary">
                  {project.title}
                </h1>
                
                {/* Detalles del proyecto */}
                <div className="bg-card border border-border rounded-lg p-8">
                  <h3 className="font-[Italianno] text-2xl text-primary mb-8 text-[36px]">Detalles del Proyecto</h3>
                  <div className="flex flex-col gap-6">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Calendar className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1 text-[12px]">Año</p>
                        <p className="font-medium text-foreground text-[14px]">{project.year}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <MapPin className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1 text-[12px]">Ubicación</p>
                        <p className="font-medium text-foreground text-[14px]">{project.location}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                        <Clock className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1 text-[12px]">Duración</p>
                        <p className="font-medium text-foreground text-[14px]">{project.duration}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Video a la derecha - más pequeño */}
              <div className="relative flex justify-center flex-shrink-0">
                {project.video ? (
                  <div className="rounded-lg overflow-hidden shadow-2xl max-w-xs w-full">
                    <video
                      controls
                      loop
                      playsInline
                      className="w-full h-auto"
                    >
                      <source src={project.video} type="video/mp4" />
                    </video>
                  </div>
                ) : (
                  <div className="aspect-[4/3] rounded-lg overflow-hidden shadow-2xl max-w-xs w-full">
                    <ImageWithFallback
                      src={project.image}
                      alt={project.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
        </div>
      </section>

      {/* Detalles del proyecto */}
      <section className="py-16 bg-card">
        <div className="max-w-7xl mx-auto px-4">
          <div>
            <h2 className="font-[Italianno] text-3xl text-primary mb-6 text-[36px]">Acerca del proyecto</h2>
            <div className="prose prose-lg max-w-none space-y-4">
              {project.details.split('\n\n').map((paragraph, index) => (
                <p key={index} className="text-foreground leading-relaxed">
                  {paragraph.trim()}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Galería */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-title text-4xl text-primary text-center mb-12">Galería del Proyecto</h2>
          
          <div className="space-y-16">
            {/* After Images Carousel */}
            {project.afterImages && project.afterImages.length > 0 && (
              <div>
                <ImageCarousel
                  title="Después"
                  images={project.afterImages}
                  onImageClick={(index) => openGallery(index, 'after')}
                />
              </div>
            )}
            
            {/* Before Images Carousel */}
            {project.beforeImages && project.beforeImages.length > 0 && (
              <div>
                <ImageCarousel
                  title="Antes"
                  images={project.beforeImages}
                  onImageClick={(index) => openGallery(index, 'before')}
                  hideTitle={project.id === 3}
                />
              </div>
            )}
            
            {/* Fallback to legacy gallery if no before/after images */}
            {(!project.afterImages && !project.beforeImages) && project.gallery && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {project.gallery.map((image, index) => (
                  <div 
                    key={index} 
                    className="relative aspect-[4/3] rounded-lg overflow-hidden shadow-lg hover:shadow-xl transition-shadow cursor-pointer group"
                    onClick={() => openGallery(index)}
                  >
                    <ImageWithFallback
                      src={image}
                      alt={`${project.title} - Imagen ${index + 1}`}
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
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Gallery Modal */}
          <ImageGalleryModal
            isOpen={isGalleryOpen}
            onClose={closeGallery}
            images={currentGallery}
            currentIndex={currentImageIndex}
            onNext={nextImage}
            onPrev={prevImage}
            onGoToImage={goToImage}
            projectTitle={project.title}
            galleryType={currentGalleryType}
          />
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-secondary">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-[Italianno] text-4xl text-primary mb-6 text-[48px]">
            ¿Te inspiró este proyecto?
          </h2>
          <p className="text-lg text-secondary-foreground mb-8 max-w-2xl mx-auto text-[16px]">
            Conversemos sobre cómo puedo ayudarte a crear el espacio de tus sueños con un diseño personalizado y elegante.
          </p>
          <Button
            onClick={() => {
              // First go back to home
              onBack();
              // Then scroll to calendar after a short delay
              setTimeout(() => {
                const element = document.getElementById('calendario');
                if (element) {
                  const navbarHeight = 80;
                  const elementPosition = element.offsetTop - navbarHeight;
                  window.scrollTo({
                    top: elementPosition,
                    behavior: 'smooth'
                  });
                }
              }, 100);
            }}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-body px-8 py-3"
          >
            Agendar Consulta Gratuita
          </Button>
        </div>
      </section>
      
      <Toaster 
        position="top-right"
        expand={false}
        richColors
        closeButton
      />
    </div>
  );
}