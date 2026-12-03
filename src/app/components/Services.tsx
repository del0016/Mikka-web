import { Layout, ClipboardCheck, Sofa, MoreHorizontal } from 'lucide-react';
import { useState } from 'react';

export function Services() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const services = [
    {
      icon: Layout,
      title: "Asesoría de diseño de interior",
      description: "Una guía personalizada para quienes buscan orientación o ideas para transformar un espacio. Durante la asesoría, evaluamos el ambiente y sus posibilidades para que recibas ideas concretas que se ajusten a tus necesidades y estilo personal. Abarcamos la distribución, paleta de colores, mobiliario, iluminación y detalles decorativos para que puedas llevar a cabo el cambio con seguridad."
    },
    {
      icon: ClipboardCheck,
      title: "Asesoría integral de diseño de interior",
      description: "Un servicio pensado para acompañar el proceso de transformación de uno o varios espacios. Comenzamos con un análisis profundo para comprender características y necesidades, y continuamos con propuestas de diseño personalizadas. Incluye la selección cuidada de materiales, mobiliario, paleta de colores, iluminación y detalles, con una visión que equilibre estilo, funcionalidad y calidez. La ejecución de obra puede estar incluida o no."
    },
    {
      icon: Sofa,
      title: "Diseño de mobiliario",
      description: "Creación de piezas únicas, pensadas a medida para cada espacio, estilo y necesidad. El servicio incluye el desarrollo del concepto y planos técnicos para su fabricación, que puede realizarse dentro del mismo proceso o por cuenta del cliente."
    }
  ];

  return (
    <section id="servicios" className="py-20 px-4 bg-secondary">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-[Italianno] text-6xl text-primary mb-4">Servicios</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {services.map((service, index) => (
            <div 
              key={index}
              className="bg-card p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-[1500ms] ease-in-out flex flex-col relative cursor-pointer"
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className="text-center flex flex-col">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary rounded-full mb-4 mx-auto">
                  <service.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-[Italianno] text-primary mb-4 leading-tight text-[29px]">{service.title}</h3>
                
                {/* Contenedor del texto expansible */}
                <div className="relative mb-3 overflow-hidden">
                  <p className={`font-body text-foreground leading-relaxed text-sm text-justify transition-all duration-[2000ms] ease-in-out ${
                    hoveredCard === index 
                      ? 'max-h-[500px] opacity-100' 
                      : 'max-h-[6rem] opacity-90'
                  }`}
                  style={{
                    display: '-webkit-box',
                    WebkitLineClamp: hoveredCard === index ? 'unset' : 4,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}>
                    {service.description}
                  </p>
                </div>
                
                {/* Indicador de hover para mostrar interactividad */}
                <div className={`text-xs text-muted-foreground transition-opacity duration-[1500ms] ease-in-out ${
                  hoveredCard === index ? 'opacity-0' : 'opacity-60'
                }`}>
                  Pasar el cursor para ver más
                </div>
              </div>
              

            </div>
          ))}
        </div>
      </div>
    </section>
  );
}