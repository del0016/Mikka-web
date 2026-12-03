import { useState, useCallback } from 'react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { requireAdminToken } from '../utils/adminSession';

interface AppointmentData {
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  message: string;
}

interface Appointment extends AppointmentData {
  id: string;
  status: string;
  createdAt: string;
}

export function useAppointments() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-23fc2603`;

  const createAppointment = useCallback(async (appointmentData: AppointmentData): Promise<Appointment | null> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${baseUrl}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        },
        body: JSON.stringify(appointmentData)
      });

      if (!response.ok) {
        let errorMessage = `Error del servidor (${response.status})`;
        try {
          const data = await response.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // If we can't parse the error response, use the status
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      return data.appointment;
    } catch (err) {
      let errorMessage = 'Error desconocido al crear la cita';
      
      if (err instanceof Error) {
        if (err.message.includes('Failed to fetch')) {
          errorMessage = 'Error de conexión. Verifica que el servidor esté funcionando.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
      console.error('Error creating appointment:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, [baseUrl]);

  const checkAvailability = useCallback(async (date: string, time: string): Promise<boolean> => {
    try {
      const response = await fetch(`${baseUrl}/appointments/check/${date}/${time}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (!response.ok) {
        console.error(`Server responded with status: ${response.status}`);
        return true; // Assume available if server error
      }

      const data = await response.json();
      return data.available;
    } catch (err) {
      if (err instanceof Error) {
        console.error('Error checking availability:', err.message);
      } else {
        console.error('Error checking availability:', err);
      }
      return true; // Assume available if error
    }
  }, [baseUrl]);

  const getAppointments = useCallback(async (): Promise<Appointment[]> => {
    try {
      const response = await fetch(`${baseUrl}/appointments`, {
        headers: {
          'Authorization': `Bearer ${await requireAdminToken()}`
        }
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || `Error del servidor (${response.status})`);
      }
      return data.appointments || [];
    } catch (err) {
      console.error('Error fetching appointments:', err);
      throw err;
    }
  }, [baseUrl]);

  const updateAppointmentStatus = useCallback(async (appointmentId: string, newStatus: string): Promise<boolean> => {
    try {
      const response = await fetch(`${baseUrl}/appointments/${appointmentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await requireAdminToken()}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        let errorMessage = `Error del servidor (${response.status})`;
        try {
          const data = await response.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // If we can't parse the error response, use the status
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      return data.success;
    } catch (err) {
      console.error('Error updating appointment status:', err);
      return false;
    }
  }, [baseUrl]);

  const resendCalendarInvitation = useCallback(async (appointmentId: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch(`${baseUrl}/appointments/${appointmentId}/resend-invitation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await requireAdminToken()}`
        }
      });

      if (!response.ok) {
        let errorMessage = `Error del servidor (${response.status})`;
        try {
          const data = await response.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // If we can't parse the error response, use the status
        }
        return { success: false, message: errorMessage };
      }

      const data = await response.json();
      return { success: true, message: data.message };
    } catch (err) {
      console.error('Error resending calendar invitation:', err);
      return { 
        success: false, 
        message: 'Error de conexión al reenviar la invitación' 
      };
    }
  }, [baseUrl]);

  const deleteAppointment = useCallback(async (appointmentId: string): Promise<{ success: boolean; message: string }> => {
    try {
      const response = await fetch(`${baseUrl}/appointments/${appointmentId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await requireAdminToken()}`
        }
      });

      if (!response.ok) {
        let errorMessage = `Error del servidor (${response.status})`;
        try {
          const data = await response.json();
          errorMessage = data.error || errorMessage;
        } catch {
          // If we can't parse the error response, use the status
        }
        return { success: false, message: errorMessage };
      }

      const data = await response.json();
      return { success: true, message: data.message };
    } catch (err) {
      console.error('Error deleting appointment:', err);
      return { 
        success: false, 
        message: 'Error de conexión al eliminar la cita' 
      };
    }
  }, [baseUrl]);

  return {
    createAppointment,
    checkAvailability,
    getAppointments,
    updateAppointmentStatus,
    resendCalendarInvitation,
    deleteAppointment,
    loading,
    error
  };
}