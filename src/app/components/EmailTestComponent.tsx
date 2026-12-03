import { useState } from 'react';
import { requireAdminToken, cachedAdminToken } from '../utils/adminSession';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Loader2, CheckCircle, XCircle, Mail, AlertCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { toast } from 'sonner@2.0.3';
import { HTMLTestComponent } from './HTMLTestComponent';
import { ResendDomainInstructions } from './ResendDomainInstructions';
import { EmailDiagnostic } from './EmailDiagnostic';

export function EmailTestComponent() {
  const [testEmail, setTestEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState<any>(null);
  const [testResult, setTestResult] = useState<any>(null);

  const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-23fc2603`;

  const checkServerStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${baseUrl}/test`, {
        headers: {
          'Authorization': `Bearer ${await requireAdminToken()}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setServerStatus(data);
        toast.success('Servidor conectado exitosamente');
      } else {
        toast.error('Error al conectar con el servidor');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const sendTestEmail = async () => {
    if (!testEmail) {
      toast.error('Por favor ingresa un email');
      return;
    }

    setLoading(true);
    console.log('Sending test email to:', testEmail);
    
    try {
      const response = await fetch(`${baseUrl}/test-email`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${await requireAdminToken()}`
        },
        body: JSON.stringify({ email: testEmail })
      });
      
      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      const responseText = await response.text();
      console.log('Raw response:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError);
        setTestResult({ 
          success: false, 
          message: `Error de respuesta del servidor: ${response.status} - ${responseText.substring(0, 200)}` 
        });
        toast.error('Error: Respuesta inválida del servidor');
        return;
      }
      
      setTestResult(data);
      console.log('Parsed response data:', data);
      
      if (data.success) {
        toast.success('Email de prueba enviado exitosamente');
      } else {
        toast.error(`Error: ${data.message || 'Error desconocido'}`);
      }
    } catch (error) {
      console.error('Network error:', error);
      toast.error('Error de conexión con el servidor');
      setTestResult({ 
        success: false, 
        message: `Error de conexión: ${error instanceof Error ? error.message : 'Error desconocido'}` 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Info Banner */}
      <Alert className="border-blue-200 bg-blue-50">
        <AlertCircle className="h-4 w-4 text-blue-600" />
        <AlertDescription>
          <strong>ℹ️ Sistema Automático de Fallback</strong>
          <br />
          <span className="text-sm">
            El sistema intentará enviar emails desde <code className="bg-white px-2 py-1 rounded">interiorismo@mikka.com.ar</code>.
            Si el dominio no está verificado, automáticamente usará <code className="bg-white px-2 py-1 rounded">onboarding@resend.dev</code> para que puedas probar el sistema mientras verificas tu dominio.
          </span>
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="font-title text-2xl text-primary">
            🧪 Panel de Pruebas de Email
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="diagnostic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="diagnostic">🔬 Diagnóstico</TabsTrigger>
              <TabsTrigger value="email-test">📧 Test Manual</TabsTrigger>
              <TabsTrigger value="html-test">🎨 HTML</TabsTrigger>
              <TabsTrigger value="domain-setup">⚙️ Config</TabsTrigger>
            </TabsList>
            
            <TabsContent value="diagnostic" className="space-y-6">
              <EmailDiagnostic />
            </TabsContent>
            
            <TabsContent value="email-test" className="space-y-6">
          {/* Server Status Check */}
          <div className="space-y-3">
            <Button 
              onClick={checkServerStatus} 
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <CheckCircle className="w-4 h-4 mr-2" />
              )}
              Verificar Estado del Servidor
            </Button>
            
            {serverStatus && (
              <Alert className={`${serverStatus.resendConfigured ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                <AlertDescription>
                  <div className="space-y-2">
                    <p><strong>Servidor:</strong> {serverStatus.message}</p>
                    <p><strong>Resend configurado:</strong> {serverStatus.resendConfigured ? '✅ Sí' : '❌ No'}</p>
                    {serverStatus.resendConfigured && (
                      <p><strong>Longitud de API Key:</strong> {serverStatus.resendKeyLength} caracteres</p>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Email Test */}
          <div className="space-y-3">
            <div className="space-y-2">
              <label className="font-body text-sm font-medium">
                Email para prueba:
              </label>
              <Input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="tu-email@ejemplo.com"
                className="font-body"
              />
            </div>
            
            <div className="flex gap-2">
              <Button 
                onClick={sendTestEmail} 
                disabled={loading || !testEmail}
                variant="outline"
                className="flex-1"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Mail className="w-4 h-4 mr-2" />
                )}
                Enviar Email de Prueba
              </Button>
              
              <Button
                onClick={() => {
                  console.log('=== 🔍 DEBUG INFO ===');
                  console.log('Base URL:', baseUrl);
                  console.log('Public Anon Key:', publicAnonKey?.substring(0, 20) + '...');
                  console.log('Test Email:', testEmail);
                  console.log('Full endpoint URL:', `${baseUrl}/test-email`);
                  
                  // Test simple fetch with detailed logging
                  console.log('=== 🚀 MAKING TEST REQUEST ===');
                  fetch(`${baseUrl}/test-email`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json',
                      'Authorization': `Bearer ${cachedAdminToken() ?? ''}`
                    },
                    body: JSON.stringify({ email: testEmail || 'test@example.com' })
                  })
                  .then(response => {
                    console.log('=== 📥 RAW RESPONSE ===');
                    console.log('Status:', response.status);
                    console.log('Status Text:', response.statusText);
                    console.log('Headers:', Object.fromEntries(response.headers.entries()));
                    return response.text();
                  })
                  .then(text => {
                    console.log('=== 📄 RESPONSE BODY ===');
                    console.log('Raw text:', text);
                    try {
                      const json = JSON.parse(text);
                      console.log('Parsed JSON:', json);
                    } catch (e) {
                      console.log('Failed to parse as JSON:', e);
                    }
                  })
                  .catch(error => {
                    console.log('=== ❌ FETCH ERROR ===');
                    console.log('Error type:', typeof error);
                    console.log('Error message:', error.message);
                    console.log('Full error:', error);
                  });
                  
                  toast.info('Revisa la consola para logs detallados');
                }}
                variant="secondary"
                size="sm"
              >
                🔍 Debug
              </Button>
            </div>
            
            {testResult && (
              <div className="space-y-3">
                <Alert className={`${testResult.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      {testResult.success ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                      ) : (
                        <XCircle className="h-4 w-4 text-red-600 mr-2" />
                      )}
                      <AlertDescription>
                        {testResult.message}
                      </AlertDescription>
                    </div>
                    
                    {testResult.error && (
                      <div className="mt-2 p-2 bg-red-100 border border-red-200 rounded text-sm">
                        <strong>Error específico:</strong> {testResult.error}
                      </div>
                    )}
                    
                    {testResult.logs && testResult.logs.length > 0 && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm font-medium">
                          Ver logs del servidor ({testResult.logs.length} mensajes)
                        </summary>
                        <div className="mt-2 p-2 bg-gray-100 border rounded text-xs font-mono max-h-60 overflow-y-auto">
                          {testResult.logs.map((log: string, index: number) => (
                            <div key={index} className="mb-1">
                              {log}
                            </div>
                          ))}
                        </div>
                      </details>
                    )}
                  </div>
                </Alert>

                {/* Show fallback warning if detected in logs */}
                {testResult.success && testResult.logs && testResult.logs.some((log: string) => 
                  log.includes('onboarding@resend.dev') || log.includes('fallback')
                ) && (
                  <Alert className="border-yellow-200 bg-yellow-50">
                    <AlertCircle className="h-4 w-4 text-yellow-600" />
                    <AlertDescription>
                      <strong>⚠️ Email enviado desde dominio de prueba</strong>
                      <br />
                      <span className="text-sm">
                        El email se envió desde <code className="bg-white px-2 py-1 rounded">onboarding@resend.dev</code> porque 
                        tu dominio personalizado no está verificado.
                        <br />
                        → Ve a la pestaña "⚙️ Config" para verificar <code className="bg-white px-2 py-1 rounded">mikka.com.ar</code>
                      </span>
                    </AlertDescription>
                  </Alert>
                )}

                {testResult.success && testResult.logs && !testResult.logs.some((log: string) => 
                  log.includes('onboarding@resend.dev') || log.includes('fallback')
                ) && testResult.logs.some((log: string) => 
                  log.includes('interiorismo@mikka.com.ar')
                ) && (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription>
                      <strong>✨ Email enviado desde tu dominio personalizado</strong>
                      <br />
                      <span className="text-sm">
                        El email se envió desde <code className="bg-white px-2 py-1 rounded">interiorismo@mikka.com.ar</code> ¡Perfecto!
                      </span>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </div>

          <div className="text-sm text-muted-foreground font-body">
            <p><strong>Nota:</strong> Si Resend no está configurado, necesitas:</p>
            <ol className="list-decimal list-inside mt-2 space-y-1">
              <li>Crear una cuenta en <a href="https://resend.com" target="_blank" className="text-primary hover:underline">resend.com</a></li>
              <li>Obtener tu API key</li>
              <li>Configurarla en las variables de entorno</li>
            </ol>
          </div>
            </TabsContent>
            
            <TabsContent value="html-test" className="space-y-6">
              <HTMLTestComponent />
            </TabsContent>

            <TabsContent value="domain-setup" className="space-y-6">
              <ResendDomainInstructions />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}