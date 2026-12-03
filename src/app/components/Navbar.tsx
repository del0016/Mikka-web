import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Menu, X, ArrowLeft } from 'lucide-react';
import logoBlack from 'figma:asset/ff02281c6b00e6300f7e58f91774f1c9a9f1a6ec.png';

interface NavbarProps {
  showBackButton?: boolean;
  onBackClick?: () => void;
  onAdminClick?: () => void;
}

export function Navbar({ showBackButton = false, onBackClick, onAdminClick }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { id: 'sobre-mi', label: 'Sobre mí' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'proyectos', label: 'Proyectos' }
  ];

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 50);

      // Cerrar menú móvil al hacer scroll
      if (isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }

      // Detectar sección activa solo si no estamos en una página de detalle
      if (!showBackButton) {
        const sections = ['sobre-mi', 'servicios', 'proyectos', 'calendario'];
        let currentSection = '';

        // Si estamos en la parte superior (hero), no marcar ninguna sección
        if (scrollTop > 300) {
          for (const section of sections) {
            const element = document.getElementById(section);
            if (element) {
              const rect = element.getBoundingClientRect();
              if (rect.top <= 100 && rect.bottom >= 100) {
                currentSection = section;
                break;
              }
            }
          }
        }
        
        setActiveSection(currentSection);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMobileMenuOpen, showBackButton]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const navbarHeight = 80;
      const elementPosition = element.offsetTop - navbarHeight;
      
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
      setIsMobileMenuOpen(false);
    }
  };

  const scrollToCalendar = () => {
    const element = document.getElementById('calendario');
    if (element) {
      const navbarHeight = 80;
      const elementPosition = element.offsetTop - navbarHeight;
      
      window.scrollTo({
        top: elementPosition,
        behavior: 'smooth'
      });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled || showBackButton
        ? 'bg-card/95 backdrop-blur-md shadow-lg border-b border-border' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          {/* Logo - usando solo texto por ahora */}
          <div 
            className="cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => {
              if (showBackButton && onBackClick) {
                onBackClick();
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          >
            <img
              src={isScrolled || showBackButton 
                ? logoBlack
                : "https://hpokiqxxpjajosjzvrhi.supabase.co/storage/v1/object/sign/public-assets/WhatsApp%20Image%202025-09-16%20at%2019.10.16%201.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9mZGU5ZTc1YS0xODdiLTQwNWQtYTNmNi1jOWNmMmI2M2I3NTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwdWJsaWMtYXNzZXRzL1doYXRzQXBwIEltYWdlIDIwMjUtMDktMTYgYXQgMTkuMTAuMTYgMS5wbmciLCJpYXQiOjE3NzMxNjk4ODcsImV4cCI6MzUwMTE2OTg4N30.ubgbCEm5hQNs4XqbGvTFXqIScRDeQh7HIcSzHHuuMEE"
              }
              alt="MIKKA - Diseño de Interiores"
              className="h-12 w-auto transition-opacity duration-300"
            />
          </div>

          {/* Menu items o botón de regreso */}
          {showBackButton ? (
            <div className="hidden md:flex items-center">
              <Button
                variant="ghost"
                onClick={onBackClick}
                className="flex items-center gap-2 hover:bg-secondary text-foreground"
              >
                <ArrowLeft className="w-4 h-4" />
                Volver a Proyectos
              </Button>
            </div>
          ) : (
            <div className="hidden md:flex items-center space-x-8">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`font-body text-sm tracking-wide transition-all duration-200 hover:text-primary relative ${
                    activeSection === item.id 
                      ? 'text-primary' 
                      : isScrolled 
                        ? 'text-foreground' 
                        : 'text-white'
                  }`}
                >
                  {item.label}
                  {activeSection === item.id && (
                    <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary rounded-full"></div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* CTA Button */}
          <Button
            onClick={() => {
              if (showBackButton && onBackClick) {
                onBackClick();
                // Scroll to calendar after navigation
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
              } else {
                scrollToCalendar();
              }
            }}
            className={`font-body transition-all duration-200 ${
              isScrolled || showBackButton
                ? 'bg-primary hover:bg-primary/90 text-primary-foreground'
                : 'bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white border border-white/20'
            }`}
          >
            Agendar Consulta
          </Button>

          {/* Mobile menu button */}
          <button 
            className="md:hidden p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className={`w-6 h-6 ${isScrolled || showBackButton ? 'text-foreground' : 'text-white'}`} />
            ) : (
              <Menu className={`w-6 h-6 ${isScrolled || showBackButton ? 'text-foreground' : 'text-white'}`} />
            )}
          </button>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-card/95 backdrop-blur-md border-b border-border shadow-lg">
            <div className="px-4 py-6 space-y-4">
              {showBackButton ? (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onBackClick?.();
                  }}
                  className="flex items-center gap-2 hover:bg-secondary text-foreground w-full justify-start"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Volver a Proyectos
                </Button>
              ) : (
                <>
                  {menuItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => scrollToSection(item.id)}
                      className={`block w-full text-left font-body text-lg py-2 transition-colors hover:text-primary ${
                        activeSection === item.id ? 'text-primary' : 'text-foreground'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </>
              )}
              <Button
                onClick={() => {
                  if (showBackButton && onBackClick) {
                    onBackClick();
                    // Scroll to calendar after navigation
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
                  } else {
                    scrollToCalendar();
                  }
                  setIsMobileMenuOpen(false);
                }}
                className="w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground font-body"
              >
                Agendar Consulta
              </Button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}