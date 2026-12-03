import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Services } from './components/Services';
import { Projects } from './components/Projects';
import { Calendar } from './components/Calendar';
import { ProjectDetail } from './components/ProjectDetail';
import { AdminPanelWithAuth } from './components/AdminPanelWithAuth';
import { useNavigation } from './hooks/useNavigation';
import { useAdminAccess } from './hooks/useAdminAccess';
import { projectsData } from './data/projects';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const { navigationState, navigateToHome, navigateToProjects, navigateToProject, navigateToAdmin } = useNavigation();
  
  // Admin keyboard shortcut (Ctrl+Alt+A) - only when not on admin page
  useAdminAccess({ 
    onAdminAccess: navigateToAdmin, 
    isAdminPage: navigationState.page === 'admin' 
  });

  if (navigationState.page === 'project-detail') {
    const project = projectsData.find(p => p.id === navigationState.projectId);
    if (project) {
      return <ProjectDetail project={project} onBack={navigateToProjects} />;
    }
  }

  if (navigationState.page === 'admin') {
    return <AdminPanelWithAuth onBack={navigateToHome} />;
  }

  return (
    <div className="min-h-screen">
      <Navbar onAdminClick={navigateToAdmin} />
      <Hero />
      <About />
      <Services />
      <Projects onProjectClick={navigateToProject} />
      <Calendar />
      
      {/* Footer with discrete admin access */}
      <footer className="bg-card border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="font-body text-muted-foreground">
            © 2025 MIKKA Diseño de Interiores. Todos los derechos reservados.
          </p>
          <button
            onClick={navigateToAdmin}
            className="mt-2 text-xs text-muted-foreground/50 hover:text-primary transition-colors cursor-pointer font-body"
            title="Panel de Administración"
          >
            Admin
          </button>
        </div>
      </footer>
      
      <Toaster 
        position="top-right"
        expand={false}
        richColors
        closeButton
      />
    </div>
  );
}