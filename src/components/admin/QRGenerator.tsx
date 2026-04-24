import { useRef, useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { QrCode, Download, Copy, ExternalLink } from 'lucide-react';
import { generateQRUrl } from '@/lib/supabase-api';
import QRCode from 'qrcode';

interface QRGeneratorProps {
  slug: string;
  restaurantName: string;
}

export function QRGenerator({ slug, restaurantName }: QRGeneratorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [menuUrl, setMenuUrl] = useState('');


  useEffect(() => {
    const url = generateQRUrl(slug);
    setMenuUrl(url);

    
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: 200,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
    }
  }, [slug]);

  const handleDownload = () => {
    if (canvasRef.current) {
      const link = document.createElement('a');
      link.download = `menu-${slug}.png`;
      link.href = canvasRef.current.toDataURL('image/png');
      link.click();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(menuUrl);
    alert(menuUrl)
  };

  const handleOpenMenu = () => {
    window.open(menuUrl, '_blank');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <QrCode className="w-5 h-5" />
          Código QR del Menú
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div className="bg-white p-4 rounded-lg shadow-sm border mb-4">
            <canvas ref={canvasRef} />
          </div>
          
          <p className="text-center text-sm text-gray-600 mb-4">
            Escanea este código para ver el menú de <strong>{restaurantName}</strong>
          </p>

          <div className="flex flex-wrap gap-2 justify-center">
            <Button onClick={handleDownload} variant="outline" size="sm">
              <Download className="w-4 h-4 mr-1" />
              Descargar QR
            </Button>
            <Button onClick={handleCopyLink} variant="outline" size="sm">
              <Copy className="w-4 h-4 mr-1" />
              Copiar Link
            </Button>
            <Button onClick={handleOpenMenu} variant="outline" size="sm">
              <ExternalLink className="w-4 h-4 mr-1" />
              Ver Menú
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
