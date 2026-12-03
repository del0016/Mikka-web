import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle, ExternalLink, Mail, AlertCircle, Copy } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner@2.0.3';

export function ResendDomainInstructions() {
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`✓ ${label} copiado al portapapeles`);
  };

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardHeader>
        <CardTitle className="font-title text-xl text-primary flex items-center">
          <Mail className="w-5 h-5 mr-2" />
          📧 Guía Completa: Verificar Dominio en Resend
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 font-body">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Configuración actual:</strong> Los emails están configurados para enviarse desde <code className="bg-white px-2 py-1 rounded">interiorismo@mikka.com.ar</code>.
            <br />
            Si los emails no llegan, sigue esta guía para verificar tu dominio en Resend.
          </AlertDescription>
        </Alert>

        <div className="space-y-6">
          {/* Step 1 */}
          <div className="bg-white border-2 border-primary/20 rounded-lg p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                1
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg mb-2">Accede a Resend</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Inicia sesión en tu cuenta de Resend y dirígete a la sección de dominios:
                </p>
                <a 
                  href="https://resend.com/domains" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-primary text-white px-4 py-2 rounded hover:bg-primary/90 transition-colors text-sm font-medium"
                >
                  Abrir Resend Domains
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Step 2 */}
          <div className="bg-white border-2 border-primary/20 rounded-lg p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                2
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg mb-2">Agrega tu dominio</h4>
                <p className="text-sm text-gray-600 mb-3">
                  En el dashboard de Resend, busca y haz click en el botón <strong>"Add Domain"</strong> o <strong>"+"</strong>
                </p>
                <div className="bg-blue-50 border border-blue-200 rounded p-3 mb-2">
                  <p className="text-sm mb-2"><strong>Ingresa este dominio:</strong></p>
                  <div className="flex items-center gap-2">
                    <code className="flex-1 bg-white px-3 py-2 rounded border text-primary font-bold">
                      mikka.com.ar
                    </code>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard('mikka.com.ar', 'Dominio')}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-sm">
                    <strong>⚠️ Importante:</strong> NO incluyas "www.", "https://" ni subdominios - solo el dominio base
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="bg-white border-2 border-primary/20 rounded-lg p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                3
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg mb-2">Copia los registros DNS</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Resend te mostrará <strong>3 registros DNS</strong> que debes agregar. Anota o copia estos valores:
                </p>

                {/* SPF Record */}
                <div className="mb-4 border rounded-lg overflow-hidden">
                  <div className="bg-green-100 px-3 py-2 flex items-center gap-2">
                    <span className="bg-green-600 text-white text-xs px-2 py-1 rounded font-bold">TXT</span>
                    <span className="font-semibold text-sm">Registro 1 - SPF (Autenticación de envío)</span>
                  </div>
                  <div className="p-3 bg-gray-50">
                    <div className="grid grid-cols-[80px_1fr] gap-2 text-sm mb-3">
                      <div className="font-semibold text-gray-600">Type:</div>
                      <div className="font-mono">TXT</div>
                      
                      <div className="font-semibold text-gray-600">Name:</div>
                      <div>
                        <div className="font-mono mb-1">send</div>
                        <div className="text-xs text-gray-500">
                          ⚠️ En algunos proveedores DNS debes agregar: <code className="bg-white px-1 rounded">send.mikka.com.ar</code>
                        </div>
                      </div>
                      
                      <div className="font-semibold text-gray-600">Value:</div>
                      <div className="flex items-start gap-2">
                        <div className="flex-1">
                          <code className="bg-white p-2 rounded border text-xs break-all block mb-1">
                            v=spf1 include:amazonses.com ~all
                          </code>
                          <p className="text-xs text-gray-500">
                            ⚠️ IMPORTANTE: Copia el valor exacto que muestra tu dashboard de Resend - puede ser diferente
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard('v=spf1 include:amazonses.com ~all', 'SPF')}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* MX Record for Sending */}
                <div className="mb-4 border rounded-lg overflow-hidden">
                  <div className="bg-indigo-100 px-3 py-2 flex items-center gap-2">
                    <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded font-bold">MX</span>
                    <span className="font-semibold text-sm">Registro 2 - MX (Mail Exchange para envío)</span>
                  </div>
                  <div className="p-3 bg-gray-50">
                    <div className="grid grid-cols-[80px_1fr] gap-2 text-sm mb-3">
                      <div className="font-semibold text-gray-600">Type:</div>
                      <div className="font-mono">MX</div>
                      
                      <div className="font-semibold text-gray-600">Name:</div>
                      <div>
                        <div className="font-mono mb-1">send</div>
                        <div className="text-xs text-gray-500">
                          ⚠️ En algunos proveedores DNS debes agregar: <code className="bg-white px-1 rounded">send.mikka.com.ar</code>
                        </div>
                      </div>

                      <div className="font-semibold text-gray-600">Priority:</div>
                      <div className="font-mono">10</div>
                      
                      <div className="font-semibold text-gray-600">Value:</div>
                      <div className="flex items-start gap-2">
                        <div className="flex-1">
                          <code className="bg-white p-2 rounded border text-xs break-all block mb-1">
                            feedback-smtp.sa-east-1.amazonses.com
                          </code>
                          <p className="text-xs text-gray-500">
                            ⚠️ Copia exactamente lo que muestra Resend - la región puede variar (sa-east, us-east, eu-west, etc.)
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard('feedback-smtp.sa-east-1.amazonses.com', 'MX')}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DKIM Record */}
                <div className="mb-4 border rounded-lg overflow-hidden">
                  <div className="bg-blue-100 px-3 py-2 flex items-center gap-2">
                    <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded font-bold">TXT</span>
                    <span className="font-semibold text-sm">Registro 3 - DKIM (Firma digital del email)</span>
                  </div>
                  <div className="p-3 bg-gray-50">
                    <div className="grid grid-cols-[80px_1fr] gap-2 text-sm mb-3">
                      <div className="font-semibold text-gray-600">Type:</div>
                      <div className="font-mono">TXT</div>
                      
                      <div className="font-semibold text-gray-600">Name:</div>
                      <div>
                        <div className="font-mono mb-1">resend._domainkey</div>
                        <div className="text-xs text-gray-500">
                          ⚠️ En algunos proveedores DNS debes agregar: <code className="bg-white px-1 rounded">resend._domainkey.mikka.com.ar</code>
                        </div>
                      </div>
                      
                      <div className="font-semibold text-gray-600">Value:</div>
                      <div className="bg-orange-50 border border-orange-200 p-3 rounded">
                        <div className="flex items-center gap-2 mb-2">
                          <strong className="text-orange-700">⚠️ Resend te dará un valor único MUY LARGO</strong>
                        </div>
                        <p className="text-xs text-gray-600 mb-2">
                          Empieza con: <code className="bg-white px-2 py-1 rounded">p=MIGfMA0GCSqGSIb3DQEB...</code>
                        </p>
                        <p className="text-xs text-red-600 font-semibold">
                          🔴 CRÍTICO: Copia y pega exactamente el valor completo que aparece en tu dashboard de Resend. 
                          Es muy largo (más de 200 caracteres) y un solo error hará que la verificación falle.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DMARC Record */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-purple-100 px-3 py-2 flex items-center gap-2">
                    <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded font-bold">TXT</span>
                    <span className="font-semibold text-sm">Registro 4 - DMARC (Política de email) - OPCIONAL</span>
                  </div>
                  <div className="p-3 bg-gray-50">
                    <div className="grid grid-cols-[80px_1fr] gap-2 text-sm mb-3">
                      <div className="font-semibold text-gray-600">Type:</div>
                      <div className="font-mono">TXT</div>
                      
                      <div className="font-semibold text-gray-600">Name:</div>
                      <div>
                        <div className="font-mono mb-1">_dmarc</div>
                        <div className="text-xs text-gray-500">
                          ⚠️ En algunos proveedores DNS debes agregar: <code className="bg-white px-1 rounded">_dmarc.mikka.com.ar</code>
                        </div>
                      </div>
                      
                      <div className="font-semibold text-gray-600">Value:</div>
                      <div className="flex items-start gap-2">
                        <code className="flex-1 bg-white p-2 rounded border text-xs break-all">
                          v=DMARC1; p=none;
                        </code>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => copyToClipboard('v=DMARC1; p=none;', 'DMARC')}
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="mt-2 bg-blue-50 border border-blue-200 rounded p-2">
                      <p className="text-xs text-blue-800">
                        ℹ️ Este registro es opcional pero recomendado. Si no lo agregas, igual podrás enviar emails.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4 */}
          <div className="bg-white border-2 border-primary/20 rounded-lg p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                4
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg mb-2">Agrega los registros en tu proveedor DNS</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Accede al panel de administración donde compraste o gestionas <strong>mikka.com.ar</strong>:
                </p>
                
                <div className="space-y-2 text-sm mb-4">
                  <div className="bg-gray-50 border rounded p-2">
                    <strong>🌐 GoDaddy:</strong> Mi cuenta → Mis productos → Dominio → DNS → Agregar
                  </div>
                  <div className="bg-gray-50 border rounded p-2">
                    <strong>🌐 Namecheap:</strong> Domain List → Manage → Advanced DNS → Add New Record
                  </div>
                  <div className="bg-gray-50 border rounded p-2">
                    <strong>🌐 Cloudflare:</strong> Dashboard → Dominio → DNS → Add record
                  </div>
                  <div className="bg-gray-50 border rounded p-2">
                    <strong>🌐 Otro proveedor:</strong> Busca "DNS", "Gestión DNS", "DNS Records" o "Zona DNS"
                  </div>
                </div>

                <Alert className="border-red-200 bg-red-50">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  <AlertDescription className="text-sm">
                    <strong>⚠️ MUY IMPORTANTE:</strong> Copia y pega los valores exactamente como aparecen. 
                    Un error de un solo carácter hará que la verificación falle.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </div>

          {/* Step 5 */}
          <div className="bg-white border-2 border-primary/20 rounded-lg p-4">
            <div className="flex items-start gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                5
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg mb-2">Verifica el dominio en Resend</h4>
                <p className="text-sm text-gray-600 mb-3">
                  Una vez agregados todos los registros DNS, vuelve a Resend y haz click en:
                </p>
                <div className="mb-3">
                  <div className="inline-block bg-primary text-white px-6 py-3 rounded font-semibold pointer-events-none">
                    Verify DNS Records
                  </div>
                </div>
                <Alert className="border-blue-200 bg-blue-50">
                  <AlertCircle className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-sm">
                    <strong>⏱️ Tiempo de propagación:</strong> Los cambios DNS pueden tardar entre 5 minutos y 48 horas,
                    aunque normalmente es casi instantáneo (5-15 minutos).
                    <br /><br />
                    Si no funciona inmediatamente, espera unos minutos y vuelve a intentar verificar.
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          </div>

          {/* Step 6 - Success */}
          <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-green-500 text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                ✓
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-lg mb-2 text-green-800">¡Dominio Verificado!</h4>
                <p className="text-sm text-gray-700 mb-3">
                  Cuando veas el estado <span className="text-green-600 font-bold">"Verified" ✓</span> en Resend, 
                  tu dominio está listo para enviar emails.
                </p>
                <div className="bg-white border border-green-200 rounded p-3">
                  <p className="font-semibold text-sm mb-2">✨ Beneficios de tener el dominio verificado:</p>
                  <ul className="space-y-1 text-sm">
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 font-bold">✓</span>
                      <span>Los emails se envían desde <code className="bg-gray-100 px-2 py-1 rounded">interiorismo@mikka.com.ar</code> (tu dominio profesional)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 font-bold">✓</span>
                      <span>No tienes que cambiar nada en el código - funciona automáticamente</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 font-bold">✓</span>
                      <span>Mejor deliverability - los emails no van a spam</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-green-500 font-bold">✓</span>
                      <span>Los clientes confían más en emails de tu dominio oficial</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <ExternalLink className="w-4 h-4" />
            Enlaces útiles de Resend:
          </h4>
          <div className="space-y-2">
            <a 
              href="https://resend.com/domains" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              → Ver estado de dominios verificados
            </a>
            <a 
              href="https://resend.com/api-keys" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              → Verificar API Keys
            </a>
            <a 
              href="https://resend.com/emails" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              → Ver historial de emails enviados
            </a>
            <a 
              href="https://resend.com/docs/dashboard/domains/introduction" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
            >
              → Documentación oficial de Resend
            </a>
          </div>
        </div>

        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertCircle className="h-4 w-4 text-yellow-600" />
          <AlertDescription>
            <strong>💡 Tip:</strong> Si el dominio no está verificado, Resend rechazará los emails con un error 403 o 422.
            <br />
            Usa la pestaña <strong>"🔬 Diagnóstico"</strong> para verificar el estado actual y ver errores específicos.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}