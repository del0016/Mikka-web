import { useState } from 'react';
import { requireAdminToken } from '../utils/adminSession';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Loader2, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

export function EmailDiagnostic() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-23fc2603`;

  const runFullDiagnostic = async () => {
    setLoading(true);
    setResults(null);

    const diagnosticResults: any = {
      steps: [],
      errors: [],
      success: false
    };

    try {
      // Step 1: Check server connectivity
      diagnosticResults.steps.push('🔍 Verificando conectividad del servidor...');
      try {
        const testResponse = await fetch(`${baseUrl}/test`, {
          headers: { 'Authorization': `Bearer ${await requireAdminToken()}` }
        });
        
        if (testResponse.ok) {
          const testData = await testResponse.json();
          diagnosticResults.steps.push(`✅ Servidor conectado: ${testData.message}`);
          diagnosticResults.steps.push(`📧 Resend configurado: ${testData.resendConfigured ? 'SÍ' : 'NO'}`);
          
          if (!testData.resendConfigured) {
            diagnosticResults.errors.push('❌ ERROR CRÍTICO: RESEND_API_KEY no está configurado');
            setResults(diagnosticResults);
            setLoading(false);
            return;
          }
        } else {
          diagnosticResults.errors.push(`❌ Error al conectar con servidor: ${testResponse.status}`);
          setResults(diagnosticResults);
          setLoading(false);
          return;
        }
      } catch (error) {
        diagnosticResults.errors.push(`❌ Error de red: ${error}`);
        setResults(diagnosticResults);
        setLoading(false);
        return;
      }

      // Step 2: Test email sending with detailed logs
      diagnosticResults.steps.push('📧 Enviando email de prueba...');
      
      const testEmail = 'test@example.com'; // Email de prueba
      
      try {
        const emailResponse = await fetch(`${baseUrl}/test-email`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${await requireAdminToken()}`
          },
          body: JSON.stringify({ email: testEmail })
        });

        const responseText = await emailResponse.text();
        console.log('📄 Response completa:', responseText);

        let emailData;
        try {
          emailData = JSON.parse(responseText);
        } catch (e) {
          diagnosticResults.errors.push(`❌ Error al parsear respuesta: ${responseText.substring(0, 200)}`);
          setResults(diagnosticResults);
          setLoading(false);
          return;
        }

        if (emailData.success) {
          diagnosticResults.steps.push('✅ Email enviado exitosamente');
          diagnosticResults.success = true;
          
          // Check if using fallback domain
          if (emailData.logs && emailData.logs.length > 0) {
            diagnosticResults.serverLogs = emailData.logs;
            
            const usingFallback = emailData.logs.some((log: string) => 
              log.includes('onboarding@resend.dev') || 
              log.includes('fallback domain')
            );
            
            if (usingFallback) {
              diagnosticResults.steps.push('⚠️ NOTA: Email enviado desde dominio de prueba (onboarding@resend.dev)');
              diagnosticResults.usingFallback = true;
            } else {
              diagnosticResults.steps.push('✨ Email enviado desde tu dominio personalizado (interiorismo@mikka.com.ar)');
              diagnosticResults.usingFallback = false;
            }
          }
        } else {
          diagnosticResults.errors.push(`❌ Error al enviar email: ${emailData.error || emailData.message}`);
          
          // Show server logs even on error
          if (emailData.logs && emailData.logs.length > 0) {
            diagnosticResults.serverLogs = emailData.logs;
          }
        }

      } catch (error) {
        diagnosticResults.errors.push(`❌ Error en la petición de email: ${error}`);
      }

      // Step 3: Check for common issues
      diagnosticResults.steps.push('🔍 Verificando configuración común...');
      
      const commonIssues = [];
      
      // Check if using correct domain
      diagnosticResults.steps.push('📧 Dominio configurado: interiorismo@mikka.com.ar');
      commonIssues.push({
        check: 'Dominio verificado en Resend',
        status: 'unknown',
        message: 'Verifica que mikka.com.ar esté verificado en https://resend.com/domains'
      });

      commonIssues.push({
        check: 'API Key válida',
        status: 'unknown', 
        message: 'Verifica que la API key de Resend sea correcta y tenga permisos de envío'
      });

      diagnosticResults.commonIssues = commonIssues;

    } catch (error) {
      diagnosticResults.errors.push(`❌ Error general: ${error}`);
    }

    setResults(diagnosticResults);
    setLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-title text-xl text-primary">
          🔬 Diagnóstico Completo de Email
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button 
          onClick={runFullDiagnostic}
          disabled={loading}
          className="w-full"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Ejecutando diagnóstico...
            </>
          ) : (
            '🚀 Ejecutar Diagnóstico Completo'
          )}
        </Button>

        {results && (
          <div className="space-y-4 font-body">
            {/* Overall Status */}
            <Alert className={results.success ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
              {results.success ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 text-red-600" />
              )}
              <AlertDescription>
                <strong>
                  {results.success ? '✅ Sistema funcionando correctamente' : '❌ Se detectaron problemas'}
                </strong>
              </AlertDescription>
            </Alert>

            {/* Fallback Domain Warning */}
            {results.success && results.usingFallback && (
              <Alert className="border-yellow-200 bg-yellow-50">
                <AlertCircle className="h-4 w-4 text-yellow-600" />
                <AlertDescription>
                  <strong>⚠️ Usando dominio de prueba</strong>
                  <br />
                  Los emails se están enviando desde <code className="bg-white px-2 py-1 rounded">onboarding@resend.dev</code> porque 
                  el dominio personalizado <code className="bg-white px-2 py-1 rounded">mikka.com.ar</code> no está verificado.
                  <br />
                  <span className="text-sm">
                    → Ve a la pestaña "⚙️ Config" para verificar tu dominio y enviar desde <code className="bg-white px-2 py-1 rounded">interiorismo@mikka.com.ar</code>
                  </span>
                </AlertDescription>
              </Alert>
            )}

            {results.success && results.usingFallback === false && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription>
                  <strong>✨ Usando tu dominio personalizado</strong>
                  <br />
                  Los emails se envían desde <code className="bg-white px-2 py-1 rounded">interiorismo@mikka.com.ar</code> (dominio verificado)
                </AlertDescription>
              </Alert>
            )}

            {/* Steps */}
            {results.steps.length > 0 && (
              <div className="bg-gray-50 border rounded p-3">
                <h4 className="font-semibold mb-2">Pasos ejecutados:</h4>
                <div className="space-y-1 text-sm">
                  {results.steps.map((step: string, index: number) => (
                    <div key={index}>{step}</div>
                  ))}
                </div>
              </div>
            )}

            {/* Errors */}
            {results.errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded p-3">
                <h4 className="font-semibold mb-2 text-red-800">❌ Errores detectados:</h4>
                <div className="space-y-1 text-sm text-red-700">
                  {results.errors.map((error: string, index: number) => (
                    <div key={index}>{error}</div>
                  ))}
                </div>
              </div>
            )}

            {/* Server Logs */}
            {results.serverLogs && results.serverLogs.length > 0 && (
              <details className="bg-blue-50 border border-blue-200 rounded p-3">
                <summary className="cursor-pointer font-semibold text-blue-800">
                  📋 Logs del servidor ({results.serverLogs.length} mensajes)
                </summary>
                <div className="mt-2 text-xs font-mono bg-white p-2 rounded max-h-60 overflow-y-auto">
                  {results.serverLogs.map((log: string, index: number) => (
                    <div key={index} className="mb-1">{log}</div>
                  ))}
                </div>
              </details>
            )}

            {/* Common Issues */}
            {results.commonIssues && results.commonIssues.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
                <h4 className="font-semibold mb-2">⚠️ Verificaciones recomendadas:</h4>
                <div className="space-y-2 text-sm">
                  {results.commonIssues.map((issue: any, index: number) => (
                    <div key={index} className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <strong>{issue.check}:</strong> {issue.message}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Actions */}
            <div className="bg-blue-50 border border-blue-200 rounded p-3">
              <h4 className="font-semibold mb-2">🛠️ Acciones rápidas:</h4>
              <ul className="list-disc list-inside text-sm space-y-1">
                <li>
                  <a 
                    href="https://resend.com/domains" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Verificar estado del dominio en Resend
                  </a>
                </li>
                <li>
                  <a 
                    href="https://resend.com/api-keys" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Verificar API Keys en Resend
                  </a>
                </li>
                <li>
                  <a 
                    href="https://resend.com/emails" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    Ver logs de emails en Resend Dashboard
                  </a>
                </li>
              </ul>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
