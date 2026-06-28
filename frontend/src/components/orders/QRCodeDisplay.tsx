'use client';

import { Card } from '@/components/ui/card';
import { QRCodeSVG } from 'qrcode.react';


interface QRCodeDisplayProps {
    qrToken: string; // Changed from qrCodeDataUrl
}

export function QRCodeDisplay({ qrToken }: QRCodeDisplayProps) {
  return (
      <Card className="inline-block p-4">
          <QRCodeSVG
              value={qrToken}
              size={256}
              level="H"
              includeMargin={true}
          />
      </Card>
  );
}
