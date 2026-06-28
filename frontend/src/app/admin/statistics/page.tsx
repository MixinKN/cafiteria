'use client';

import { StatsCards } from '@/components/admin/StatsCards';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { statisticsApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { formatCurrency } from '@/lib/utils';

export default function AdminStatisticsPage() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['statistics'],
    queryFn: statisticsApi.getDashboard,
  });

  const { data: ordersByStatus } = useQuery({
    queryKey: ['orders-by-status'],
    queryFn: statisticsApi.getOrdersByStatus,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading statistics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Statistics</h1>
        <p className="text-muted-foreground">View system analytics and insights</p>
      </div>

      {stats && <StatsCards stats={stats} />}

      <div className="grid gap-6 lg:grid-cols-2">
        {ordersByStatus && (
          <Card>
            <CardHeader>
              <CardTitle>Orders by Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {ordersByStatus.map((item: any) => (
                  <div key={item.status} className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                      {item.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-2xl font-bold">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {stats?.popularDishes && stats.popularDishes.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Top Dishes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.popularDishes.slice(0, 5).map((item, index) => (
                  <div key={item.dish?.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium">{item.dish?.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.totalQuantity} sold
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold">
                      {formatCurrency(Number(item.dish?.price) * item.totalQuantity)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
