import image_d455532e1e40208329fe566bd99a516e1772d4aa from 'figma:asset/d455532e1e40208329fe566bd99a516e1772d4aa.png'
import image_f344298932137434a78ff73262ccb20b1b11b400 from 'figma:asset/f344298932137434a78ff73262ccb20b1b11b400.png'
import image_db660b5ab62f066f95eebac4436ec08f2b8a396a from 'figma:asset/db660b5ab62f066f95eebac4436ec08f2b8a396a.png';
import { ImageWithFallback } from './figma/ImageWithFallback';

export function About() {
  return (
    <section id="sobre-mi" className="py-20 px-4 bg-card">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="font-[Italianno] text-6xl text-primary mb-8">Sobre mí</h2>
            <div className="space-y-6 font-body text-foreground">
              <p className="text-lg leading-relaxed">
                Soy Micaela Visconti, Licenciada en Diseño de Interiores, graduada en la Universidad Argentina de la Empresa en el año 2022.
              </p>
              <p className="text-lg leading-relaxed">
                Lo que me motivó a introducirme en el mundo del diseño de interiores fue la capacidad de los espacios para influir en las emociones y experiencias de las personas.
              </p>
              <p className="text-lg leading-relaxed">
                Mi objetivo como diseñadora es crear ambientes que no solo sean visualmente agradables, sino también funcionales y significativos para quienes los habiten.
              </p>
            </div>
          </div>
          
          <div className="relative flex justify-center">
            <div className="relative overflow-hidden rounded-lg shadow-xl w-[80%]">
              <ImageWithFallback
                src={image_d455532e1e40208329fe566bd99a516e1772d4aa}
                alt="Micaela Visconti - Diseñadora de interiores"
                className="w-full h-auto object-contain m-[0px]"
              />
            </div>
            {/* Decorative element */}
            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-accent rounded-full opacity-80"></div>
          </div>
        </div>
      </div>
    </section>
  );
}