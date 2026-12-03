import { useState, useEffect } from 'react';
import { requireAdminToken } from '../utils/adminSession';
import { ArrowLeft, Calendar as CalendarIcon, Clock, User, Mail, Phone, MessageSquare, Search, Filter, RefreshCw, CheckCircle, XCircle, AlertCircle, Loader2, LogOut, Send, TestTube, Settings, Trash2 } from 'lucide-react';
import { EmailTestComponent } from './EmailTestComponent';
import { AvailabilityManager } from './AvailabilityManager';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { useAppointments } from '../hooks/useAppointments';
import { AppointmentStatusSelector } from './AppointmentStatusSelector';
import { toast } from 'sonner@2.0.3';

interface AdminPanelProps {
  onBack: () => void;
  onLogout: () => void;
}

interface AppointmentData {
  id: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: string;
  createdAt: string;
}

export function AdminPanel({ onBack, onLogout }: AdminPanelProps) {
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<AppointmentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resendingInvitation, setResendingInvitation] = useState<string | null>(null);
  const [deletingAppointment, setDeletingAppointment] = useState<string | null>(null);
  const [showEmailTest, setShowEmailTest] = useState(false);
  const [showAvailabilityManager, setShowAvailabilityManager] = useState(false);

  const { getAppointments, updateAppointmentStatus, resendCalendarInvitation, deleteAppointment } = useAppointments();

  const loadAppointments = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAppointments();
      
      // Remove duplicates by ID (extra safety check)
      const uniqueData = data.filter((appointment, index, self) => 
        index === self.findIndex(a => a.id === appointment.id)
      );
      
      // Sort by creation date (newest first)
      const sortedData = uniqueData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setAppointments(sortedData);
      setFilteredAppointments(sortedData);
      toast.success(`${sortedData.length} citas cargadas`);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar las citas';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (appointmentId: string, newStatus: string): Promise<boolean> => {
    try {
      const success = await updateAppointmentStatus(appointmentId, newStatus);
      if (success) {
        // Update local state immediately for better UX
        setAppointments(prev => prev.map(apt => 
          apt.id === appointmentId ? { ...apt, status: newStatus } : apt
        ));
        setFilteredAppointments(prev => prev.map(apt => 
          apt.id === appointmentId ? { ...apt, status: newStatus } : apt
        ));
        
        // Also update selected appointment if it's the one being updated
        if (selectedAppointment && selectedAppointment.id === appointmentId) {
          setSelectedAppointment(prev => prev ? { ...prev, status: newStatus } : null);
        }
        
        return true;
      }
      return false;
    } catch (err) {
      console.error('Error updating appointment status:', err);
      return false;
    }
  };

  const handleResendInvitation = async (appointmentId: string, appointmentName: string, appointmentEmail: string) => {
    setResendingInvitation(appointmentId);
    try {
      const result = await resendCalendarInvitation(appointmentId);
      if (result.success) {
        toast.success(`Invitación reenviada a ${appointmentEmail}`);
      } else {
        toast.error(`Error: ${result.message}`);
      }
    } catch (err) {
      toast.error('Error al reenviar la invitación');
      console.error('Error resending invitation:', err);
    } finally {
      setResendingInvitation(null);
    }
  };

  const handleDeleteAppointment = async (appointmentId: string, appointmentName: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar la cita de ${appointmentName}?`)) {
      return;
    }

    setDeletingAppointment(appointmentId);
    try {
      const result = await deleteAppointment(appointmentId);
      if (result.success) {
        toast.success(`Cita de ${appointmentName} eliminada correctamente`);
        // Remove from local state immediately
        setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
        setFilteredAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
        // If we're viewing this appointment, go back
        if (selectedAppointment && selectedAppointment.id === appointmentId) {
          setSelectedAppointment(null);
        }
      } else {
        toast.error(`Error: ${result.message}`);
      }
    } catch (err) {
      toast.error('Error al eliminar la cita');
      console.error('Error deleting appointment:', err);
    } finally {
      setDeletingAppointment(null);
    }
  };

  const handleCleanupTestData = async () => {
    setLoading(true);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-23fc2603/debug/cleanup-test-data`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${await requireAdminToken()}`,
          'Content-Type': 'application/json'
        }
      });

      const result = await response.json();
      
      if (result.success) {
        toast.success(result.message);
        // Reload appointments after cleanup
        await loadAppointments();
      } else {
        toast.error(`Error: ${result.error}`);
      }
    } catch (err) {
      console.error('Error cleaning up test data:', err);
      toast.error('Error al limpiar datos de prueba');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // Filter appointments based on search and filters
  useEffect(() => {
    let filtered = appointments;

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(appointment => 
        appointment.name.toLowerCase().includes(term) ||
        appointment.email.toLowerCase().includes(term) ||
        appointment.phone.includes(term) ||
        appointment.message.toLowerCase().includes(term)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(appointment => appointment.status === statusFilter);
    }

    // Date filter
    if (dateFilter !== 'all') {
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      
      if (dateFilter === 'today') {
        filtered = filtered.filter(appointment => appointment.date === todayStr);
      } else if (dateFilter === 'upcoming') {
        filtered = filtered.filter(appointment => appointment.date >= todayStr);
      } else if (dateFilter === 'past') {
        filtered = filtered.filter(appointment => appointment.date < todayStr);
      }
    }

    setFilteredAppointments(filtered);
  }, [appointments, searchTerm, statusFilter, dateFilter]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200"><AlertCircle className="w-3 h-3 mr-1" />Pendiente</Badge>;
      case 'confirmed':
        return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1" />Confirmada</Badge>;
      case 'completed':
        return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200"><CheckCircle className="w-3 h-3 mr-1" />Completada</Badge>;
      case 'cancelled':
        return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200"><XCircle className="w-3 h-3 mr-1" />Cancelada</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getAppointmentStats = () => {
    const total = appointments.length;
    const pending = appointments.filter(a => a.status === 'pending').length;
    const confirmed = appointments.filter(a => a.status === 'confirmed').length;
    const completed = appointments.filter(a => a.status === 'completed').length;
    const cancelled = appointments.filter(a => a.status === 'cancelled').length;
    
    const today = new Date().toISOString().split('T')[0];
    const upcoming = appointments.filter(a => a.date >= today).length;
    
    return { total, pending, confirmed, completed, cancelled, upcoming };
  };

  const stats = getAppointmentStats();

  if (showEmailTest) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto p-6">
          <Button 
            onClick={() => setShowEmailTest(false)}
            variant="ghost" 
            className="mb-6 font-body"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Panel
          </Button>
          <EmailTestComponent />
        </div>
      </div>
    );
  }

  if (showAvailabilityManager) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto p-6">
          <Button 
            onClick={() => setShowAvailabilityManager(false)}
            variant="ghost" 
            className="mb-6 font-body"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Panel
          </Button>
          <AvailabilityManager />
        </div>
      </div>
    );
  }

  if (selectedAppointment) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto p-6">
          <Button 
            onClick={() => setSelectedAppointment(null)}
            variant="ghost" 
            className="mb-6 font-body"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a la lista
          </Button>

          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="font-title text-3xl text-primary">
                    Detalle de Cita
                  </CardTitle>
                  <p className="font-body text-muted-foreground mt-2">
                    Creada el {formatDateTime(selectedAppointment.createdAt)}
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-3">
                  <AppointmentStatusSelector
                    appointmentId={selectedAppointment.id}
                    currentStatus={selectedAppointment.status}
                    appointmentName={selectedAppointment.name}
                    onStatusUpdate={handleStatusUpdate}
                    variant="dropdown"
                  />
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => handleResendInvitation(
                        selectedAppointment.id, 
                        selectedAppointment.name, 
                        selectedAppointment.email
                      )}
                      disabled={resendingInvitation === selectedAppointment.id}
                      variant="outline"
                      size="sm"
                      className="font-body text-green-600 border-green-200 hover:bg-green-50"
                    >
                      {resendingInvitation === selectedAppointment.id ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4 mr-2" />
                      )}
                      Reenviar Invitación
                    </Button>
                    <Button
                      onClick={() => handleDeleteAppointment(selectedAppointment.id, selectedAppointment.name)}
                      disabled={deletingAppointment === selectedAppointment.id}
                      variant="outline"
                      size="sm"
                      className="font-body text-red-600 border-red-200 hover:bg-red-50"
                    >
                      {deletingAppointment === selectedAppointment.id ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4 mr-2" />
                      )}
                      Eliminar
                    </Button>
                    <Button
                      onClick={loadAppointments}
                      variant="outline"
                      size="sm"
                      className="font-body"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Actualizar
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label className="font-body flex items-center text-primary mb-2">
                      <CalendarIcon className="w-4 h-4 mr-2" />
                      Fecha y Hora
                    </Label>
                    <div className="font-body text-lg">
                      {formatDate(selectedAppointment.date)}
                    </div>
                    <div className="font-body text-lg font-medium text-primary">
                      {selectedAppointment.time}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="font-body flex items-center text-primary mb-2">
                      <User className="w-4 h-4 mr-2" />
                      Cliente
                    </Label>
                    <div className="font-body text-lg font-medium">
                      {selectedAppointment.name}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="font-body flex items-center text-primary mb-2">
                      <Mail className="w-4 h-4 mr-2" />
                      Email
                    </Label>
                    <div className="font-body">
                      <a 
                        href={`mailto:${selectedAppointment.email}`}
                        className="text-primary hover:underline"
                      >
                        {selectedAppointment.email}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label className="font-body flex items-center text-primary mb-2">
                      <Phone className="w-4 h-4 mr-2" />
                      Teléfono
                    </Label>
                    <div className="font-body">
                      <a 
                        href={`tel:${selectedAppointment.phone}`}
                        className="text-primary hover:underline"
                      >
                        {selectedAppointment.phone}
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {selectedAppointment.message && (
                <div>
                  <Label className="font-body flex items-center text-primary mb-2">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Mensaje del Proyecto
                  </Label>
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="font-body whitespace-pre-wrap">
                      {selectedAppointment.message}
                    </p>
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-border">
                <div className="text-sm text-muted-foreground font-body">
                  <strong>ID de Cita:</strong> {selectedAppointment.id}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <Button 
            onClick={onBack}
            variant="ghost" 
            className="mb-4 font-body"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver al Portfolio
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-title text-4xl text-primary">
                Panel de Administración
              </h1>
              <p className="font-body text-muted-foreground mt-2">
                Gestiona todas las citas agendadas
              </p>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button 
                onClick={() => setShowAvailabilityManager(true)}
                variant="outline"
                className="font-body text-green-600 border-green-200 hover:bg-green-50"
              >
                <Settings className="w-4 h-4 mr-2" />
                Gestionar Horarios
              </Button>
              
              <Button 
                onClick={() => setShowEmailTest(true)}
                variant="outline"
                className="font-body text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <TestTube className="w-4 h-4 mr-2" />
                Probar Email
              </Button>
              
              <Button 
                onClick={handleCleanupTestData}
                variant="outline"
                className="font-body text-orange-600 border-orange-200 hover:bg-orange-50"
                disabled={loading}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Limpiar Datos
              </Button>
              
              <Button 
                onClick={loadAppointments}
                disabled={loading}
                className="font-body"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Actualizar
              </Button>
              
              <Button 
                onClick={onLogout}
                variant="outline"
                className="font-body text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-8">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-title text-2xl text-primary">{stats.total}</div>
              <div className="font-body text-sm text-muted-foreground">Total</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-title text-2xl text-yellow-600">{stats.pending}</div>
              <div className="font-body text-sm text-muted-foreground">Pendientes</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-title text-2xl text-green-600">{stats.confirmed}</div>
              <div className="font-body text-sm text-muted-foreground">Confirmadas</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-title text-2xl text-blue-600">{stats.completed}</div>
              <div className="font-body text-sm text-muted-foreground">Completadas</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-title text-2xl text-red-600">{stats.cancelled}</div>
              <div className="font-body text-sm text-muted-foreground">Canceladas</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="font-title text-2xl text-purple-600">{stats.upcoming}</div>
              <div className="font-body text-sm text-muted-foreground">Próximas</div>
            </CardContent>
          </Card>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="search" className="font-body mb-2 block">Buscar</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Nombre, email, teléfono..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 font-body"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="status" className="font-body mb-2 block">Estado</Label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="font-body">
                    <SelectValue placeholder="Filtrar por estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos los estados</SelectItem>
                    <SelectItem value="pending">Pendiente</SelectItem>
                    <SelectItem value="confirmed">Confirmada</SelectItem>
                    <SelectItem value="completed">Completada</SelectItem>
                    <SelectItem value="cancelled">Cancelada</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="date" className="font-body mb-2 block">Fecha</Label>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="font-body">
                    <SelectValue placeholder="Filtrar por fecha" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas las fechas</SelectItem>
                    <SelectItem value="today">Hoy</SelectItem>
                    <SelectItem value="upcoming">Próximas</SelectItem>
                    <SelectItem value="past">Pasadas</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm('');
                    setStatusFilter('all');
                    setDateFilter('all');
                  }}
                  className="font-body"
                >
                  <Filter className="w-4 h-4 mr-2" />
                  Limpiar Filtros
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appointments List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <span className="ml-2 font-body text-muted-foreground">Cargando citas...</span>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <CalendarIcon className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="font-body text-lg text-muted-foreground">
                {appointments.length === 0 ? 'No hay citas agendadas aún' : 'No se encontraron citas con los filtros aplicados'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <p className="font-body text-muted-foreground">
              Mostrando {filteredAppointments.length} de {appointments.length} citas
            </p>
            
            {filteredAppointments.map((appointment, index) => (
              <Card key={`${appointment.id}-${index}`} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div 
                      className="flex items-center space-x-4 flex-1 cursor-pointer"
                      onClick={() => setSelectedAppointment(appointment)}
                    >
                      <div className="flex flex-col">
                        <h3 className="font-title text-xl text-primary">
                          {appointment.name}
                        </h3>
                        <p className="font-body text-muted-foreground">
                          {formatDateTime(appointment.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3" onClick={(e) => e.stopPropagation()}>
                      <Button
                        onClick={() => handleResendInvitation(appointment.id, appointment.name, appointment.email)}
                        disabled={resendingInvitation === appointment.id}
                        variant="outline"
                        size="sm"
                        className="font-body text-green-600 border-green-200 hover:bg-green-50"
                        title="Reenviar invitación de calendario"
                      >
                        {resendingInvitation === appointment.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        onClick={() => handleDeleteAppointment(appointment.id, appointment.name)}
                        disabled={deletingAppointment === appointment.id}
                        variant="outline"
                        size="sm"
                        className="font-body text-red-600 border-red-200 hover:bg-red-50"
                        title="Eliminar cita"
                      >
                        {deletingAppointment === appointment.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </Button>
                      <AppointmentStatusSelector
                        appointmentId={appointment.id}
                        currentStatus={appointment.status}
                        appointmentName={appointment.name}
                        onStatusUpdate={handleStatusUpdate}
                        variant="inline"
                      />
                    </div>
                  </div>

                  <div 
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 cursor-pointer"
                    onClick={() => setSelectedAppointment(appointment)}
                  >
                    <div className="flex items-center">
                      <CalendarIcon className="w-4 h-4 text-primary mr-2" />
                      <span className="font-body">
                        {formatDate(appointment.date)}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 text-primary mr-2" />
                      <span className="font-body font-medium">
                        {appointment.time}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 text-primary mr-2" />
                      <span className="font-body">
                        {appointment.email}
                      </span>
                    </div>
                  </div>

                  {appointment.message && (
                    <div 
                      className="bg-muted p-3 rounded-md cursor-pointer"
                      onClick={() => setSelectedAppointment(appointment)}
                    >
                      <p className="font-body text-sm line-clamp-2">
                        {appointment.message}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}