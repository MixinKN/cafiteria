'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Order, OrderStatus } from '@/types';
import { formatCurrency, formatDateTime, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils';
import { useOrders } from '@/hooks/useOrders';
import { QRCodeDisplay } from './QRCodeDisplay';
import { Calendar, Clock, DollarSign, Hash, ShoppingBag } from 'lucide-react';

interface OrderDetailsProps {
  order: Order;
}

export function OrderDetails({ order }: OrderDetailsProps) {
  const { payOrder, cancelOrder, isPaying, isCancelling } = useOrders();

  const handlePay = () => {
    payOrder(order.id);
  };

  const handleCancel = () => {
    if (confirm('Are you sure you want to cancel this order?')) {
      cancelOrder(order.id);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Order #{order.staffNumber}</CardTitle>
              <Badge className={getOrderStatusColor(order.status)}>
                {getOrderStatusLabel(order.status)}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Business Date</p>
                  <p className="font-medium">
                    {new Date(order.businessDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Created At</p>
                  <p className="font-medium">{formatDateTime(order.createdAt)}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Order Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {order.orderDishes.map((od) => (
                <div
                  key={od.id}
                  className="flex items-start justify-between border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex-1">
                    <h4 className="font-semibold">{od.dish.name}</h4>
                    <p className="text-sm text-muted-foreground">{od.dish.description}</p>
                    <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{od.dish.calories} cal</span>
                      <span>P: {od.dish.proteins}g</span>
                      <span>F: {od.dish.fats}g</span>
                      <span>C: {od.dish.carbs}g</span>
                    </div>
                    {od.dish.ingredients && od.dish.ingredients.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-muted-foreground">
                          Ingredients: {od.dish.ingredients.map((di) => di.ingredient.name).join(', ')}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="ml-4 text-right">
                    <p className="text-sm text-muted-foreground">Qty: {od.quantity}</p>
                    <p className="font-semibold">{formatCurrency(Number(od.price) * od.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(Number(order.totalPrice))}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatCurrency(0)}</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex items-center justify-between font-semibold">
                  <span>Total</span>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-5 w-5 text-muted-foreground" />
                    <span className="text-xl">{formatCurrency(Number(order.totalPrice))}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {order.status === OrderStatus.PENDING_PAYMENT && (
                <>
                  <Button className="w-full" size="lg" onClick={handlePay} disabled={isPaying}>
                    {isPaying ? 'Processing...' : 'Pay Now'}
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={handleCancel}
                    disabled={isCancelling}
                  >
                    Cancel Order
                  </Button>
                </>
              )}

              {(order.status === OrderStatus.PAID || order.status === OrderStatus.READY_FOR_PICKUP) &&
                order.qrToken && (
                  <div className="text-center">
                    <p className="mb-2 text-sm text-muted-foreground">
                      Show this QR code at pickup
                    </p>
                    <QRCodeDisplay qrToken={order.qrToken} />
                  </div>
                )}

              {order.status === OrderStatus.ISSUED && (
                <div className="rounded-lg bg-green-50 p-4 text-center">
                  <p className="font-semibold text-green-800">Order Completed!</p>
                  <p className="text-sm text-green-600">Enjoy your meal!</p>
                </div>
              )}

              {order.status === OrderStatus.CANCELLED && (
                <div className="rounded-lg bg-red-50 p-4 text-center">
                  <p className="font-semibold text-red-800">Order Cancelled</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
