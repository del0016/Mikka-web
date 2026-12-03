import { AdminPanel } from './AdminPanel';
import { AdminLogin } from './AdminLogin';
import { useAdminAuth } from '../hooks/useAdminAuth';
import { toast } from 'sonner@2.0.3';

interface AdminPanelWithAuthProps {
  onBack: () => void;
}

export function AdminPanelWithAuth({ onBack }: AdminPanelWithAuthProps) {
  const { isAuthenticated, isLoading, login, logout } = useAdminAuth();

  const handleLogin = async (email: string, password: string) => {
    const result = await login(email, password);
    if (result.success) {
      toast.success('¡Bienvenida! Acceso autorizado al panel de administración.');
    }
    return result;
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Sesión cerrada correctamente.');
  };

  if (isLoading || !isAuthenticated) {
    return (
      <AdminLogin
        onLogin={handleLogin}
        onBack={onBack}
        isLoading={isLoading}
      />
    );
  }

  return (
    <AdminPanel
      onBack={onBack}
      onLogout={handleLogout}
    />
  );
}
