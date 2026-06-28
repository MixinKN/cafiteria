'use client';

import { useState } from 'react';
import { QRScanner } from '@/components/operator/QRScanner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ordersApi } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { Order } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { CheckCircle, QrCode } from 'lucide-react';

export default function OperatorScanPage() {
  const [scannedOrder, setScannedOrder] = useState<Order | null>(null);
  const { toast } = useToast();

  const handleScan = async (qrToken: string) => {
    try {
      const order = await ordersApi.verifyQr(qrToken);
      setScannedOrder(order);
      toast({
        title: 'Success',
        description: `Order #${order.staffNumber} issued successfully!`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to verify QR code',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Scan QR Code</h1>
        <p className="text-muted-foreground">
          Scan customer QR code to issue their order
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-5 w-5" />
              QR Scanner
            </CardTitle>
          </CardHeader>
          <CardContent>
            <QRScanner onScan={handleScan} />
          </CardContent>
        </Card>

        {scannedOrder && (
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800">
                <CheckCircle className="h-5 w-5" />
                Order Issued Successfully
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Order Number</p>
                  <p className="text-3xl font-bold">#{scannedOrder.staffNumber}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Customer</p>
                  <p className="font-semibold">{scannedOrder.user?.fullName}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Items</p>
                  <div className="mt-2 space-y-1">
                    {scannedOrder.orderDishes.map((od) => (
                      <p key={od.id} className="text-sm">
                        {od.quantity}x {od.dish.name}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-2">
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-xl font-bold">
                    {formatCurrency(Number(scannedOrder.totalPrice))}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
