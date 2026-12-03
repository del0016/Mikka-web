import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Clock, User, Mail, Phone, CheckCircle, AlertCircle, Loader2, Wifi, WifiOff } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { useAppointments } from '../hooks/useAppointments';
import { useOfflineAppointments } from '../hooks/useOfflineAppointments';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function Calendar() {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [validationErrors, setValidationErrors] = useState({
    email: '',
    phone: ''
  });
  const [unavailableSlots, setUnavailableSlots] = useState<Set<string>>(new Set());
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [serverStatus, setServerStatus] = useState<'checking' | 'online' | 'offline'>('online');

  const { createAppointment, checkAvailability, loading, error } = useAppointments();
  const { saveOfflineAppointment } = useOfflineAppointments();

  // Test server connectivity on component mount - but don't block the UI
  useEffect(() => {
    const testServer = async () => {
      try {
        const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-23fc2603`;
        
        const response = await fetch(`${baseUrl}/health`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        });
        
        if (response.ok) {
          setServerStatus('online');
          setIsOfflineMode(false);
        } else {
          console.warn(`Server health check failed with status: ${response.status}`);
          setServerStatus('offline');
          setIsOfflineMode(true);
        }
      } catch (error) {
        console.warn('Server connectivity test failed:', error);
        setServerStatus('offline');
        setIsOfflineMode(true);
      }
    };

    // Test server but don't block the interface
    testServer();
  }, []);

  // Generate available dates (next 2 weeks, excluding weekends by default - this can be overridden by backend)
  const generateAvailableDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 1; i <= 14; i++) {
      const date = new Date();
      date.setDate(today.getDate() + i);
      
      // Include all days - the backend will filter based on configuration
      dates.push(date.toISOString().split('T')[0]);
    }
    
    return dates;
  };

  const availableDates = generateAvailableDates();

  // Load available time slots for selected date
  const loadAvailableTimeSlots = async (date: string) => {
    if (isOfflineMode) {
      // Default time slots when offline
      const defaultSlots = [
        '09:00', '10:30', '12:00', '14:00', '15:30', '17:00'
      ];
      setAvailableTimeSlots(defaultSlots);
      return;
    }

    try {
      const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-23fc2603`;
      const response = await fetch(`${baseUrl}/available-slots/${date}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAvailableTimeSlots(data.timeSlots || []);
        console.log(`Loaded ${data.timeSlots?.length || 0} available slots for ${date}:`, data.timeSlots);
      } else {
        console.warn(`Failed to load time slots for ${date}, using defaults`);
        // Fallback to default slots
        const defaultSlots = [
          '09:00', '10:30', '12:00', '14:00', '15:30', '17:00'
        ];
        setAvailableTimeSlots(defaultSlots);
      }
    } catch (error) {
      console.warn('Error loading available time slots:', error);
      // Fallback to default slots
      const defaultSlots = [
        '09:00', '10:30', '12:00', '14:00', '15:30', '17:00'
      ];
      setAvailableTimeSlots(defaultSlots);
    }
  };

  // Load available time slots and check availability for selected date when it changes
  useEffect(() => {
    if (selectedDate) {
      // Clear previous unavailable slots
      setUnavailableSlots(new Set());
      setSelectedTime(''); // Clear selected time when date changes
      
      // Load available time slots for this date
      loadAvailableTimeSlots(selectedDate);
      
      // Add a small delay to avoid rapid-fire requests
      const timeoutId = setTimeout(() => {
        if (!isOfflineMode) {
          checkDateAvailability();
        }
      }, 300);
      
      return () => clearTimeout(timeoutId);
    }
  }, [selectedDate, isOfflineMode]);

  const checkDateAvailability = async () => {
    if (!selectedDate || isOfflineMode || availableTimeSlots.length === 0) return;
    
    try {
      const unavailable = new Set<string>();
      
      // Check availability for each available time slot
      const availabilityPromises = availableTimeSlots.map(async (time) => {
        try {
          const isAvailable = await checkAvailability(selectedDate, time);
          return { time, isAvailable };
        } catch (error) {
          console.warn(`Failed to check availability for ${time}:`, error);
          return { time, isAvailable: true }; // Assume available if check fails
        }
      });

      const results = await Promise.allSettled(availabilityPromises);
      
      results.forEach((result) => {
        if (result.status === 'fulfilled' && !result.value.isAvailable) {
          unavailable.add(result.value.time);
        }
      });
      
      setUnavailableSlots(unavailable);
    } catch (error) {
      console.warn('Failed to check date availability:', error);
      // Don't switch to offline mode just because availability check failed
      setUnavailableSlots(new Set()); // Clear any unavailable slots
    }
  };

  // Re-check availability when availableTimeSlots change
  useEffect(() => {
    if (selectedDate && !isOfflineMode && availableTimeSlots.length > 0) {
      checkDateAvailability();
    }
  }, [availableTimeSlots]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTime) {
      toast.error('Por favor selecciona fecha y hora');
      return;
    }

    // Validar formato de email y teléfono antes de enviar
    const emailError = validateEmail(formData.email);
    const phoneError = validatePhone(formData.phone);
    
    if (emailError || phoneError) {
      setValidationErrors({
        email: emailError,
        phone: phoneError
      });
      toast.error('Por favor corrige los errores en el formulario');
      return;
    }

    // In offline mode, save locally and show a different message
    if (isOfflineMode) {
      const offlineAppointment = saveOfflineAppointment({
        date: selectedDate,
        time: selectedTime,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message
      });

      if (offlineAppointment) {
        toast.success('¡Solicitud guardada! Como no hay conexión con el servidor, te contactaré por email para confirmar tu cita.');
        
        // Show success but mention offline mode
        setIsSuccess(true);
        
        // Reset form
        setSelectedDate('');
        setSelectedTime('');
        setFormData({ name: '', email: '', phone: '', message: '' });
        setValidationErrors({ email: '', phone: '' });
        
        // Hide success message after 7 seconds
        setTimeout(() => setIsSuccess(false), 7000);
      } else {
        toast.error('Error al guardar la solicitud. Por favor, anota tus datos y contáctame directamente.');
      }
      return;
    }

    // Check availability one more time if online
    if (!isOfflineMode) {
      try {
        const isAvailable = await checkAvailability(selectedDate, selectedTime);
        if (!isAvailable) {
          toast.error('Este horario ya no está disponible. Por favor selecciona otro.');
          setUnavailableSlots(prev => new Set([...prev, selectedTime]));
          setSelectedTime('');
          return;
        }
      } catch (error) {
        console.warn('Final availability check failed, proceeding with appointment creation:', error);
        // Continue with appointment creation even if final check fails
      }
    }

    const appointmentData = {
      date: selectedDate,
      time: selectedTime,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      message: formData.message
    };

    const appointment = await createAppointment(appointmentData);
    
    if (appointment) {
      setIsSuccess(true);
      toast.success('¡Cita agendada exitosamente! Hemos enviado una invitación de Google Calendar a tu email.');
      
      // Reset form
      setSelectedDate('');
      setSelectedTime('');
      setFormData({ name: '', email: '', phone: '', message: '' });
      
      // Hide success message after 5 seconds
      setTimeout(() => setIsSuccess(false), 5000);
    } else {
      toast.error(error || 'Error al agendar la cita. Intenta nuevamente.');
    }
  };

  const validateEmail = (email: string): string => {
    if (!email) return '';
    
    // Regex para validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
      return 'Por favor ingresa un email válido (ejemplo: nombre@dominio.com)';
    }
    
    return '';
  };

  const validatePhone = (phone: string): string => {
    if (!phone) return '';
    
    // Limpiar el número de espacios, guiones y paréntesis
    const cleanPhone = phone.replace(/[\s\-()]/g, '');
    
    // Validar formato argentino: 
    // - Con código de país: +54 9 11 1234-5678 o 5491112345678
    // - Sin código: 11 1234-5678 o 1112345678
    // - Línea fija: 11 4567-8900 o 1145678900
    // Acepta 10-13 dígitos
    const phoneRegex = /^(\+?54)?9?\d{8,11}$/;
    
    if (!phoneRegex.test(cleanPhone)) {
      return 'Por favor ingresa un teléfono válido (ej: 11 1234-5678 o +54 9 11 1234-5678)';
    }
    
    return '';
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Validar en tiempo real
    if (field === 'email') {
      const error = validateEmail(value);
      setValidationErrors(prev => ({ ...prev, email: error }));
    } else if (field === 'phone') {
      const error = validatePhone(value);
      setValidationErrors(prev => ({ ...prev, phone: error }));
    }
  };

  return (
    <section id="calendario" className="py-20 px-4 bg-secondary">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-[Italianno] text-6xl text-primary mb-4 text-[64px]">Agendá tu Consulta</h2>
          <p className="font-body text-xl text-muted-foreground mx-auto">
            Una reunión personalizada y gratuita para conversar sobre tus ideas y definir juntos cómo transformar ese espacio en el lugar que soñás.
          </p>
          
          {/* Server Status Indicator - Only show if offline */}
          {isOfflineMode && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <WifiOff className="w-4 h-4 text-yellow-500" />
              <span className="text-sm text-yellow-600">Modo offline - Las solicitudes se enviarán por email</span>
            </div>
          )}
        </div>

        <div className="bg-card rounded-2xl shadow-xl p-8">
          {/* Success Message */}
          {isSuccess && (
            <Alert className="mb-6 border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                {isOfflineMode 
                  ? '¡Solicitud recibida! Te contactaré por email para confirmar tu cita ya que no hay conexión con el servidor.'
                  : '¡Perfecto! Tu cita ha sido agendada exitosamente. Hemos enviado una invitación de Google Calendar a tu email con todos los detalles. Te contactaré dentro de las próximas 24 horas para confirmar.'
                }
              </AlertDescription>
            </Alert>
          )}

          {/* Offline Mode Message */}
          {isOfflineMode && (
            <Alert className="mb-6 border-yellow-200 bg-yellow-50">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <AlertDescription className="text-yellow-800">
                <strong>Modo offline:</strong> No se puede conectar al servidor. Puedes enviar tu solicitud y te contactaré por email para confirmar.
              </AlertDescription>
            </Alert>
          )}

          {/* Error Message */}
          {error && !isSuccess && !isOfflineMode && (
            <Alert className="mb-6 border-red-200 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Selección de fecha */}
            <div>
              <Label className="font-title text-2xl text-primary mb-4 flex items-center">
                <CalendarIcon className="w-6 h-6 mr-2" />
                Selecciona una fecha
              </Label>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                {availableDates.map((date) => (
                  <button
                    key={date}
                    type="button"
                    onClick={() => setSelectedDate(date)}
                    className={`p-3 rounded-lg border-2 transition-all font-body ${
                      selectedDate === date
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border hover:border-primary hover:bg-muted'
                    }`}
                  >
                    {new Date(date).toLocaleDateString('es-ES', { 
                      weekday: 'short',
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </button>
                ))}
              </div>
            </div>

            {/* Selección de hora */}
            {selectedDate && (
              <div>
                <Label className="font-title text-2xl text-primary mb-4 flex items-center">
                  <Clock className="w-6 h-6 mr-2" />
                  Selecciona una hora
                </Label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mt-4">
                  {availableTimeSlots.length === 0 ? (
                    <div className="col-span-6 text-center py-8 text-muted-foreground font-body">
                      {isOfflineMode ? 'Cargando horarios...' : 'No hay horarios disponibles para esta fecha'}
                    </div>
                  ) : (
                    availableTimeSlots.map((time) => {
                      const isUnavailable = unavailableSlots.has(time);
                      return (
                        <button
                          key={time}
                          type="button"
                          onClick={() => !isUnavailable && setSelectedTime(time)}
                          disabled={isUnavailable}
                          className={`p-3 rounded-lg border-2 transition-all font-body relative ${
                            isUnavailable
                              ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                              : selectedTime === time
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border hover:border-primary hover:bg-muted'
                          }`}
                        >
                          {time}
                          {isUnavailable && (
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span className="text-xs">No disponible</span>
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* Información personal */}
            {selectedDate && selectedTime && (
              <div className="space-y-6">
                <h3 className="font-title text-3xl text-primary">Tus datos</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name" className="font-body flex items-center mb-2">
                      <User className="w-4 h-4 mr-2" />
                      Nombre completo
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="font-body"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="email" className="font-body flex items-center mb-2">
                      <Mail className="w-4 h-4 mr-2" />
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`font-body ${validationErrors.email ? 'border-red-500' : ''}`}
                      placeholder="ejemplo@mail.com"
                      required
                    />
                    {validationErrors.email && (
                      <p className="text-sm text-red-500 mt-1 font-body">{validationErrors.email}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="phone" className="font-body flex items-center mb-2">
                    <Phone className="w-4 h-4 mr-2" />
                    Teléfono
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className={`font-body ${validationErrors.phone ? 'border-red-500' : ''}`}
                    placeholder="11 1234-5678"
                    required
                  />
                  {validationErrors.phone && (
                    <p className="text-sm text-red-500 mt-1 font-body">{validationErrors.phone}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="message" className="font-body mb-2 block">
                    Cuéntame sobre tu proyecto
                  </Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    className="font-body min-h-32"
                    placeholder="Describe brevemente tu proyecto, estilo preferido, presupuesto aproximado, etc."
                    required
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-6 font-body text-lg bg-primary hover:bg-primary/90 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      {isOfflineMode ? 'Enviando solicitud...' : 'Agendando...'}
                    </>
                  ) : (
                    <>
                      {isOfflineMode ? (
                        <>
                          <Mail className="w-5 h-5 mr-2" />
                          Enviar Solicitud por Email
                        </>
                      ) : (
                        'Agendar Consulta'
                      )}
                    </>
                  )}
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}