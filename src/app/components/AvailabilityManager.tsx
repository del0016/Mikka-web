import { useState, useEffect } from 'react';
import { requireAdminToken } from '../utils/adminSession';
import { Clock, Plus, Trash2, Save, RotateCcw, Calendar, CheckCircle2, CalendarDays, Info } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { DateSpecificAvailability } from './DateSpecificAvailability';
import { toast } from 'sonner@2.0.3';

interface TimeSlot {
  time: string;
  enabled: boolean;
}

interface DaySchedule {
  dayName: string;
  dayKey: string;
  enabled: boolean;
  timeSlots: TimeSlot[];
}

interface AvailabilityConfig {
  weekdays: DaySchedule[];
  lastUpdated?: string;
}

const DAYS_OF_WEEK = [
  { key: 'monday', name: 'Lunes' },
  { key: 'tuesday', name: 'Martes' },
  { key: 'wednesday', name: 'Miércoles' },
  { key: 'thursday', name: 'Jueves' },
  { key: 'friday', name: 'Viernes' },
  { key: 'saturday', name: 'Sábado' },
  { key: 'sunday', name: 'Domingo' }
];

const DEFAULT_TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'
];

export function AvailabilityManager() {
  const [config, setConfig] = useState<AvailabilityConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAvailability = async () => {
    setLoading(true);
    setError(null);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-23fc2603/availability`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        
        if (data.availability) {
          setConfig(data.availability);
        } else {
          // Initialize with default configuration
          const defaultConfig: AvailabilityConfig = {
            weekdays: DAYS_OF_WEEK.map(day => ({
              dayName: day.name,
              dayKey: day.key,
              enabled: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day.key),
              timeSlots: DEFAULT_TIME_SLOTS.map(time => ({
                time,
                enabled: true
              }))
            })),
            lastUpdated: new Date().toISOString()
          };
          setConfig(defaultConfig);
        }
      } else {
        throw new Error(`Error ${response.status}: ${response.statusText}`);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar configuración';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const saveAvailability = async () => {
    if (!config) return;
    
    setSaving(true);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-23fc2603/availability`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${await requireAdminToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          availability: {
            ...config,
            lastUpdated: new Date().toISOString()
          }
        })
      });

      if (response.ok) {
        const result = await response.json();
        toast.success('✅ Configuración de horarios guardada exitosamente');
        setConfig(result.availability);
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

  const toggleDayEnabled = (dayKey: string) => {
    if (!config) return;
    
    setConfig(prev => ({
      ...prev!,
      weekdays: prev!.weekdays.map(day =>
        day.dayKey === dayKey ? { ...day, enabled: !day.enabled } : day
      )
    }));
  };

  const toggleTimeSlot = (dayKey: string, timeSlot: string) => {
    if (!config) return;
    
    setConfig(prev => ({
      ...prev!,
      weekdays: prev!.weekdays.map(day =>
        day.dayKey === dayKey ? {
          ...day,
          timeSlots: day.timeSlots.map(slot =>
            slot.time === timeSlot ? { ...slot, enabled: !slot.enabled } : slot
          )
        } : day
      )
    }));
  };

  const addTimeSlot = (dayKey: string, newTime: string) => {
    if (!config || !newTime.match(/^\d{2}:\d{2}$/)) return;
    
    setConfig(prev => ({
      ...prev!,
      weekdays: prev!.weekdays.map(day =>
        day.dayKey === dayKey ? {
          ...day,
          timeSlots: [...day.timeSlots, { time: newTime, enabled: true }]
            .sort((a, b) => a.time.localeCompare(b.time))
        } : day
      )
    }));
  };

  const removeTimeSlot = (dayKey: string, timeSlot: string) => {
    if (!config) return;
    
    setConfig(prev => ({
      ...prev!,
      weekdays: prev!.weekdays.map(day =>
        day.dayKey === dayKey ? {
          ...day,
          timeSlots: day.timeSlots.filter(slot => slot.time !== timeSlot)
        } : day
      )
    }));
  };

  const resetToDefault = () => {
    const defaultConfig: AvailabilityConfig = {
      weekdays: DAYS_OF_WEEK.map(day => ({
        dayName: day.name,
        dayKey: day.key,
        enabled: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day.key),
        timeSlots: DEFAULT_TIME_SLOTS.map(time => ({
          time,
          enabled: true
        }))
      })),
      lastUpdated: new Date().toISOString()
    };
    setConfig(defaultConfig);
    toast.info('Configuración restablecida a valores por defecto');
  };

  const getStats = () => {
    if (!config) return { enabledDays: 0, totalSlots: 0, enabledSlots: 0 };
    
    const enabledDays = config.weekdays.filter(day => day.enabled).length;
    const totalSlots = config.weekdays.reduce((acc, day) => 
      day.enabled ? acc + day.timeSlots.length : acc, 0);
    const enabledSlots = config.weekdays.reduce((acc, day) => 
      day.enabled ? acc + day.timeSlots.filter(slot => slot.enabled).length : acc, 0);
    
    return { enabledDays, totalSlots, enabledSlots };
  };

  useEffect(() => {
    loadAvailability();
  }, []);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="font-body text-muted-foreground">Cargando configuración...</p>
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
            onClick={loadAvailability} 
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="font-title text-3xl text-primary flex items-center">
            <Clock className="w-8 h-8 mr-3" />
            Gestión de Horarios Disponibles
          </CardTitle>
          <p className="font-body text-muted-foreground mt-2">
            Configura tus horarios disponibles usando templates por día de la semana o fechas específicas
          </p>
          <Alert className="mt-4 border-blue-200 bg-blue-50">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800 font-body">
              <strong>Prioridad del Sistema:</strong> Las fechas específicas tienen prioridad sobre la configuración semanal. 
              Si configuras una fecha específica, esa configuración se usará en lugar del template del día de la semana.
            </AlertDescription>
          </Alert>
        </CardHeader>
      </Card>

      {/* Tabs for different configuration modes */}
      <Tabs defaultValue="weekly" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="weekly" className="font-body flex items-center">
            <Calendar className="w-4 h-4 mr-2" />
            Por Día de la Semana
          </TabsTrigger>
          <TabsTrigger value="specific" className="font-body flex items-center">
            <CalendarDays className="w-4 h-4 mr-2" />
            Fechas Específicas
          </TabsTrigger>
        </TabsList>

        <TabsContent value="weekly" className="space-y-6">
          {/* Header with Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="font-title text-2xl text-primary flex items-center">
                <Calendar className="w-6 h-6 mr-3" />
                Configuración por Día de la Semana
              </CardTitle>
              <p className="font-body text-muted-foreground">
                Define horarios que se aplicarán automáticamente cada semana
              </p>
              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="text-center">
                  <div className="font-title text-2xl text-green-600">{stats.enabledDays}</div>
                  <div className="font-body text-sm text-muted-foreground">Días Activos</div>
                </div>
                <div className="text-center">
                  <div className="font-title text-2xl text-blue-600">{stats.enabledSlots}</div>
                  <div className="font-body text-sm text-muted-foreground">Horarios Disponibles</div>
                </div>
                <div className="text-center">
                  <div className="font-title text-2xl text-purple-600">{stats.totalSlots}</div>
                  <div className="font-body text-sm text-muted-foreground">Total de Slots</div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-x-2">
                  <Button 
                    onClick={saveAvailability}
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
                  
                  <Button 
                    onClick={resetToDefault}
                    variant="outline"
                    className="font-body"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Restablecer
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

          {/* Days Configuration */}
          <div className="grid gap-6">
            {config.weekdays.map((day) => (
              <Card key={day.dayKey} className={`${day.enabled ? '' : 'opacity-60'}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-title text-xl text-primary flex items-center">
                      <Calendar className="w-5 h-5 mr-2" />
                      {day.dayName}
                      {day.enabled && (
                        <Badge className="ml-3 bg-green-100 text-green-800">
                          {day.timeSlots.filter(slot => slot.enabled).length} horarios
                        </Badge>
                      )}
                    </CardTitle>
                    
                    <div className="flex items-center space-x-2">
                      <Label htmlFor={`day-${day.dayKey}`} className="font-body text-sm">
                        {day.enabled ? 'Activo' : 'Inactivo'}
                      </Label>
                      <Switch
                        id={`day-${day.dayKey}`}
                        checked={day.enabled}
                        onCheckedChange={() => toggleDayEnabled(day.dayKey)}
                      />
                    </div>
                  </div>
                </CardHeader>
                
                {day.enabled && (
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {day.timeSlots.map((slot) => (
                        <div 
                          key={slot.time}
                          className={`relative group border-2 rounded-lg p-3 text-center transition-all ${
                            slot.enabled 
                              ? 'border-green-200 bg-green-50 text-green-800' 
                              : 'border-gray-200 bg-gray-50 text-gray-500'
                          }`}
                        >
                          <div 
                            className="font-body font-medium cursor-pointer"
                            onClick={() => toggleTimeSlot(day.dayKey, slot.time)}
                          >
                            {slot.time}
                          </div>
                          
                          {slot.enabled && (
                            <CheckCircle2 className="w-4 h-4 absolute top-1 right-1 text-green-600" />
                          )}
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeTimeSlot(day.dayKey, slot.time)}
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
                              addTimeSlot(day.dayKey, newTime);
                            }
                          }}
                          className="w-full h-full text-gray-500 hover:text-primary"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="specific">
          <DateSpecificAvailability />
        </TabsContent>
      </Tabs>
    </div>
  );
}