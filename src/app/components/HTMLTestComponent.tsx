import { useState } from 'react';
import { requireAdminToken } from '../utils/adminSession';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function HTMLTestComponent() {
  const [loading, setLoading] = useState(false);
  const [htmlPreview, setHtmlPreview] = useState<string>('');

  const testHTMLGeneration = async () => {
    setLoading(true);
    try {
      const { projectId, publicAnonKey } = await import('../utils/supabase/info');
      
      console.log('Testing HTML generation...');
      
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-23fc2603/test-html`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${await requireAdminToken()}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('HTML test failed:', errorText);
        toast.error(`Error: ${response.status} - ${errorText}`);
        return;
      }

      const htmlContent = await response.text();
      console.log('HTML content received, length:', htmlContent.length);
      
      setHtmlPreview(htmlContent);
      toast.success('✅ HTML generado correctamente');
      
    } catch (error) {
      console.error('Error testing HTML:', error);
      toast.error('Error al generar HTML');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="font-title text-2xl text-primary">
            🧪 Test de Generación HTML
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="font-body text-muted-foreground">
            Esta herramienta prueba específicamente la generación del HTML del email para verificar que las plantillas funcionen correctamente.
          </p>
          
          <Button 
            onClick={testHTMLGeneration}
            disabled={loading}
            className="font-body"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generando HTML...
              </>
            ) : (
              '🔧 Generar HTML de Prueba'
            )}
          </Button>
        </CardContent>
      </Card>

      {htmlPreview && (
        <Card>
          <CardHeader>
            <CardTitle className="font-title text-xl text-primary">
              📧 Vista Previa del Email
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="border border-border rounded-lg overflow-hidden">
              <div 
                className="w-full h-96 border-0"
                style={{
                  width: '100%',
                  height: '600px',
                  border: 'none'
                }}
              >
                <iframe
                  srcDoc={htmlPreview}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none'
                  }}
                  title="Email Preview"
                />
              </div>
            </div>
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="font-body text-sm text-muted-foreground">
                <strong>Longitud del HTML:</strong> {htmlPreview.length} caracteres
              </p>
              <details className="mt-2">
                <summary className="font-body text-sm font-medium cursor-pointer">
                  Ver código HTML (primeros 500 caracteres)
                </summary>
                <pre className="mt-2 p-2 bg-background rounded text-xs overflow-x-auto">
                  {htmlPreview.substring(0, 500)}...
                </pre>
              </details>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}