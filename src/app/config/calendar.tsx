// Configuración del calendario de citas

export interface CalendarConfig {
  // Días de la semana disponibles (0 = Domingo, 1 = Lunes, ..., 6 = Sábado)
  availableDays: number[];
  
  // Horarios disponibles
  timeSlots: string[];
  
  // Duración de cada cita en minutos
  appointmentDuration: number;
  
  // Cuántos días hacia adelante mostrar
  daysAhead: number;
  
  // Días específicos bloqueados (formato: 'YYYY-MM-DD')
  blockedDates: string[];
  
  // Horarios específicos bloqueados por fecha
  blockedTimeSlots: {
    [date: string]: string[];
  };
  
  // Configuración de horarios de trabajo
  workingHours: {
    start: string; // Formato: 'HH:MM'
    end: string;   // Formato: 'HH:MM'
  };
  
  // Zona horaria
  timezone: string;
  
  // Texto personalizable
  texts: {
    title: string;
    subtitle: string;
    dateLabel: string;
    timeLabel: string;
    workingHoursInfo: string;
    offlineMessage: string;
    successMessage: string;
    buttonText: string;
    buttonTextOffline: string;
  };
}

// Configuración principal del calendario
export const calendarConfig: CalendarConfig = {
  // Solo lunes a viernes (1, 2, 3, 4, 5)
  availableDays: [1, 2, 3, 4, 5],
  
  // Horarios disponibles (puedes personalizar estos)
  timeSlots: [
    '09:00',
    '10:00', 
    '11:00',
    '12:00',
    '14:00', // Después del almuerzo
    '15:00',
    '16:00',
    '17:00'
  ],
  
  // Duración de cada cita (60 minutos)
  appointmentDuration: 60,
  
  // Mostrar próximas 3 semanas
  daysAhead: 21,
  
  // Días específicos bloqueados (vacaciones, días festivos, etc.)
  blockedDates: [
    '2025-01-01', // Año Nuevo
    '2025-12-25', // Navidad
    // Agrega más fechas según necesites
  ],
  
  // Horarios específicos bloqueados por fecha
  blockedTimeSlots: {
    // Ejemplo: el 15 de enero solo disponible por la mañana
    '2025-01-15': ['14:00', '15:00', '16:00', '17:00'],
    
    // Ejemplo: el 20 de enero no disponible a las 12:00
    '2025-01-20': ['12:00'],
  },
  
  // Horarios de trabajo
  workingHours: {
    start: '09:00',
    end: '18:00'
  },
  
  // Zona horaria
  timezone: 'America/Argentina/Buenos_Aires',
  
  // Textos personalizables
  texts: {
    title: 'Agenda tu Consulta',
    subtitle: 'Conversemos sobre tu proyecto. Agenda una consulta personalizada y gratuita',
    dateLabel: 'Selecciona una fecha',
    timeLabel: 'Selecciona una hora',
    workingHoursInfo: 'Horarios disponibles de lunes a viernes, 9:00 AM a 6:00 PM',
    offlineMessage: 'Modo offline - Las solicitudes se enviarán por email',
    successMessage: '¡Perfecto! Tu cita ha sido agendada exitosamente. Te contactaré dentro de las próximas 24 horas para confirmar todos los detalles.',
    buttonText: 'Agendar Consulta',
    buttonTextOffline: 'Enviar Solicitud por Email'
  }
};

// Función para generar fechas disponibles basada en la configuración
export function generateAvailableDates(config: CalendarConfig = calendarConfig): string[] {
  const dates = [];
  const today = new Date();
  
  for (let i = 1; i <= config.daysAhead; i++) {
    const date = new Date();
    date.setDate(today.getDate() + i);
    
    const dayOfWeek = date.getDay();
    const dateString = date.toISOString().split('T')[0];
    
    // Verificar si el día de la semana está disponible
    if (config.availableDays.includes(dayOfWeek)) {
      // Verificar si la fecha no está bloqueada
      if (!config.blockedDates.includes(dateString)) {
        dates.push(dateString);
      }
    }
  }
  
  return dates;
}

// Función para obtener horarios disponibles para una fecha específica
export function getAvailableTimeSlotsForDate(date: string, config: CalendarConfig = calendarConfig): string[] {
  const blockedForDate = config.blockedTimeSlots[date] || [];
  return config.timeSlots.filter(time => !blockedForDate.includes(time));
}

// Función para verificar si una fecha está disponible
export function isDateAvailable(date: string, config: CalendarConfig = calendarConfig): boolean {
  const dateObj = new Date(date);
  const dayOfWeek = dateObj.getDay();
  
  return (
    config.availableDays.includes(dayOfWeek) &&
    !config.blockedDates.includes(date)
  );
}

// Función para verificar si un horario está disponible en una fecha específica
export function isTimeSlotAvailable(date: string, time: string, config: CalendarConfig = calendarConfig): boolean {
  const blockedForDate = config.blockedTimeSlots[date] || [];
  return config.timeSlots.includes(time) && !blockedForDate.includes(time);
}