# Configuración del Panel de Administración

## 🔐 Acceso de administradora

El panel usa Supabase Auth (email + contraseña). La contraseña ya no vive en el código.

- La cuenta se crea en Supabase › Authentication › Users.
- Solo pueden entrar los emails listados en el secreto `ADMIN_EMAILS` de la edge function (separados por coma).
- Para cambiar la contraseña, se hace desde Supabase › Authentication.

## 🚪 Formas de Acceder al Panel

### 1. Enlace en el Footer
- Scroll hasta la parte inferior del portfolio
- Click en el pequeño enlace "Admin"

### 2. Atajo de Teclado
- Presiona `Ctrl + Alt + A` desde cualquier parte del portfolio
- Funciona en cualquier página excepto cuando ya estás en el panel de admin

### 3. URL Directa
- Navega directamente usando el sistema de navegación interno

## 🔒 Seguridad

- **Sesión Temporal**: Las sesiones expiran automáticamente después del tiempo configurado
- **Almacenamiento Local**: La autenticación se guarda localmente en el navegador
- **Logout Manual**: Botón "Cerrar Sesión" disponible en el panel
- **Contraseña Configurable**: Fácil de cambiar desde el archivo de configuración

## 📊 Funcionalidades del Panel

Una vez autenticado, tendrás acceso a:

- **Dashboard con estadísticas** de todas las citas
- **Lista completa** de citas agendadas
- **Filtros avanzados** por nombre, email, estado y fecha
- **Vista detallada** de cada cita
- **Actualización en tiempo real** de los datos
- **Información completa** del cliente y proyecto

## 🛡️ Recomendaciones de Seguridad

1. **Cambia la contraseña por defecto** inmediatamente
2. **Usa una contraseña fuerte** con al menos 8 caracteres
3. **No compartas** las credenciales de administración
4. **Cierra sesión** cuando termines de usar el panel
5. **No accedas** desde computadoras públicas o compartidas

## 🔧 Configuración Avanzada

### Cambiar Duración de Sesión
```typescript
SESSION_DURATION_HOURS: 8  // Sesión de 8 horas
SESSION_DURATION_HOURS: 72 // Sesión de 3 días
```

### Personalizar Títulos
```typescript
TITLE: 'Mi Panel Personal'
DESCRIPTION: 'Gestiona tu negocio de diseño'
```

---

**Nota**: Recuerda que estos cambios requieren que reinicies la aplicación para tomar efecto.