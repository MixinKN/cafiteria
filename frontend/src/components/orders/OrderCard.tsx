'use client';

import { useRouter } from 'next/navigation';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Order, OrderStatus } from '@/types';
import { formatCurrency, formatDateTime, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils';
import { Clock, DollarSign, Hash } from 'lucide-react';

interface OrderCardProps {
  order: Order;
}

export function OrderCard({ order }: OrderCardProps) {
  const router = useRouter();

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Hash className="h-4 w-4 text-muted-foreground" />
              <span className="text-2xl font-bold">{order.staffNumber}</span>
            </div>
            <Badge className={getOrderStatusColor(order.status)}>
              {getOrderStatusLabel(order.status)}
            </Badge>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              {formatDateTime(order.createdAt)}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Items</span>
            <span className="font-medium">
              {order.orderDishes.reduce((sum, od) => sum + od.quantity, 0)} items
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Total</span>
            <div className="flex items-center gap-1">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="text-lg font-bold">{formatCurrency(Number(order.totalPrice))}</span>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1">
          {order.orderDishes.slice(0, 3).map((od) => (
            <div key={od.id} className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {od.quantity}x {od.dish.name}
              </span>
              <span>{formatCurrency(Number(od.price) * od.quantity)}</span>
            </div>
          ))}
          {order.orderDishes.length > 3 && (
            <p className="text-sm text-muted-foreground">
              +{order.orderDishes.length - 3} more items
            </p>
          )}
        </div>
      </CardContent>

      <CardFooter>
        <Button
          variant="outline"
          className="w-full"
          onClick={() => router.push(`/orders/${order.id}`)}
        >
          View Details
        </Button>
      </CardFooter>
    </Card>
  );
}
