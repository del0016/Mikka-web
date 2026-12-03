// Utility functions for Google Calendar integration

export interface CalendarEvent {
  title: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  attendeeEmail: string;
  organizerEmail: string;
}

export function generateGoogleCalendarUrl(event: CalendarEvent): string {
  const formatDate = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${formatDate(event.startDate)}/${formatDate(event.endDate)}`,
    details: event.description,
    location: event.location || '',
    add: event.attendeeEmail,
    src: event.organizerEmail
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function generateICSContent(event: CalendarEvent): string {
  const formatDate = (date: Date) => {
    return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  };

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MIKKA Diseño de Interiores//Cita de Consulta//ES',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@mikka-design.com`,
    `DTSTART:${formatDate(event.startDate)}`,
    `DTEND:${formatDate(event.endDate)}`,
    `SUMMARY:${event.title}`,
    `DESCRIPTION:${event.description}`,
    `LOCATION:${event.location || ''}`,
    `ORGANIZER:mailto:${event.organizerEmail}`,
    `ATTENDEE:mailto:${event.attendeeEmail}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  return icsContent;
}

export function createAppointmentEvent(appointmentData: {
  date: string;
  time: string;
  name: string;
  email: string;
  message?: string;
}): CalendarEvent {
  // Parse the date and time
  const [year, month, day] = appointmentData.date.split('-').map(Number);
  const [hours, minutes] = appointmentData.time.split(':').map(Number);
  
  const startDate = new Date(year, month - 1, day, hours, minutes);
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000); // 1 hour duration

  return {
    title: `Consulta de Diseño de Interiores - ${appointmentData.name}`,
    description: `Consulta de diseño de interiores con MIKKA.

Cliente: ${appointmentData.name}
Email: ${appointmentData.email}
${appointmentData.message ? `\nDetalles del proyecto:\n${appointmentData.message}` : ''}

¡Esperamos conocer más sobre tu proyecto!`,
    startDate,
    endDate,
    location: 'Oficina MIKKA Diseño de Interiores (se confirmará dirección específica)',
    attendeeEmail: appointmentData.email,
    organizerEmail: 'contacto@mikka-design.com' // Cambiar por el email real
  };
}