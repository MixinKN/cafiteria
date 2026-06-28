'use client';

import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { OrderCard } from '@/components/orders/OrderCard';
import { useOrders } from '@/hooks/useOrders';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShoppingBag } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useState } from 'react';
import { OrderStatus } from '@/types';

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const { orders, isLoading } = useOrders({ status: statusFilter });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">My Orders</h1>
          <Select value={statusFilter || 'all'} onValueChange={(v) => setStatusFilter(v === 'all' ? undefined : v)}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value={OrderStatus.PENDING_PAYMENT}>Pending Payment</SelectItem>
              <SelectItem value={OrderStatus.PAID}>Paid</SelectItem>
              <SelectItem value={OrderStatus.READY_FOR_PICKUP}>Ready for Pickup</SelectItem>
              <SelectItem value={OrderStatus.ISSUED}>Issued</SelectItem>
              <SelectItem value={OrderStatus.CANCELLED}>Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              <p className="mt-4 text-muted-foreground">Loading orders...</p>
            </div>
          </div>
        ) : orders.length > 0 ? (
          <div className="grid gap-6">
            {orders.map((order) => (
              <OrderCard key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <Card className="text-center">
            <CardContent className="py-12">
              <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground" />
              <h2 className="mt-4 text-xl font-semibold">No orders yet</h2>
              <p className="mt-2 text-muted-foreground">
                Start ordering from our delicious menu!
              </p>
              <Link href="/menu">
                <Button className="mt-6">Browse Menu</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

