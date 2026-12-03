import { useState, useCallback } from 'react';

interface OfflineAppointment {
  id: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  timestamp: string;
}

export function useOfflineAppointments() {
  const [offlineAppointments, setOfflineAppointments] = useState<OfflineAppointment[]>([]);

  const saveOfflineAppointment = useCallback((appointmentData: Omit<OfflineAppointment, 'id' | 'timestamp'>) => {
    const appointment: OfflineAppointment = {
      ...appointmentData,
      id: `offline_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString()
    };

    // Save to localStorage
    try {
      const existing = localStorage.getItem('offline_appointments');
      const appointments = existing ? JSON.parse(existing) : [];
      appointments.push(appointment);
      localStorage.setItem('offline_appointments', JSON.stringify(appointments));
      
      setOfflineAppointments(appointments);
      
      console.log('Offline appointment saved:', appointment);
      return appointment;
    } catch (error) {
      console.error('Failed to save offline appointment:', error);
      return null;
    }
  }, []);

  const getOfflineAppointments = useCallback(() => {
    try {
      const existing = localStorage.getItem('offline_appointments');
      return existing ? JSON.parse(existing) : [];
    } catch (error) {
      console.error('Failed to get offline appointments:', error);
      return [];
    }
  }, []);

  const clearOfflineAppointments = useCallback(() => {
    try {
      localStorage.removeItem('offline_appointments');
      setOfflineAppointments([]);
    } catch (error) {
      console.error('Failed to clear offline appointments:', error);
    }
  }, []);

  return {
    saveOfflineAppointment,
    getOfflineAppointments,
    clearOfflineAppointments,
    offlineAppointments
  };
}