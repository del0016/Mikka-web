// Email templates for appointment confirmations

// CONFIGURACIÓN DEL LOGO
// Logo oficial de MIKKA Diseño de Interiores hospedado en Supabase Storage
const LOGO_URL = 'https://hpokiqxxpjajosjzvrhi.supabase.co/storage/v1/object/sign/public-assets/WhatsApp%20Image%202025-09-16%20at%2019.10.16%201.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV9mZGU5ZTc1YS0xODdiLTQwNWQtYTNmNi1jOWNmMmI2M2I3NTYiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJwdWJsaWMtYXNzZXRzL1doYXRzQXBwIEltYWdlIDIwMjUtMDktMTYgYXQgMTkuMTAuMTYgMS5wbmciLCJpYXQiOjE3NjA3NDc2NTgsImV4cCI6MjA3NjEwNzY1OH0.GFb5AWBf0q-UggPMti9CU09dlMwJufK7uOtrIoLHMQo';

export interface AppointmentEmailData {
  clientName: string;
  appointmentDate: string;
  appointmentTime: string;
  googleCalendarUrl: string;
  message?: string;
}

export function generateAppointmentConfirmationHTML(data: AppointmentEmailData): string {
  return `
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirmación de Cita - MIKKA Diseño de Interiores</title>
    <style>
        body {
            font-family: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            line-height: 1.6;
            color: #3c3530;
            background-color: #f9f7f4;
            margin: 0;
            padding: 0;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
            background-color: #8b7355;
            color: white;
            padding: 40px 20px;
            text-align: center;
        }
        .logo-container img {
            max-width: 350px;
            width: 100%;
            height: auto;
            display: block;
            margin: 0 auto;
        }
        .content {
            padding: 30px 20px;
        }
        .appointment-card {
            background-color: #f4f0eb;
            border-radius: 10px;
            padding: 25px;
            margin: 20px 0;
            border-left: 4px solid #8b7355;
        }
        .appointment-detail {
            margin: 15px 0;
            display: flex;
            align-items: center;
        }
        .appointment-detail strong {
            color: #8b7355;
            min-width: 80px;
            display: inline-block;
        }
        .calendar-button {
            display: inline-block;
            background-color: #8b7355;
            color: white !important;
            text-decoration: none;
            padding: 15px 30px;
            border-radius: 8px;
            font-weight: 500;
            text-align: center;
            margin: 20px 0;
            transition: background-color 0.3s ease;
        }
        .calendar-button:hover {
            background-color: #6b5644;
            color: white !important;
        }
        /* Asegurar que el enlace sea blanco en todos los clientes de email */
        a.calendar-button {
            color: white !important;
        }
        a.calendar-button:visited {
            color: white !important;
        }
        a.calendar-button:active {
            color: white !important;
        }
        .message-section {
            background-color: #e8e1d7;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }
        .footer {
            background-color: #f4f0eb;
            padding: 20px;
            text-align: center;
            border-top: 1px solid #e0d5c7;
        }
        .footer p {
            margin: 5px 0;
            font-size: 0.9em;
            color: #6b6256;
        }
        .footer-logo {
            max-width: 200px;
            width: 100%;
            height: auto;
            margin: 0 auto 10px;
            opacity: 0.8;
        }
        .divider {
            height: 2px;
            background: linear-gradient(to right, #8b7355, #d4c4b0, #8b7355);
            margin: 20px 0;
            border-radius: 1px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo-container">
                <img src="${LOGO_URL}" alt="MIKKA Diseño de Interiores" />
            </div>
        </div>
        
        <div class="content">
            <h2 style="color: #8b7355; text-align: center; margin-bottom: 10px;">¡Tu cita ha sido confirmada!</h2>
            <p style="text-align: center; color: #6b6256;">Hola <strong>${data.clientName}</strong>, nos complace confirmar tu cita de consulta.</p>
            
            <div class="appointment-card">
                <h3 style="color: #8b7355; margin-top: 0; font-family: 'Italianno', cursive; font-size: 1.5em;">Detalles de tu Cita</h3>
                <div class="appointment-detail">
                    <strong>📅 Fecha:</strong>
                    <span>${data.appointmentDate}</span>
                </div>
                <div class="appointment-detail">
                    <strong>🕐 Hora:</strong>
                    <span>${data.appointmentTime}</span>
                </div>
            </div>

            ${data.message ? `
            <div class="message-section">
                <h4 style="color: #8b7355; margin-top: 0;">Tu Proyecto:</h4>
                <p style="margin-bottom: 0;">${data.message}</p>
            </div>
            ` : ''}

            <div class="divider"></div>

            <div style="background-color: #e8e1d7; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h4 style="color: #8b7355; margin-top: 0;">📞 ¿Necesitas hacer cambios?</h4>
                <p style="margin-bottom: 0;">Si necesitas reprogramar o cancelar tu cita, por favor contáctanos con al menos 24 horas de anticipación:</p>
                <p style="margin: 10px 0 0 0;">
                    <strong>Email:</strong> interiorismo@mikka.com.ar<br>
                    <strong>Teléfono:</strong> +54 9 11 3204-9613
                </p>
            </div>
        </div>
        
        <div class="footer">
            <div style="text-align: center; margin-bottom: 15px;">
                <img src="${LOGO_URL}" alt="MIKKA" class="footer-logo" />
            </div>
            <p>Transformando espacios, creando experiencias</p>
            <p style="margin-top: 15px;">
                <strong>Contacto:</strong> interiorismo@mikka.com.ar | +54 9 11 3204-9613
            </p>
        </div>
    </div>
</body>
</html>`;
}

export function formatDateForEmail(dateString: string): string {
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  
  const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 
                  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
                  
  return `${days[date.getDay()]}, ${day} de ${months[month - 1]} de ${year}`;
}

export function formatTimeForEmail(timeString: string): string {
  const [hours, minutes] = timeString.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

export function generateAppointmentConfirmationText(data: AppointmentEmailData): string {
  return `
╭─────────────────────────────────────╮
│            M I K K A                │
│      Diseño de Interiores           │
╰─────────────────────────────────────╯

¡Tu cita ha sido confirmada!

Hola ${data.clientName},

Nos complace confirmar tu cita de consulta:

📅 DETALLES DE LA CITA:
• Fecha: ${data.appointmentDate}
• Hora: ${data.appointmentTime}
• Cliente: ${data.clientName}

${data.message ? `🏠 TU PROYECTO:\n${data.message}\n\n` : ''}📞 ¿NECESITAS HACER CAMBIOS?
Si necesitas reprogramar o cancelar tu cita, contáctanos con al menos 24 horas de anticipación:

Email: interiorismo@mikka.com.ar
Teléfono: +54 9 11 3204-9613

───────────────────────────────────────
╭─────────────────────────────────────╮
│            M I K K A                │
│      Diseño de Interiores           │
╰─────────────────────────────────────╯

Transformando espacios, creando experiencias
interiorismo@mikka.com.ar | +54 9 11 3204-9613
`;
}