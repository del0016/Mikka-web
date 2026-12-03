import { useState } from 'react';
import { Check, Clock, CheckCircle, XCircle, AlertCircle, Calendar, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { toast } from 'sonner@2.0.3';

interface AppointmentStatusSelectorProps {
  appointmentId: string;
  currentStatus: string;
  appointmentName: string;
  onStatusUpdate: (appointmentId: string, newStatus: string) => Promise<boolean>;
  variant?: 'inline' | 'dropdown';
  disabled?: boolean;
}

const statusConfig = {
  pending: {
    label: 'Pendiente',
    icon: AlertCircle,
    className: 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100',
    color: 'text-yellow-600'
  },
  confirmed: {
    label: 'Confirmada',
    icon: CheckCircle,
    className: 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100',
    color: 'text-green-600'
  },
  completed: {
    label: 'Completada',
    icon: Check,
    className: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
    color: 'text-blue-600'
  },
  cancelled: {
    label: 'Cancelada',
    icon: XCircle,
    className: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
    color: 'text-red-600'
  }
};

export function AppointmentStatusSelector({ 
  appointmentId, 
  currentStatus, 
  appointmentName,
  onStatusUpdate,
  variant = 'dropdown',
  disabled = false
}: AppointmentStatusSelectorProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [tempStatus, setTempStatus] = useState(currentStatus);

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === currentStatus || isUpdating) return;

    setIsUpdating(true);
    setTempStatus(newStatus);

    try {
      const success = await onStatusUpdate(appointmentId, newStatus);
      
      if (success) {
        const statusLabel = statusConfig[newStatus as keyof typeof statusConfig]?.label || newStatus;
        toast.success(`Estado actualizado a "${statusLabel}" para ${appointmentName}`);
      } else {
        // Revert temporary status on failure
        setTempStatus(currentStatus);
        toast.error('Error al actualizar el estado de la cita');
      }
    } catch (error) {
      // Revert temporary status on error
      setTempStatus(currentStatus);
      toast.error('Error al actualizar el estado de la cita');
    } finally {
      setIsUpdating(false);
    }
  };

  const currentConfig = statusConfig[tempStatus as keyof typeof statusConfig];
  const CurrentIcon = currentConfig?.icon || Calendar;

  if (variant === 'inline') {
    return (
      <div className="flex flex-wrap gap-1">
        {Object.entries(statusConfig).map(([status, config]) => {
          const Icon = config.icon;
          const isActive = tempStatus === status;
          const isCurrentlyUpdating = isUpdating && tempStatus === status;
          
          return (
            <Button
              key={status}
              onClick={() => handleStatusChange(status)}
              variant={isActive ? "default" : "outline"}
              size="sm"
              disabled={disabled || isUpdating}
              className={`font-body text-xs h-7 ${
                isActive ? config.className : 'hover:bg-muted'
              }`}
            >
              {isCurrentlyUpdating ? (
                <Loader2 className="w-3 h-3 mr-1 animate-spin" />
              ) : (
                <Icon className="w-3 h-3 mr-1" />
              )}
              {config.label}
            </Button>
          );
        })}
      </div>
    );
  }

  // Dropdown variant
  return (
    <div className="flex items-center space-x-2">
      <Badge 
        variant="outline" 
        className={`${currentConfig?.className || ''} cursor-default`}
      >
        {isUpdating ? (
          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
        ) : (
          <CurrentIcon className="w-3 h-3 mr-1" />
        )}
        {currentConfig?.label || currentStatus}
      </Badge>
      
      <Select 
        value={tempStatus} 
        onValueChange={handleStatusChange}
        disabled={disabled || isUpdating}
      >
        <SelectTrigger className="w-fit border-0 bg-transparent p-0 h-auto focus:ring-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {Object.entries(statusConfig).map(([status, config]) => {
            const Icon = config.icon;
            return (
              <SelectItem key={status} value={status} className="font-body">
                <div className="flex items-center">
                  <Icon className={`w-4 h-4 mr-2 ${config.color}`} />
                  {config.label}
                </div>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
}