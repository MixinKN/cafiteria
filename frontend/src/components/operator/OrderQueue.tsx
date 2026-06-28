'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Order, OrderStatus } from '@/types';
import { formatCurrency, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils';
import { ordersApi } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { Clock } from 'lucide-react';

interface OrderQueueProps {
  orders: Order[];
  onUpdate: () => void;
}

export function OrderQueue({ orders, onUpdate }: OrderQueueProps) {
  const { toast } = useToast();

  const handleMarkReady = async (orderId: string) => {
    try {
      await ordersApi.updateStatus(orderId, OrderStatus.READY_FOR_PICKUP);
      toast({
        title: 'Success',
        description: 'Order marked as ready for pickup',
      });
      onUpdate();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update order',
        variant: 'destructive',
      });
    }
  };

  const paidOrders = orders.filter((o) => o.status === OrderStatus.PAID);
  const readyOrders = orders.filter((o) => o.status === OrderStatus.READY_FOR_PICKUP);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>In Preparation ({paidOrders.length})</span>
            <Badge variant="secondary">{paidOrders.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {paidOrders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No orders in preparation</p>
          ) : (
            paidOrders.map((order) => (
              <div key={order.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-bold">#{order.staffNumber}</span>
                    <Badge className={getOrderStatusColor(order.status)}>
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{order.user?.fullName}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(order.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 mb-3">
                  {order.orderDishes.map((od) => (
                    <div key={od.id} className="flex justify-between text-sm">
                      <span>
                        {od.quantity}x {od.dish.name}
                      </span>
                      <span className="text-muted-foreground">
                        {formatCurrency(Number(od.price) * od.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t pt-3">
                  <span className="font-semibold">
                    Total: {formatCurrency(Number(order.totalPrice))}
                  </span>
                  <Button size="sm" onClick={() => handleMarkReady(order.id)}>
                    Mark Ready
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Ready for Pickup ({readyOrders.length})</span>
            <Badge className="bg-green-500">{readyOrders.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {readyOrders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No orders ready</p>
          ) : (
            readyOrders.map((order) => (
              <div key={order.id} className="border rounded-lg p-4 bg-green-50">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-3xl font-bold">#{order.staffNumber}</span>
                    <Badge className={getOrderStatusColor(order.status)}>
                      {getOrderStatusLabel(order.status)}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">{order.user?.fullName}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {new Date(order.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>

                <div className="space-y-1 mb-3">
                  {order.orderDishes.map((od) => (
                    <div key={od.id} className="flex justify-between text-sm">
                      <span>
                        {od.quantity}x {od.dish.name}
                      </span>
                      <span className="text-muted-foreground">
                        {formatCurrency(Number(od.price) * od.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-3">
                  <span className="font-semibold">
                    Total: {formatCurrency(Number(order.totalPrice))}
                  </span>
                  <p className="text-xs text-muted-foreground mt-1">
                    Awaiting QR code scan for pickup
                  </p>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
