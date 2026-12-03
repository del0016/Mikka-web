import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { sendAppointmentConfirmation } from "./email-service.tsx";
import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
const app = new Hono();

// ============================================
// Admin access
// ============================================
// Admin routes require a Supabase Auth session whose email is listed in the
// ADMIN_EMAILS secret (comma separated). The public anon key is not enough.
const adminEmails = () =>
  (Deno.env.get("ADMIN_EMAILS") ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

// deno-lint-ignore no-explicit-any
const requireAdmin = async (c: any, next: () => Promise<void>) => {
  const header = c.req.header("Authorization") ?? "";
  const token = header.replace(/^Bearer\s+/i, "").trim();
  if (!token) return c.json({ error: "No autorizado" }, 401);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return c.json({ error: "No autorizado" }, 401);

  const email = (data.user.email ?? "").toLowerCase();
  const allowed = adminEmails();
  if (allowed.length === 0 || !allowed.includes(email)) {
    return c.json({ error: "No autorizado" }, 403);
  }
  await next();
};

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-23fc2603/health", (c) => {
  return c.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    server: "calendar-backend"
  });
});

// Keep-alive endpoint para evitar que Supabase pause el proyecto
app.get("/make-server-23fc2603/keep-alive", async (c) => {
  try {
    // Hacer una operación mínima en la base de datos para mantenerla activa
    await kv.get('keep_alive_ping');
    await kv.set('keep_alive_ping', { 
      lastPing: new Date().toISOString() 
    });
    
    return c.json({ 
      status: "alive", 
      message: "Proyecto mantenido activo",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.log(`Error en keep-alive: ${error}`);
    return c.json({ 
      status: "error", 
      message: "Error al mantener activo el proyecto",
      error: String(error)
    }, 500);
  }
});

// Availability management endpoints
app.get("/make-server-23fc2603/availability", async (c) => {
  try {
    console.log('Getting availability configuration...');
    const availability = await kv.get('availability_config');
    
    return c.json({
      availability: availability || null
    });
  } catch (error) {
    console.log(`Error getting availability: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

app.put("/make-server-23fc2603/availability", requireAdmin, async (c) => {
  try {
    const body = await c.req.json();
    const { availability } = body;
    
    if (!availability) {
      return c.json({ error: "Configuración de disponibilidad requerida" }, 400);
    }
    
    console.log('Saving availability configuration:', JSON.stringify(availability).substring(0, 200) + '...');
    
    // Save the availability configuration
    await kv.set('availability_config', availability);
    
    console.log('Availability configuration saved successfully');
    
    return c.json({
      success: true,
      availability,
      message: "Configuración de horarios guardada exitosamente"
    });
  } catch (error) {
    console.log(`Error saving availability: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

// Test endpoint for debugging
app.get("/make-server-23fc2603/test", requireAdmin, (c) => {
  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  return c.json({ 
    message: "Calendar server is working",
    resendConfigured: !!resendApiKey,
    resendKeyLength: resendApiKey ? resendApiKey.length : 0,
    endpoints: [
      "GET /health",
      "GET /test", 
      "POST /appointments (with email invitations)",
      "GET /appointments/check/:date/:time",
      "GET /appointments",
      "PUT /appointments/:id/status",
      "POST /appointments/:id/resend-invitation",
      "GET /availability",
      "PUT /availability",
      "GET /available-slots/:date (with date-specific priority)",
      "GET /date-specific-availability",
      "PUT /date-specific-availability",
      "POST /debug/cleanup-test-data"
    ]
  });
});

// Debug endpoint to cleanup ALL appointments
app.post("/make-server-23fc2603/debug/cleanup-test-data", requireAdmin, async (c) => {
  try {
    console.log('=== CLEANING UP ALL APPOINTMENTS ===');
    
    // Get all appointments (including duplicates)
    const allRecords = await kv.getByPrefix('appointment_');
    console.log(`Found ${allRecords.length} total appointment records`);
    
    // Filter to get only the main appointment records (those with timestamps)
    const appointments = allRecords.filter(apt => 
      apt.id && 
      apt.id.startsWith('appointment_') && 
      apt.id.includes('_') &&
      // Only include appointments that have a timestamp (3 underscores total)
      apt.id.split('_').length === 4
    );
    
    console.log(`Found ${appointments.length} unique appointment records to delete`);
    
    let cleanupCount = 0;
    
    // Delete ALL appointments
    for (const appointment of appointments) {
      console.log(`Deleting: ${appointment.id} (${appointment.name} - ${appointment.status})`);
      
      // Delete the main appointment record
      await kv.del(appointment.id);
      
      // Also delete the availability slot if it exists
      if (appointment.date && appointment.time) {
        const slotKey = `appointment_${appointment.date}_${appointment.time}`;
        await kv.del(slotKey);
        console.log(`  - Deleted slot: ${slotKey}`);
      }
      
      cleanupCount++;
    }
    
    console.log(`Cleanup completed: ${cleanupCount} appointments deleted completely`);
    
    return c.json({
      success: true,
      message: `Todas las citas eliminadas: ${cleanupCount} registros`,
      removedRecords: cleanupCount,
      details: 'Se eliminaron todas las citas del sistema'
    });
    
  } catch (error) {
    console.log(`Error during cleanup: ${error}`);
    return c.json({ 
      success: false,
      error: "Error durante la limpieza",
      details: error instanceof Error ? error.message : 'Error desconocido'
    }, 500);
  }
});

// Test HTML generation only
app.post("/make-server-23fc2603/test-html", requireAdmin, async (c) => {
  try {
    console.log('=== HTML GENERATION TEST ===');
    
    // Import templates directly
    const { generateAppointmentConfirmationHTML, formatDateForEmail, formatTimeForEmail } = await import('./email-templates.tsx');
    console.log('Templates imported successfully');
    
    const testData = {
      clientName: 'Cliente de Prueba',
      appointmentDate: formatDateForEmail('2025-01-20'),
      appointmentTime: formatTimeForEmail('14:30'),
      googleCalendarUrl: 'https://calendar.google.com/calendar/test',
      message: 'Este es un mensaje de prueba para verificar el HTML'
    };
    
    console.log('Test data:', testData);
    
    const htmlContent = generateAppointmentConfirmationHTML(testData);
    console.log(`HTML generated, length: ${htmlContent.length}`);
    console.log('HTML snippet:', htmlContent.substring(0, 300) + '...');
    
    return new Response(htmlContent, {
      headers: { 'Content-Type': 'text/html' },
    });
    
  } catch (error) {
    console.log('Error in HTML test:', error);
    return c.json({ error: String(error) }, 500);
  }
});

// Test email endpoint with step-by-step debugging
app.post("/make-server-23fc2603/test-email", requireAdmin, async (c) => {
  const logs: string[] = [];
  
  const logCapture = (message: string) => {
    console.log(message);
    logs.push(message);
  };
  
  try {
    logCapture('=== FULL EMAIL SYSTEM DEBUG TEST ===');
    
    const body = await c.req.json();
    const { email } = body;
    
    if (!email) {
      logCapture('ERROR: No email provided');
      return c.json({ 
        success: false, 
        error: "Email is required",
        logs: logs
      }, 400);
    }
    
    logCapture(`Testing full email system to: ${email}`);
    
    // Check Resend API key
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      logCapture('ERROR: RESEND_API_KEY not found');
      return c.json({
        success: false,
        error: "RESEND_API_KEY not configured",
        logs: logs
      }, 500);
    }
    
    logCapture(`RESEND_API_KEY found (${resendApiKey.length} chars)`);
    
    // Test step by step
    try {
      // Step 1: Test calendar utilities
      logCapture('=== STEP 1: Testing calendar utilities ===');
      
      const appointmentData = {
        date: '2025-01-20',
        time: '14:30',
        name: 'Cliente de Prueba',
        email: email,
        message: 'Email de prueba con sistema completo'
      };
      
      logCapture(`Appointment data: ${JSON.stringify(appointmentData)}`);
      
      // Import and test calendar functions
      const { createAppointmentEvent, generateGoogleCalendarUrl, generateICSContent } = await import('./calendar-utils.tsx');
      logCapture('Calendar utilities imported successfully');
      
      const calendarEvent = createAppointmentEvent(appointmentData);
      logCapture(`Calendar event created: ${JSON.stringify(calendarEvent)}`);
      
      const googleCalendarUrl = generateGoogleCalendarUrl(calendarEvent);
      logCapture(`Google Calendar URL generated: ${googleCalendarUrl.substring(0, 100)}...`);
      
      const icsContent = generateICSContent(calendarEvent);
      logCapture(`ICS content generated (${icsContent.length} chars)`);
      
      // Step 2: Test email templates
      logCapture('=== STEP 2: Testing email templates ===');
      
      const { 
        generateAppointmentConfirmationHTML, 
        formatDateForEmail, 
        formatTimeForEmail 
      } = await import('./email-templates.tsx');
      logCapture('Email templates imported successfully');
      
      const emailData = {
        clientName: appointmentData.name,
        appointmentDate: formatDateForEmail(appointmentData.date),
        appointmentTime: formatTimeForEmail(appointmentData.time),
        googleCalendarUrl,
        message: appointmentData.message
      };
      
      logCapture(`Email data prepared: ${JSON.stringify(emailData)}`);
      
      const htmlContent = generateAppointmentConfirmationHTML(emailData);
      logCapture(`HTML content generated (${htmlContent.length} chars)`);
      
      // Log a sample of the HTML to verify it's being generated
      const htmlSample = htmlContent.substring(0, 500);
      logCapture(`HTML sample: ${htmlSample}...`);
      
      // Verify HTML contains expected content
      const hasHeader = htmlContent.includes('MIKKA');
      const hasContent = htmlContent.includes('confirmada');
      const hasDate = htmlContent.includes(emailData.appointmentDate);
      const hasTime = htmlContent.includes(emailData.appointmentTime);
      
      logCapture(`HTML validation - Header: ${hasHeader}, Content: ${hasContent}, Date: ${hasDate}, Time: ${hasTime}`);
      
      // Step 3: Test ICS attachment encoding
      logCapture('=== STEP 3: Testing ICS attachment encoding ===');
      
      const encoder = new TextEncoder();
      const icsBytes = encoder.encode(icsContent);
      const icsBase64 = btoa(String.fromCharCode(...icsBytes));
      logCapture(`ICS encoded to base64 (${icsBase64.length} chars)`);
      
      // Step 4: Test Resend API call with automatic fallback
      logCapture('=== STEP 4: Testing Resend API call ===');
      
      const customDomain = 'MIKKA Diseño <interiorismo@mikka.com.ar>';
      const fallbackDomain = 'MIKKA Diseño <onboarding@resend.dev>';
      
      const createTestEmailPayload = (from: string) => ({
        from,
        to: [email],
        subject: '✨ Confirmación de Cita - MIKKA Diseño',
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
      
      let emailPayload = createTestEmailPayload(customDomain);
      logCapture(`Email payload prepared (to: ${emailPayload.to}, from: ${emailPayload.from})`);
      
      // Try with custom domain first
      let response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(emailPayload)
      });
      
      logCapture(`Resend API response (attempt 1 - custom domain): ${response.status}`);
      
      let responseText = await response.text();
      logCapture(`Response body: ${responseText}`);
      
      // If 403 error (domain not verified), retry with fallback
      if (response.status === 403) {
        logCapture(`⚠️ Custom domain not verified, retrying with fallback domain: ${fallbackDomain}`);
        
        emailPayload = createTestEmailPayload(fallbackDomain);
        
        response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(emailPayload)
        });
        
        logCapture(`Resend API response (attempt 2 - fallback domain): ${response.status}`);
        responseText = await response.text();
        logCapture(`Response body: ${responseText}`);
      }
      
      if (!response.ok) {
        logCapture(`ERROR: Resend API failed with ${response.status} after all attempts`);
        return c.json({
          success: false,
          error: `Resend API Error: ${response.status} - ${responseText}`,
          logs: logs
        });
      }
      
      const result = JSON.parse(responseText);
      logCapture(`SUCCESS: Email sent with ID ${result.id}`);
      logCapture(`✉️ Email sent from: ${emailPayload.from}`);
      
      if (emailPayload.from === fallbackDomain) {
        logCapture(`⚠️ WARNING: Using fallback domain. Verify your custom domain at https://resend.com/domains`);
      }
      
      return c.json({
        success: true,
        message: '✅ Email completo enviado exitosamente con plantilla HTML y archivo de calendario',
        email: email,
        emailId: result.id,
        logs: logs
      });
      
    } catch (stepError) {
      logCapture(`ERROR in step-by-step test: ${stepError}`);
      logCapture(`Error type: ${typeof stepError}`);
      if (stepError instanceof Error) {
        logCapture(`Error stack: ${stepError.stack}`);
      }
      
      return c.json({
        success: false,
        error: `Step-by-step test failed: ${stepError instanceof Error ? stepError.message : String(stepError)}`,
        logs: logs
      });
    }
    
  } catch (error) {
    logCapture(`ERROR in main try block: ${error}`);
    return c.json({ 
      success: false,
      error: "Error interno del servidor",
      details: error instanceof Error ? error.message : 'Error desconocido',
      logs: logs
    }, 500);
  }
});

// Calendar endpoints
app.post("/make-server-23fc2603/appointments", async (c) => {
  try {
    const body = await c.req.json();
    const { date, time, name, email, phone, message } = body;

    // Validate required fields
    if (!date || !time || !name || !email || !phone) {
      return c.json({ error: "Faltan campos requeridos" }, 400);
    }

    // Create appointment ID
    const appointmentId = `appointment_${date}_${time.replace(":", "")}_${Date.now()}`;
    
    // Check if slot is available - only consider active appointments (pending/confirmed)
    const existingAppointment = await kv.get(`appointment_${date}_${time}`);
    if (existingAppointment && 
        existingAppointment.status && 
        ['pending', 'confirmed'].includes(existingAppointment.status)) {
      console.log(`Slot ${date} ${time} is occupied by appointment with status: ${existingAppointment.status}`);
      return c.json({ error: "Este horario ya está ocupado" }, 409);
    }
    
    // If there's a cancelled or completed appointment, log it but allow booking
    if (existingAppointment) {
      console.log(`Found existing appointment with status: ${existingAppointment.status}, allowing new booking`);
    }

    // Create appointment data
    const appointmentData = {
      id: appointmentId,
      date,
      time,
      name,
      email,
      phone,
      message,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    // Save appointment
    await kv.set(`appointment_${date}_${time}`, appointmentData);
    await kv.set(appointmentId, appointmentData);

    console.log(`Appointment created: ${appointmentId} for ${name} on ${date} at ${time}`);

    // Send calendar invitation email
    try {
      const emailSent = await sendAppointmentConfirmation({
        date,
        time,
        name,
        email,
        message
      });
      
      if (emailSent) {
        console.log(`Calendar invitation email sent successfully to ${email}`);
      } else {
        console.log(`Failed to send calendar invitation email to ${email}`);
      }
    } catch (emailError) {
      console.log(`Error sending calendar invitation email: ${emailError}`);
      // Don't fail the appointment creation if email fails
    }

    return c.json({
      success: true,
      appointment: appointmentData,
      message: "Cita agendada exitosamente. Te hemos enviado una invitación de calendario a tu email."
    });

  } catch (error) {
    console.log(`Error creating appointment: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

app.get("/make-server-23fc2603/appointments/check/:date/:time", async (c) => {
  try {
    const date = c.req.param('date');
    const time = c.req.param('time');
    
    // First check if the time slot is configured as available
    // Priority: date-specific config > day-of-week config > default
    let isTimeSlotEnabled = true; // default to true for backward compatibility
    let configSource = 'default';
    
    // Check date-specific configuration first
    const dateSpecificConfig = await kv.get('date_specific_availability');
    if (dateSpecificConfig && dateSpecificConfig.dates && dateSpecificConfig.dates[date]) {
      const dateConfig = dateSpecificConfig.dates[date];
      configSource = 'date-specific';
      
      if (!dateConfig.enabled) {
        isTimeSlotEnabled = false;
      } else {
        const timeSlot = dateConfig.timeSlots.find(t => t.time === time);
        if (!timeSlot || !timeSlot.enabled) {
          isTimeSlotEnabled = false;
        }
      }
    } else {
      // Fall back to day-of-week configuration
      const availability = await kv.get('availability_config');
      if (availability && availability.weekdays) {
        configSource = 'day-of-week';
        const dateObj = new Date(date);
        const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
        
        // Map JavaScript day numbers to our day keys
        const dayKeyMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const dayKey = dayKeyMap[dayOfWeek];
        
        const dayConfig = availability.weekdays.find(d => d.dayKey === dayKey);
        
        if (dayConfig) {
          if (!dayConfig.enabled) {
            isTimeSlotEnabled = false;
          } else {
            const timeSlot = dayConfig.timeSlots.find(t => t.time === time);
            if (!timeSlot || !timeSlot.enabled) {
              isTimeSlotEnabled = false;
            }
          }
        }
      }
    }
    
    // If time slot is not enabled in configuration, it's not available
    if (!isTimeSlotEnabled) {
      return c.json({
        available: false,
        appointment: null,
        reason: `Horario no disponible según configuración (${configSource})`
      });
    }
    
    // Check if there's an existing appointment
    const appointment = await kv.get(`appointment_${date}_${time}`);
    
    // Consider slot available if:
    // 1. No appointment exists
    // 2. Appointment exists but is cancelled or completed
    const isAvailable = !appointment || 
                       !appointment.status || 
                       ['cancelled', 'completed'].includes(appointment.status);
    
    console.log(`Checking availability for ${date} ${time}: ${isAvailable ? 'AVAILABLE' : 'OCCUPIED'} (status: ${appointment?.status || 'none'}, config enabled: ${isTimeSlotEnabled}, source: ${configSource})`);
    
    return c.json({
      available: isAvailable,
      appointment: null,
      reason: appointment && !isAvailable ? `Ocupado por cita ${appointment.status}` : null
    });
  } catch (error) {
    console.log(`Error checking appointment availability: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

// Get available time slots for a specific date
app.get("/make-server-23fc2603/available-slots/:date", async (c) => {
  try {
    const date = c.req.param('date');
    
    // First check for date-specific configuration
    const dateSpecificConfig = await kv.get('date_specific_availability');
    
    if (dateSpecificConfig && dateSpecificConfig.dates && dateSpecificConfig.dates[date]) {
      const dateConfig = dateSpecificConfig.dates[date];
      
      if (!dateConfig.enabled) {
        return c.json({
          date,
          timeSlots: [],
          source: 'date-specific',
          reason: 'Date specifically disabled'
        });
      }
      
      const enabledTimeSlots = dateConfig.timeSlots
        .filter(slot => slot.enabled)
        .map(slot => slot.time)
        .sort();
      
      console.log(`Available slots for ${date} (date-specific): ${enabledTimeSlots.join(', ')}`);
      
      return c.json({
        date,
        timeSlots: enabledTimeSlots,
        source: 'date-specific'
      });
    }
    
    // Fall back to day-of-week configuration
    const availability = await kv.get('availability_config');
    
    if (!availability || !availability.weekdays) {
      // Return default time slots if no configuration exists
      const defaultSlots = [
        '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
        '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
      ];
      
      return c.json({
        date,
        timeSlots: defaultSlots,
        source: 'default'
      });
    }
    
    const dateObj = new Date(date);
    const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 1 = Monday, etc.
    
    // Map JavaScript day numbers to our day keys
    const dayKeyMap = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayKey = dayKeyMap[dayOfWeek];
    
    const dayConfig = availability.weekdays.find(d => d.dayKey === dayKey);
    
    if (!dayConfig || !dayConfig.enabled) {
      return c.json({
        date,
        timeSlots: [],
        source: 'day-of-week',
        reason: 'Day not enabled'
      });
    }
    
    // Get enabled time slots for this day
    const enabledTimeSlots = dayConfig.timeSlots
      .filter(slot => slot.enabled)
      .map(slot => slot.time)
      .sort();
    
    console.log(`Available slots for ${date} (${dayKey}): ${enabledTimeSlots.join(', ')}`);
    
    return c.json({
      date,
      timeSlots: enabledTimeSlots,
      source: 'day-of-week',
      dayName: dayConfig.dayName
    });
    
  } catch (error) {
    console.log(`Error getting available slots: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

// Date-specific availability management endpoints
app.get("/make-server-23fc2603/date-specific-availability", async (c) => {
  try {
    console.log('Getting date-specific availability configuration...');
    const dateConfig = await kv.get('date_specific_availability');
    
    return c.json({
      dateConfig: dateConfig || null
    });
  } catch (error) {
    console.log(`Error getting date-specific availability: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

app.put("/make-server-23fc2603/date-specific-availability", requireAdmin, async (c) => {
  try {
    const body = await c.req.json();
    const { dateConfig } = body;
    
    if (!dateConfig) {
      return c.json({ error: "Configuración de fechas específicas requerida" }, 400);
    }
    
    console.log('Saving date-specific availability configuration...');
    
    // Save the date-specific availability configuration
    await kv.set('date_specific_availability', dateConfig);
    
    console.log('Date-specific availability configuration saved successfully');
    
    return c.json({
      success: true,
      dateConfig,
      message: "Configuración de fechas específicas guardada exitosamente"
    });
  } catch (error) {
    console.log(`Error saving date-specific availability: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

app.get("/make-server-23fc2603/appointments", requireAdmin, async (c) => {
  try {
    const appointments = await kv.getByPrefix('appointment_');
    // Filter to only return unique appointment records (those with timestamps in the ID)
    // This avoids duplicates from the availability check keys
    const uniqueAppointments = appointments.filter(apt => 
      apt.id && 
      apt.id.startsWith('appointment_') && 
      apt.id.includes('_') &&
      // Only include appointments that have a timestamp (3 underscores total)
      apt.id.split('_').length === 4
    );
    
    return c.json({
      appointments: uniqueAppointments
    });
  } catch (error) {
    console.log(`Error fetching appointments: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

// Update appointment status
app.put("/make-server-23fc2603/appointments/:id/status", requireAdmin, async (c) => {
  try {
    const appointmentId = c.req.param('id');
    const body = await c.req.json();
    const { status } = body;

    // Validate status
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!status || !validStatuses.includes(status)) {
      return c.json({ error: "Estado inválido. Estados válidos: " + validStatuses.join(', ') }, 400);
    }

    // Get current appointment
    const currentAppointment = await kv.get(appointmentId);
    if (!currentAppointment) {
      return c.json({ error: "Cita no encontrada" }, 404);
    }

    // Update appointment data
    const updatedAppointment = {
      ...currentAppointment,
      status,
      updatedAt: new Date().toISOString()
    };

    // Save updated appointment
    await kv.set(appointmentId, updatedAppointment);
    
    // Also update the availability key if needed
    const availabilityKey = `appointment_${currentAppointment.date}_${currentAppointment.time}`;
    await kv.set(availabilityKey, updatedAppointment);

    console.log(`Appointment status updated: ${appointmentId} to ${status}`);

    return c.json({
      success: true,
      appointment: updatedAppointment,
      message: `Estado actualizado a ${status}`
    });

  } catch (error) {
    console.log(`Error updating appointment status: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

// Resend calendar invitation endpoint
app.post("/make-server-23fc2603/appointments/:id/resend-invitation", requireAdmin, async (c) => {
  try {
    const appointmentId = c.req.param('id');
    
    // Get appointment
    const appointment = await kv.get(appointmentId);
    if (!appointment) {
      return c.json({ error: "Cita no encontrada" }, 404);
    }

    // Send calendar invitation email
    const emailSent = await sendAppointmentConfirmation({
      date: appointment.date,
      time: appointment.time,
      name: appointment.name,
      email: appointment.email,
      message: appointment.message
    });
    
    if (emailSent) {
      console.log(`Calendar invitation resent successfully to ${appointment.email} for appointment ${appointmentId}`);
      return c.json({
        success: true,
        message: `Invitación de calendario reenviada a ${appointment.email}`
      });
    } else {
      return c.json({ 
        error: "Error al enviar la invitación de calendario" 
      }, 500);
    }

  } catch (error) {
    console.log(`Error resending calendar invitation: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

// Delete individual appointment
app.delete("/make-server-23fc2603/appointments/:id", requireAdmin, async (c) => {
  try {
    const appointmentId = c.req.param('id');
    
    console.log(`Attempting to delete appointment: ${appointmentId}`);
    
    // Get appointment first to get date and time
    const appointment = await kv.get(appointmentId);
    if (!appointment) {
      return c.json({ error: "Cita no encontrada" }, 404);
    }
    
    // Delete the main appointment record
    await kv.del(appointmentId);
    console.log(`Deleted main appointment record: ${appointmentId}`);
    
    // Also delete the availability slot
    if (appointment.date && appointment.time) {
      const slotKey = `appointment_${appointment.date}_${appointment.time}`;
      await kv.del(slotKey);
      console.log(`Deleted availability slot: ${slotKey}`);
    }
    
    return c.json({
      success: true,
      message: "Cita eliminada correctamente"
    });
    
  } catch (error) {
    console.log(`Error deleting appointment: ${error}`);
    return c.json({ error: "Error interno del servidor" }, 500);
  }
});

Deno.serve(app.fetch);