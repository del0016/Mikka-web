// Ejemplos de configuraciones avanzadas del calendario

import { CalendarConfig } from './calendar';

// ============================================
// EJEMPLO 1: Configuración con horarios extendidos
// ============================================
export const extendedHoursConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5, 6], // Lunes a sábado
  timeSlots: [
    // Horarios de mañana
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    // Horarios de tarde (después del almuerzo)
    '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30', '18:00', '18:30'
  ],
  appointmentDuration: 30,
  daysAhead: 28, // Un mes
  blockedDates: [
    '2025-01-01', // Año Nuevo
    '2025-04-17', // Jueves Santo
    '2025-04-18', // Viernes Santo
    '2025-05-01', // Día del Trabajador
    '2025-05-25', // Día de la Revolución de Mayo
    '2025-06-20', // Día de la Bandera
    '2025-07-09', // Día de la Independencia
    '2025-08-17', // Día del Libertador San Martín
    '2025-10-12', // Día del Respeto a la Diversidad Cultural
    '2025-11-20', // Día de la Soberanía Nacional
    '2025-12-08', // Día de la Inmaculada Concepción
    '2025-12-25'  // Navidad
  ],
  blockedTimeSlots: {},
  workingHours: { start: '08:00', end: '19:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Agenda tu Consulta',
    subtitle: 'Horarios extendidos para tu comodidad',
    dateLabel: 'Selecciona una fecha',
    timeLabel: 'Selecciona una hora',
    workingHoursInfo: 'Disponible lunes a sábado, 8:00 AM a 7:00 PM',
    offlineMessage: 'Modo offline - Las solicitudes se enviarán por email',
    successMessage: '¡Perfecto! Tu cita ha sido agendada exitosamente.',
    buttonText: 'Agendar Consulta',
    buttonTextOffline: 'Enviar Solicitud por Email'
  }
};

// ============================================
// EJEMPLO 2: Configuración con bloques específicos
// ============================================
export const complexBlockingConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5], // Solo días laborables
  timeSlots: ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'],
  appointmentDuration: 60,
  daysAhead: 21,
  blockedDates: [
    '2025-01-01',
    '2025-01-15', // Día completo bloqueado
    '2025-02-14'  // San Valentín
  ],
  // Horarios específicos bloqueados por fecha
  blockedTimeSlots: {
    // Lunes solo disponible por la tarde
    '2025-01-13': ['09:00', '10:00', '11:00', '12:00'],
    '2025-01-20': ['09:00', '10:00', '11:00', '12:00'],
    '2025-01-27': ['09:00', '10:00', '11:00', '12:00'],
    
    // Viernes solo hasta mediodía
    '2025-01-17': ['14:00', '15:00', '16:00', '17:00'],
    '2025-01-24': ['14:00', '15:00', '16:00', '17:00'],
    '2025-01-31': ['14:00', '15:00', '16:00', '17:00'],
    
    // Algunos miércoles con horarios limitados
    '2025-01-22': ['12:00', '14:00'], // Solo mañana y tarde
    '2025-01-29': ['11:00', '12:00', '16:00', '17:00']
  },
  workingHours: { start: '09:00', end: '18:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Agenda tu Consulta',
    subtitle: 'Horarios flexibles según disponibilidad',
    dateLabel: 'Selecciona una fecha',
    timeLabel: 'Selecciona una hora',
    workingHoursInfo: 'Horarios variables según el día - Ver disponibilidad',
    offlineMessage: 'Modo offline - Las solicitudes se enviarán por email',
    successMessage: '¡Genial! Tu cita ha sido confirmada.',
    buttonText: 'Agendar Consulta',
    buttonTextOffline: 'Enviar Solicitud por Email'
  }
};

// ============================================
// EJEMPLO 3: Configuración para fines de semana
// ============================================
export const weekendOnlyConfig: CalendarConfig = {
  availableDays: [0, 6], // Solo domingos y sábados
  timeSlots: ['10:00', '11:00', '12:00', '14:00', '15:00', '16:00'],
  appointmentDuration: 90,
  daysAhead: 14,
  blockedDates: [],
  blockedTimeSlots: {},
  workingHours: { start: '10:00', end: '17:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Citas de Fin de Semana',
    subtitle: 'Disponible sábados y domingos para tu comodidad',
    dateLabel: 'Elige tu fin de semana',
    timeLabel: 'Elige tu horario',
    workingHoursInfo: 'Atención especial fines de semana, 10:00 AM a 5:00 PM',
    offlineMessage: 'Sistema offline - Te contactaremos',
    successMessage: '¡Perfecto! Nos vemos el fin de semana.',
    buttonText: 'Reservar Fin de Semana',
    buttonTextOffline: 'Solicitar por Email'
  }
};

// ============================================
// EJEMPLO 4: Configuración con citas largas
// ============================================
export const longAppointmentConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5],
  timeSlots: ['09:00', '11:30', '14:00', '16:30'], // Solo 4 citas por día
  appointmentDuration: 120, // 2 horas cada cita
  daysAhead: 30,
  blockedDates: [],
  blockedTimeSlots: {},
  workingHours: { start: '09:00', end: '18:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Consultas Extendidas',
    subtitle: 'Sesiones de 2 horas para un análisis completo',
    dateLabel: 'Selecciona tu fecha',
    timeLabel: 'Selecciona tu bloque de 2 horas',
    workingHoursInfo: 'Sesiones de 2 horas - Máximo 4 por día',
    offlineMessage: 'Sistema offline - Coordinaremos tu sesión',
    successMessage: 'Sesión extendida agendada. Tendremos 2 horas completas.',
    buttonText: 'Agendar Sesión',
    buttonTextOffline: 'Solicitar Sesión'
  }
};

// ============================================
// EJEMPLO 5: Configuración estacional
// ============================================
export const seasonalConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5, 6],
  timeSlots: [
    // Horarios de verano (más tarde)
    '10:00', '11:00', '12:00', '15:00', '16:00', '17:00', '18:00', '19:00'
  ],
  appointmentDuration: 60,
  daysAhead: 45,
  blockedDates: [
    // Vacaciones de verano
    '2025-01-02', '2025-01-03', '2025-01-06', '2025-01-07',
    '2025-01-08', '2025-01-09', '2025-01-10'
  ],
  blockedTimeSlots: {
    // Los sábados solo por la mañana en verano
    '2025-01-18': ['15:00', '16:00', '17:00', '18:00', '19:00'],
    '2025-01-25': ['15:00', '16:00', '17:00', '18:00', '19:00']
  },
  workingHours: { start: '10:00', end: '20:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Horarios de Verano',
    subtitle: 'Horarios extendidos para la temporada',
    dateLabel: 'Fecha disponible',
    timeLabel: 'Horario de verano',
    workingHoursInfo: 'Horarios especiales de verano - 10:00 AM a 8:00 PM',
    offlineMessage: 'Temporalmente sin conexión',
    successMessage: 'Cita confirmada para la temporada de verano.',
    buttonText: 'Agendar Cita',
    buttonTextOffline: 'Enviar Solicitud'
  }
};