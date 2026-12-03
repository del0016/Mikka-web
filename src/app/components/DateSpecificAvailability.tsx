import { useState, useEffect } from 'react';
import { requireAdminToken } from '../utils/adminSession';
import { Calendar as CalendarIcon, Clock, Plus, Trash2, Save, RotateCcw, ChevronLeft, ChevronRight, CheckCircle2, Copy } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';

interface TimeSlot {
  time: string;
  enabled: boolean;
}

interface DateConfig {
  date: string; // YYYY-MM-DD format
  enabled: boolean;
  timeSlots: TimeSlot[];
  useTemplate?: boolean; // If true, use the day-of-week template
}

interface DateSpecificConfig {
  dates: Record<string, DateConfig>; // date string -> config
  lastUpdated?: string;
}

const DEFAULT_TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
];

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const DAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function DateSpecificAvailability() {
  const [config, setConfig] = useState<DateSpecificConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [templateSlots, setTemplateSlots] = useState<TimeSlot[]>(
    DEFAULT_TIME_SLOTS.map(time => ({ time, enabled: true }))
  );

  const loadDateSpecificConfig = async () => {
    setLoading(true);
    setError(null);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-23fc2603/date-specific-availability`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        if (data.dateConfig) {
          setConfig(data.dateConfig);
        } else {
          // Initialize with empty configuration
          const defaultConfig: DateSpecificConfig = {
            dates: {},
            lastUpdated: new Date().toISOString()
          };
          setConfig(defaultConfig);
        }
      } else {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar configuración de fechas';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const saveDateSpecificConfig = async () => {
    if (!config) return;
    
    setSaving(true);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-23fc2603/date-specific-availability`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${await requireAdminToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          dateConfig: {
            ...config,
            lastUpdated: new Date().toISOString()
          }
        })
      });

      if (response.ok) {
        const result = await response.json();
        toast.success('✅ Configuración de fechas específicas guardada exitosamente');
        setConfig(result.dateConfig);
      } else {
        const errorText = await response.text();
        throw new Error(`Error ${response.status}: ${errorText}`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al guardar configuración';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  // Generate calendar days for current month view
  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay()); // Start from Sunday
    
    const days = [];
    const currentDate = new Date(startDate);
    
    // Generate 6 weeks (42 days) to ensure full calendar view
    for (let i = 0; i < 42; i++) {
      const dateStr = currentDate.toISOString().split('T')[0];
      const isCurrentMonth = currentDate.getMonth() === month;
      const isToday = dateStr === new Date().toISOString().split('T')[0];
      const isPast = currentDate < new Date(new Date().toDateString()); // Start of today
      
      days.push({
        date: dateStr,
        day: currentDate.getDate(),
        isCurrentMonth,
        isToday,
        isPast,
        dayOfWeek: currentDate.getDay()
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return days;
  };

  const getDateConfig = (dateStr: string): DateConfig => {
    if (config?.dates[dateStr]) {
      return config.dates[dateStr];
    }
    
    // Return default config
    return {
      date: dateStr,
      enabled: true,
      timeSlots: [...templateSlots],
      useTemplate: true
    };
  };

  const updateDateConfig = (dateStr: string, updates: Partial<DateConfig>) => {
    if (!config) return;
    
    setConfig(prev => ({
      ...prev!,
      dates: {
        ...prev!.dates,
        [dateStr]: {
          ...getDateConfig(dateStr),
          ...updates,
          date: dateStr,
          useTemplate: false // Once manually configured, it's no longer using template
        }
      }
    }));
  };

  const toggleDateEnabled = (dateStr: string) => {
    const currentConfig = getDateConfig(dateStr);
    updateDateConfig(dateStr, {
      enabled: !currentConfig.enabled
    });
  };

  const toggleTimeSlot = (dateStr: string, timeSlot: string) => {
    const currentConfig = getDateConfig(dateStr);
    const updatedSlots = currentConfig.timeSlots.map(slot =>
      slot.time === timeSlot ? { ...slot, enabled: !slot.enabled } : slot
    );
    
    updateDateConfig(dateStr, {
      timeSlots: updatedSlots
    });
  };

  const addTimeSlot = (dateStr: string, newTime: string) => {
    if (!newTime.match(/^\d{2}:\d{2}$/)) return;
    
    const currentConfig = getDateConfig(dateStr);
    const updatedSlots = [...currentConfig.timeSlots, { time: newTime, enabled: true }]
      .sort((a, b) => a.time.localeCompare(b.time));
    
    updateDateConfig(dateStr, {
      timeSlots: updatedSlots
    });
  };

  const removeTimeSlot = (dateStr: string, timeSlot: string) => {
    const currentConfig = getDateConfig(dateStr);
    const updatedSlots = currentConfig.timeSlots.filter(slot => slot.time !== timeSlot);
    
    updateDateConfig(dateStr, {
      timeSlots: updatedSlots
    });
  };

  const copyTemplateToDate = (dateStr: string) => {
    updateDateConfig(dateStr, {
      timeSlots: [...templateSlots],
      enabled: true
    });
    toast.success('Template aplicado a la fecha seleccionada');
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  // Prevent navigation beyond 5 months ahead
  const canNavigateNext = () => {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 5);
    return currentMonth < maxDate;
  };

  const canNavigatePrev = () => {
    const minDate = new Date();
    return currentMonth > minDate;
  };

  const getStats = () => {
    if (!config) return { totalConfigured: 0, enabledDates: 0, totalSlots: 0 };
    
    const configuredDates = Object.keys(config.dates);
    const enabledDates = configuredDates.filter(date => config.dates[date].enabled);
    const totalSlots = enabledDates.reduce((acc, date) => 
      acc + config.dates[date].timeSlots.filter(slot => slot.enabled).length, 0);
    
    return {
      totalConfigured: configuredDates.length,
      enabledDates: enabledDates.length,
      totalSlots
    };
  };

  useEffect(() => {
    loadDateSpecificConfig();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="font-body text-muted-foreground">Cargando configuración de fechas...</p>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <Alert className="border-red-200 bg-red-50">
            <AlertDescription className="text-red-800">
              {error}
            </AlertDescription>
          </Alert>
          <Button 
            onClick={loadDateSpecificConfig} 
            className="mt-4 font-body"
            variant="outline"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Reintentar
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!config) return null;

  const stats = getStats();
  const calendarDays = generateCalendarDays();

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="font-title text-2xl text-primary flex items-center">
            <CalendarIcon className="w-6 h-6 mr-3" />
            Configuración por Fechas Específicas
          </CardTitle>
          <p className="font-body text-muted-foreground">
            Configura horarios para fechas específicas hasta 5 meses con anticipación
          </p>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <div className="font-title text-2xl text-blue-600">{stats.totalConfigured}</div>
              <div className="font-body text-sm text-muted-foreground">Fechas Configuradas</div>
            </div>
            <div className="text-center">
              <div className="font-title text-2xl text-green-600">{stats.enabledDates}</div>
              <div className="font-body text-sm text-muted-foreground">Fechas Activas</div>
            </div>
            <div className="text-center">
              <div className="font-title text-2xl text-purple-600">{stats.totalSlots}</div>
              <div className="font-body text-sm text-muted-foreground">Horarios Disponibles</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="space-x-2">
              <Button 
                onClick={saveDateSpecificConfig}
                disabled={saving}
                className="font-body"
              >
                {saving ? (
                  <>
                    <div className="animate-spin w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full"></div>
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Guardar Cambios
                  </>
                )}
              </Button>
            </div>
            
            {config.lastUpdated && (
              <div className="font-body text-sm text-muted-foreground flex items-center">
                <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" />
                Última actualización: {new Date(config.lastUpdated).toLocaleString('es-ES')}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Template Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="font-title text-xl text-primary">
            Template de Horarios por Defecto
          </CardTitle>
          <p className="font-body text-sm text-muted-foreground">
            Configura los horarios que se aplicarán como template a nuevas fechas
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {templateSlots.map((slot) => (
              <div 
                key={slot.time}
                className={`relative group border-2 rounded-lg p-3 text-center transition-all cursor-pointer ${
                  slot.enabled 
                    ? 'border-green-200 bg-green-50 text-green-800' 
                    : 'border-gray-200 bg-gray-50 text-gray-500'
                }`}
                onClick={() => setTemplateSlots(prev => 
                  prev.map(s => s.time === slot.time ? { ...s, enabled: !s.enabled } : s)
                )}
              >
                <div className="font-body font-medium">
                  {slot.time}
                </div>
                
                {slot.enabled && (
                  <CheckCircle2 className="w-4 h-4 absolute top-1 right-1 text-green-600" />
                )}
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setTemplateSlots(prev => prev.filter(s => s.time !== slot.time));
                  }}
                  className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 p-0 bg-red-100 hover:bg-red-200 text-red-600 rounded-full"
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            ))}
            
            {/* Add new time slot */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const newTime = prompt('Ingresa el nuevo horario (formato HH:MM):', '18:00');
                  if (newTime && newTime.match(/^\d{2}:\d{2}$/)) {
                    setTemplateSlots(prev => [...prev, { time: newTime, enabled: true }]
                      .sort((a, b) => a.time.localeCompare(b.time)));
                  }
                }}
                className="w-full h-full text-gray-500 hover:text-primary"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Navigation */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-title text-xl text-primary">
              {MONTH_NAMES[currentMonth.getMonth()]} {currentMonth.getFullYear()}
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth('prev')}
                disabled={!canNavigatePrev()}
                className="font-body"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigateMonth('next')}
                disabled={!canNavigateNext()}
                className="font-body"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2 mb-4">
            {DAY_NAMES.map(day => (
              <div key={day} className="text-center font-body font-medium text-muted-foreground p-2">
                {day}
              </div>
            ))}
            
            {calendarDays.map((day, index) => {
              const dateConfig = getDateConfig(day.date);
              const enabledSlots = dateConfig.timeSlots.filter(slot => slot.enabled).length;
              const isConfigured = config.dates[day.date] !== undefined;
              
              return (
                <button
                  key={index}
                  onClick={() => !day.isPast && setSelectedDate(day.date)}
                  disabled={day.isPast}
                  className={`relative p-2 rounded-lg border transition-all font-body text-sm min-h-[60px] ${
                    day.isPast
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : selectedDate === day.date
                      ? 'border-primary bg-primary text-primary-foreground'
                      : day.isToday
                      ? 'border-blue-300 bg-blue-50 text-blue-800'
                      : !day.isCurrentMonth
                      ? 'text-muted-foreground hover:bg-muted'
                      : isConfigured && dateConfig.enabled
                      ? 'border-green-200 bg-green-50 text-green-800 hover:bg-green-100'
                      : isConfigured && !dateConfig.enabled
                      ? 'border-red-200 bg-red-50 text-red-800'
                      : 'border-border hover:border-primary hover:bg-muted'
                  }`}
                >
                  <div className="font-medium">{day.day}</div>
                  {!day.isPast && isConfigured && (
                    <div className="text-xs mt-1">
                      {dateConfig.enabled ? `${enabledSlots} slots` : 'Deshabilitado'}
                    </div>
                  )}
                  {day.isToday && (
                    <div className="absolute top-1 right-1 w-2 h-2 bg-blue-600 rounded-full"></div>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Selected Date Configuration */}
      {selectedDate && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-title text-xl text-primary">
                Configuración para {new Date(selectedDate).toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </CardTitle>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyTemplateToDate(selectedDate)}
                  className="font-body"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Aplicar Template
                </Button>
                <Switch
                  checked={getDateConfig(selectedDate).enabled}
                  onCheckedChange={() => toggleDateEnabled(selectedDate)}
                />
                <Label className="font-body text-sm">
                  {getDateConfig(selectedDate).enabled ? 'Activo' : 'Inactivo'}
                </Label>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {getDateConfig(selectedDate).enabled ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {getDateConfig(selectedDate).timeSlots.map((slot) => (
                  <div 
                    key={slot.time}
                    className={`relative group border-2 rounded-lg p-3 text-center transition-all cursor-pointer ${
                      slot.enabled 
                        ? 'border-green-200 bg-green-50 text-green-800' 
                        : 'border-gray-200 bg-gray-50 text-gray-500'
                    }`}
                    onClick={() => toggleTimeSlot(selectedDate, slot.time)}
                  >
                    <div className="font-body font-medium">
                      {slot.time}
                    </div>
                    
                    {slot.enabled && (
                      <CheckCircle2 className="w-4 h-4 absolute top-1 right-1 text-green-600" />
                    )}
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeTimeSlot(selectedDate, slot.time);
                      }}
                      className="absolute -top-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 p-0 bg-red-100 hover:bg-red-200 text-red-600 rounded-full"
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
                
                {/* Add new time slot */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-3 text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const newTime = prompt('Ingresa el nuevo horario (formato HH:MM):', '18:00');
                      if (newTime) {
                        addTimeSlot(selectedDate, newTime);
                      }
                    }}
                    className="w-full h-full text-gray-500 hover:text-primary"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground font-body">
                Esta fecha está deshabilitada. Actívala para configurar horarios.
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}