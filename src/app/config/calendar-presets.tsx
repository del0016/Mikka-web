// Configuraciones predefinidas para diferentes tipos de negocios

import { CalendarConfig } from './calendar';

// Configuración para diseñador de interiores (la actual)
export const interiorDesignerConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5], // Lunes a viernes
  timeSlots: ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'],
  appointmentDuration: 60,
  daysAhead: 21,
  blockedDates: ['2025-01-01', '2025-12-25'],
  blockedTimeSlots: {},
  workingHours: { start: '09:00', end: '18:00' },
  timezone: 'America/Argentina/Buenos_Aires',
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

// Configuración para médico/consultorio
export const medicalConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5], // Lunes a viernes
  timeSlots: ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'],
  appointmentDuration: 30,
  daysAhead: 14,
  blockedDates: [],
  blockedTimeSlots: {},
  workingHours: { start: '08:00', end: '18:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Agenda tu Cita Médica',
    subtitle: 'Selecciona el día y hora que mejor te convenga para tu consulta',
    dateLabel: 'Selecciona una fecha',
    timeLabel: 'Selecciona una hora',
    workingHoursInfo: 'Horarios de atención de lunes a viernes, 8:00 AM a 6:00 PM',
    offlineMessage: 'Sistema temporalmente fuera de línea',
    successMessage: 'Tu cita ha sido agendada. Recibirás una confirmación por email.',
    buttonText: 'Agendar Cita',
    buttonTextOffline: 'Solicitar Cita por Email'
  }
};

// Configuración para peluquería/spa
export const beautyConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5, 6], // Lunes a sábado
  timeSlots: ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
  appointmentDuration: 90,
  daysAhead: 30,
  blockedDates: [],
  blockedTimeSlots: {},
  workingHours: { start: '09:00', end: '19:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Reserva tu Turno',
    subtitle: 'Agenda tu sesión de belleza y bienestar',
    dateLabel: 'Elige tu fecha preferida',
    timeLabel: 'Elige tu horario',
    workingHoursInfo: 'Abierto de lunes a sábado, 9:00 AM a 7:00 PM',
    offlineMessage: 'Modo sin conexión - Te contactaremos para confirmar',
    successMessage: '¡Genial! Tu turno está reservado. Te esperamos.',
    buttonText: 'Reservar Turno',
    buttonTextOffline: 'Solicitar por Email'
  }
};

// Configuración para abogado/asesor
export const legalConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5], // Solo días laborables
  timeSlots: ['09:00', '10:30', '12:00', '14:30', '16:00', '17:30'],
  appointmentDuration: 90,
  daysAhead: 14,
  blockedDates: [],
  blockedTimeSlots: {
    // Ejemplo: viernes solo por la mañana
    '2025-01-31': ['14:30', '16:00', '17:30']
  },
  workingHours: { start: '09:00', end: '18:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Agenda tu Consulta Legal',
    subtitle: 'Programa una consulta profesional para tu caso',
    dateLabel: 'Selecciona fecha para la consulta',
    timeLabel: 'Selecciona horario disponible',
    workingHoursInfo: 'Consultas de lunes a viernes, horarios flexibles',
    offlineMessage: 'Sistema fuera de línea - Contactaremos para coordinar',
    successMessage: 'Consulta agendada exitosamente. Nos preparamos para atenderte.',
    buttonText: 'Agendar Consulta',
    buttonTextOffline: 'Solicitar Consulta'
  }
};

// Configuración para reuniones de trabajo
export const businessConfig: CalendarConfig = {
  availableDays: [1, 2, 3, 4, 5], // Lunes a viernes
  timeSlots: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'],
  appointmentDuration: 45,
  daysAhead: 7,
  blockedDates: [],
  blockedTimeSlots: {},
  workingHours: { start: '09:00', end: '17:00' },
  timezone: 'America/Argentina/Buenos_Aires',
  texts: {
    title: 'Agenda una Reunión',
    subtitle: 'Coordinemos una reunión para discutir tu proyecto',
    dateLabel: 'Fecha de la reunión',
    timeLabel: 'Hora de la reunión',
    workingHoursInfo: 'Reuniones disponibles en horario comercial',
    offlineMessage: 'Sistema no disponible - Coordinaremos por email',
    successMessage: 'Reunión agendada. Te enviaremos los detalles de conexión.',
    buttonText: 'Agendar Reunión',
    buttonTextOffline: 'Solicitar Reunión'
  }
};