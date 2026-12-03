// Email service for sending calendar invitations using Resend

// Calendar utilities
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
    organizerEmail: 'interiorismo@mikka.com.ar'
  };
}

// Templates are now imported from the separate file

// Import the updated templates from the separate file
import { 
  generateAppointmentConfirmationHTML, 
  formatDateForEmail, 
  formatTimeForEmail, 
  type AppointmentEmailData 
} from './email-templates.tsx';

// Main email sending function
export async function sendAppointmentConfirmation(appointmentData: {
  date: string;
  time: string;
  name: string;
  email: string;
  message?: string;
}): Promise<boolean> {
  try {
    console.log(`=== SEND EMAIL FUNCTION CALLED ===`);
    console.log(`Target email: ${appointmentData.email}`);
    console.log(`Appointment data:`, appointmentData);
    
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      console.log('ERROR: RESEND_API_KEY not found in environment variables');
      return false;
    }
    
    console.log(`RESEND_API_KEY found (length: ${resendApiKey.length}), proceeding with email send`);

    // Create calendar event
    console.log('Creating calendar event...');
    const calendarEvent = createAppointmentEvent(appointmentData);
    console.log('Calendar event created:', calendarEvent);
    
    console.log('Generating Google Calendar URL...');
    const googleCalendarUrl = generateGoogleCalendarUrl(calendarEvent);
    console.log('Google Calendar URL:', googleCalendarUrl);
    
    console.log('Generating ICS content...');
    const icsContent = generateICSContent(calendarEvent);
    console.log('ICS content generated (length):', icsContent.length);
    
    // Prepare email data
    console.log('Preparing email data...');
    const emailData: AppointmentEmailData = {
      clientName: appointmentData.name,
      appointmentDate: formatDateForEmail(appointmentData.date),
      appointmentTime: formatTimeForEmail(appointmentData.time),
      googleCalendarUrl,
      message: appointmentData.message
    };
    console.log('Email data prepared:', emailData);

    // Generate email content using the updated template
    console.log('Generating HTML email content...');
    const htmlContent = generateAppointmentConfirmationHTML(emailData);
    console.log('HTML content generated (length):', htmlContent.length);
    
    // Log a snippet of HTML to debug
    console.log('HTML snippet:', htmlContent.substring(0, 200) + '...');
    
    // Create ICS file as base64 attachment
    console.log('Creating ICS attachment...');
    const encoder = new TextEncoder();
    const icsBytes = encoder.encode(icsContent);
    const icsBase64 = btoa(String.fromCharCode(...icsBytes));
    console.log('ICS attachment created (base64 length):', icsBase64.length);

    // Send email using Resend with automatic fallback
    console.log(`Sending email to ${appointmentData.email} with subject: Confirmación de Cita - ${emailData.appointmentDate} a las ${emailData.appointmentTime}`);
    
    // Try custom domain first, fallback to onboarding domain if not verified
    const customDomain = 'MIKKA Diseño <interiorismo@mikka.com.ar>';
    const fallbackDomain = 'MIKKA Diseño <onboarding@resend.dev>';
    
    let fromEmail = customDomain;
    let attemptedDomains: string[] = [];
    
    const createEmailPayload = (from: string) => ({
      from,
      to: [appointmentData.email],
      subject: `✨ Confirmación de Cita - MIKKA Diseño`,
      html: htmlContent,
      text: `MIKKA Diseño de Interiores - Confirmación de Cita

Hola ${appointmentData.name},

Tu cita ha sido confirmada para el ${emailData.appointmentDate} a las ${emailData.appointmentTime}.

¡Esperamos verte pronto!

MIKKA Diseño de Interiores`,
      attachments: [
        {
          filename: 'cita-mikka-diseno.ics',
          content: icsBase64,
          type: 'text/calendar',
          disposition: 'attachment'
        }
      ]
    });
    
    let emailPayload = createEmailPayload(fromEmail);
    
    console.log('Email payload prepared, making API call to Resend...');
    console.log('Payload keys:', Object.keys(emailPayload));
    console.log('HTML length in payload:', emailPayload.html.length);
    console.log('Text length in payload:', emailPayload.text.length);
    console.log('From (attempt 1):', emailPayload.from);
    console.log('To:', emailPayload.to);
    console.log('Subject:', emailPayload.subject);
    
    // Try sending with custom domain first
    attemptedDomains.push(customDomain);
    let response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload)
    });

    console.log(`=== RESEND API RESPONSE (Attempt 1 - Custom Domain) ===`);
    console.log(`Status: ${response.status}`);
    console.log(`Status Text: ${response.statusText}`);
    
    // If 403 error (domain not verified), try fallback domain
    if (response.status === 403) {
      const errorData = await response.text();
      console.log(`⚠️ Custom domain not verified: ${errorData}`);
      console.log(`🔄 Retrying with fallback domain: ${fallbackDomain}`);
      
      attemptedDomains.push(fallbackDomain);
      emailPayload = createEmailPayload(fallbackDomain);
      
      response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailPayload)
      });
      
      console.log(`=== RESEND API RESPONSE (Attempt 2 - Fallback Domain) ===`);
      console.log(`Status: ${response.status}`);
      console.log(`Status Text: ${response.statusText}`);
    }
    
    if (!response.ok) {
      const errorData = await response.text();
      console.log(`ERROR: Failed to send email via Resend after all attempts`);
      console.log(`Status: ${response.status}`);
      console.log(`Error data: ${errorData}`);
      console.log(`Attempted domains: ${attemptedDomains.join(', ')}`);
      return false;
    }

    const responseText = await response.text();
    console.log('Response text:', responseText);
    
    try {
      const result = JSON.parse(responseText);
      const usedDomain = attemptedDomains[attemptedDomains.length - 1];
      console.log(`SUCCESS: Email sent successfully via Resend`);
      console.log(`Email ID: ${result.id}`);
      console.log(`✉️ Sent from: ${usedDomain}`);
      
      if (usedDomain === fallbackDomain) {
        console.log(`⚠️ WARNING: Using fallback domain. Verify your custom domain at https://resend.com/domains`);
      }
      
      return true;
    } catch (parseError) {
      console.log('Failed to parse success response:', parseError);
      return false;
    }

  } catch (error) {
    console.log(`=== ERROR IN SEND EMAIL FUNCTION ===`);
    console.log(`Error: ${error}`);
    if (error instanceof Error) {
      console.log(`Stack: ${error.stack}`);
    }
    return false;
  }
}