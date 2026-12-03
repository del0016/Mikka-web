import { useState } from 'react';

export type NavigationState = 
  | { page: 'home' }
  | { page: 'project-detail', projectId: number }
  | { page: 'admin' };

export function useNavigation() {
  const [navigationState, setNavigationState] = useState<NavigationState>({ page: 'home' });

  const navigateToHome = () => {
    setNavigationState({ page: 'home' });
  };

  const navigateToProjects = () => {
    setNavigationState({ page: 'home' });
    // Scroll to projects section after navigation
    setTimeout(() => {
      const element = document.getElementById('proyectos');
      if (element) {
        const navbarHeight = 80;
        const elementPosition = element.offsetTop - navbarHeight;
        window.scrollTo({
          top: elementPosition,
          behavior: 'smooth'
        });
      }
    }, 100);
  };

  const navigateToProject = (projectId: number) => {
    setNavigationState({ page: 'project-detail', projectId });
    // Scroll to top when navigating to project detail
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToAdmin = () => {
    setNavigationState({ page: 'admin' });
    // Scroll to top when navigating to admin
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return {
    navigationState,
    navigateToHome,
    navigateToProjects,
    navigateToProject,
    navigateToAdmin
  };
}