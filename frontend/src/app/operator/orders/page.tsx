'use client';

import { OrderQueue } from '@/components/operator/OrderQueue';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { operatorsApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Search } from 'lucide-react';

export default function OperatorOrdersPage() {
  const [searchNumber, setSearchNumber] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);

  const { data: activeOrders = [], isLoading, refetch } = useQuery({
    queryKey: ['operator-active-orders'],
    queryFn: operatorsApi.getActiveOrders,
    refetchInterval: 10000, // Refetch every 10 seconds
  });

  const handleSearch = async () => {
    if (!searchNumber) return;

    try {
      const result = await operatorsApi.searchOrders(parseInt(searchNumber));
      setSearchResult(result);
    } catch (error) {
      setSearchResult(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Active Orders</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="h-5 w-5" />
              Search Order
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Enter staff number..."
                value={searchNumber}
                onChange={(e) => setSearchNumber(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button onClick={handleSearch}>Search</Button>
            </div>

            {searchResult && (
              <div className="mt-4 p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl font-bold">#{searchResult.staffNumber}</span>
                  <span className="text-sm text-muted-foreground">
                    {searchResult.user?.fullName}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Status: {searchResult.status}</p>
                <div className="mt-2">
                  {searchResult.orderDishes?.map((od: any) => (
                    <p key={od.id} className="text-sm">
                      {od.quantity}x {od.dish.name}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {searchNumber && !searchResult && searchNumber !== '' && (
              <p className="mt-4 text-sm text-muted-foreground">No order found</p>
            )}
          </CardContent>
        </Card>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
            <p className="mt-4 text-muted-foreground">Loading orders...</p>
          </div>
        </div>
      ) : (
        <OrderQueue orders={activeOrders} onUpdate={refetch} />
      )}
    </div>
  );
}
