// Email templates for appointment confirmations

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
            padding: 30px 20px;
            text-align: center;
        }
        .header h1 {
            font-family: 'Dancing Script', cursive;
            font-size: 2.5em;
            margin: 0;
            font-weight: 600;
        }
        .header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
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
            color: white;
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
        .logo {
            font-family: 'Italianno', cursive;
            font-size: 1.8em;
            color: #8b7355;
            margin-bottom: 10px;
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
            <h1>MIKKA</h1>
            <p>Diseño de Interiores</p>
        </div>
        
        <div class="content">
            <h2 style="color: #8b7355; text-align: center; margin-bottom: 10px;">¡Tu cita ha sido confirmada!</h2>
            <p style="text-align: center; color: #6b6256;">Hola <strong>${data.clientName}</strong>, nos complace confirmar tu cita de consulta.</p>
            
            <div class="appointment-card">
                <h3 style="color: #8b7355; margin-top: 0; font-family: 'Dancing Script', cursive; font-size: 1.5em;">Detalles de tu Cita</h3>
                <div class="appointment-detail">
                    <strong>📅 Fecha:</strong>
                    <span>${data.appointmentDate}</span>
                </div>
                <div class="appointment-detail">
                    <strong>🕐 Hora:</strong>
                    <span>${data.appointmentTime}</span>
                </div>
                <div class="appointment-detail">
                    <strong>👤 Cliente:</strong>
                    <span>${data.clientName}</span>
                </div>
            </div>

            ${data.message ? `
            <div class="message-section">
                <h4 style="color: #8b7355; margin-top: 0;">Tu Proyecto:</h4>
                <p style="margin-bottom: 0;">${data.message}</p>
            </div>
            ` : ''}

            <div class="divider"></div>

            <div style="text-align: center;">
                <h3 style="color: #8b7355;">📅 Agregar a tu calendario</h3>
                <p>Haz clic en el botón para agregar esta cita a tu Google Calendar:</p>
                <a href="${data.googleCalendarUrl}" class="calendar-button" target="_blank">
                    📅 Agregar a Google Calendar
                </a>
                <p style="font-size: 0.9em; color: #6b6256; margin-top: 15px;">
                    <em>También puedes encontrar los archivos adjuntos con la invitación .ics para otros calendarios.</em>
                </p>
            </div>

            <div class="divider"></div>

            <div style="background-color: #f4f0eb; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h4 style="color: #8b7355; margin-top: 0;">📋 Qué esperar en tu consulta:</h4>
                <ul style="color: #6b6256; padding-left: 20px;">
                    <li>Análisis detallado de tu espacio y necesidades</li>
                    <li>Propuestas de diseño preliminares</li>
                    <li>Discusión sobre presupuesto y cronograma</li>
                    <li>Próximos pasos para tu proyecto</li>
                </ul>
            </div>

            <div style="background-color: #e8e1d7; border-radius: 8px; padding: 20px; margin: 20px 0;">
                <h4 style="color: #8b7355; margin-top: 0;">📞 ¿Necesitas hacer cambios?</h4>
                <p style="margin-bottom: 0;">Si necesitas reprogramar o cancelar tu cita, por favor contáctanos con al menos 24 horas de anticipación:</p>
                <p style="margin: 10px 0 0 0;">
                    <strong>Email:</strong> contacto@mikka-design.com<br>
                    <strong>Teléfono:</strong> +1 (555) 123-4567
                </p>
            </div>
        </div>
        
        <div class="footer">
            <div class="logo">MIKKA</div>
            <p>Diseño de Interiores</p>
            <p>Transformando espacios, creando experiencias</p>
            <p style="margin-top: 15px;">
                <strong>Contacto:</strong> contacto@mikka-design.com | +1 (555) 123-4567
            </p>
        </div>
    </div>
</body>
</html>`;
}

export function generateAppointmentConfirmationText(data: AppointmentEmailData): string {
  return `
MIKKA Diseño de Interiores
¡Tu cita ha sido confirmada!

Hola ${data.clientName},

Nos complace confirmar tu cita de consulta:

📅 DETALLES DE LA CITA:
• Fecha: ${data.appointmentDate}
• Hora: ${data.appointmentTime}
• Cliente: ${data.clientName}

${data.message ? `🏠 TU PROYECTO:
${data.message}

` : ''}📅 AGREGAR A CALENDARIO:
Para agregar esta cita a tu Google Calendar, visita:
${data.googleCalendarUrl}

📋 QUÉ ESPERAR EN TU CONSULTA:
• Análisis detallado de tu espacio y necesidades
• Propuestas de diseño preliminares
• Discusión sobre presupuesto y cronograma
• Próximos pasos para tu proyecto

📞 ¿NECESITAS HACER CAMBIOS?
Si necesitas reprogramar o cancelar tu cita, contáctanos con al menos 24 horas de anticipación:

Email: contacto@mikka-design.com
Teléfono: +1 (555) 123-4567

---
MIKKA Diseño de Interiores
Transformando espacios, creando experiencias
contacto@mikka-design.com | +1 (555) 123-4567
`;
}