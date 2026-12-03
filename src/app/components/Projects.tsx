import { ImageWithFallback } from './figma/ImageWithFallback';
import { ArrowRight } from 'lucide-react';
import { projectsData } from '../data/projects';

interface ProjectsProps {
  onProjectClick?: (projectId: number) => void;
}

export function Projects({ onProjectClick }: ProjectsProps) {
  const handleProjectClick = (projectId: number) => {
    if (onProjectClick) {
      onProjectClick(projectId);
    }
  };

  return (
    <section id="proyectos" className="py-20 px-4 bg-card">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-[Italianno] text-6xl text-primary mb-4">Proyectos</h2>

        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {projectsData.map((project) => (
            <div 
              key={project.id}
              className="group cursor-pointer"
              onClick={() => handleProjectClick(project.id)}
            >
              <div className="relative overflow-hidden rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group-hover:-translate-y-2">
                <ImageWithFallback
                  src={project.image}
                  alt={project.title}
                  className="w-full h-80 object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"></div>
                
                {/* Overlay content */}
                <div className="absolute bottom-0 left-0 right-0 p-6 text-white">

                  <h3 className="font-[Italianno] text-3xl mb-3 text-[32px]">{project.title}</h3>

                  
                  <div className="flex items-center text-accent group-hover:text-white transition-colors">
                    <span className="font-body text-sm mr-2">Ver proyecto</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}