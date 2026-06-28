'use client';

import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useCart } from '@/hooks/useCart';
import { useOrders } from '@/hooks/useOrders';
import { useTodayMenu } from '@/hooks/useMenu';
import { formatCurrency } from '@/lib/utils';
import { Minus, Plus, Trash2, ShoppingBag, AlertCircle } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function CartPage() {
    const router = useRouter();
    const { items, removeFromCart, updateQuantity, clearCart, totalPrice } = useCart();
    const { createOrder, isCreating } = useOrders();
    const { data: todayMenu, isLoading: menuLoading } = useTodayMenu();
    const [invalidItems, setInvalidItems] = useState<string[]>([]);

    useEffect(() => {
        if (todayMenu && items.length > 0) {
            const availableDishIds = todayMenu.dishes?.map(d => d.id) || [];
            const invalid = items
                .filter(item => !availableDishIds.includes(item.dish.id))
                .map(item => item.dish.id);
            setInvalidItems(invalid);
        }
    }, [todayMenu, items]);

    const handleCheckout = () => {
        if (items.length === 0) return;

        if (invalidItems.length > 0) {
            return; // Prevent checkout if there are invalid items
        }

        const orderData = {
            dishes: items.map((item) => ({
                dishId: item.dish.id,
                quantity: item.quantity,
            })),
        };

        createOrder(orderData, {
            onSuccess: (order) => {
                clearCart();
                router.push(`/orders/${order.id}`);
            },
        });
    };

    const hasInvalidItems = invalidItems.length > 0;

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

                {items.length === 0 ? (
                    <Card className="text-center">
                        <CardContent className="py-12">
                            <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground" />
                            <h2 className="mt-4 text-xl font-semibold">Your cart is empty</h2>
                            <p className="mt-2 text-muted-foreground">
                                Add some delicious dishes to your cart!
                            </p>
                            <Button className="mt-6" onClick={() => router.push('/menu')}>
                                Browse Menu
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid gap-8 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            {hasInvalidItems && (
                                <Alert variant="destructive" className="mb-4">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        Some items in your cart are not available on today's menu. Please remove them to continue.
                                    </AlertDescription>
                                </Alert>
                            )}

                            <Card>
                                <CardHeader>
                                    <CardTitle>Cart Items ({items.length})</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    {items.map((item) => {
                                        const isInvalid = invalidItems.includes(item.dish.id);
                                        return (
                                            <div
                                                key={item.dish.id}
                                                className={`flex items-center gap-4 rounded-lg border p-4 ${
                                                    isInvalid ? 'border-destructive bg-destructive/10' : ''
                                                }`}
                                            >
                                                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-md bg-gray-100">
                                                    {item.dish.imageUrl ? (
                                                        <Image
                                                            src={item.dish.imageUrl}
                                                            alt={item.dish.name}
                                                            fill
                                                            className="object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center text-gray-400">
                                                            <ShoppingBag className="h-8 w-8" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex-1">
                                                    <div className="flex items-start gap-2">
                                                        <h3 className="font-semibold">{item.dish.name}</h3>
                                                        {isInvalid && (
                                                            <span className="text-xs text-destructive font-medium">
                                Not available today
                              </span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                        {formatCurrency(Number(item.dish.price))} each
                                                    </p>
                                                    <p className="mt-1 text-sm font-medium">
                                                        Subtotal: {formatCurrency(Number(item.dish.price) * item.quantity)}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => updateQuantity(item.dish.id, item.quantity - 1)}
                                                    >
                                                        <Minus className="h-4 w-4" />
                                                    </Button>
                                                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                                                    <Button
                                                        variant="outline"
                                                        size="icon"
                                                        onClick={() => updateQuantity(item.dish.id, item.quantity + 1)}
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        className="text-destructive"
                                                        onClick={() => removeFromCart(item.dish.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </CardContent>
                            </Card>
                        </div>

                        <div>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Order Summary</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Subtotal</span>
                                            <span>{formatCurrency(totalPrice)}</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-muted-foreground">Tax</span>
                                            <span>{formatCurrency(0)}</span>
                                        </div>
                                        <div className="border-t pt-2">
                                            <div className="flex justify-between font-semibold">
                                                <span>Total</span>
                                                <span className="text-lg">{formatCurrency(totalPrice)}</span>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                                <CardFooter className="flex-col gap-2">
                                    <Button
                                        className="w-full"
                                        size="lg"
                                        onClick={handleCheckout}
                                        disabled={isCreating || hasInvalidItems || menuLoading}
                                    >
                                        {isCreating ? 'Creating Order...' : 'Proceed to Checkout'}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => router.push('/menu')}
                                    >
                                        Continue Shopping
                                    </Button>
                                </CardFooter>
                            </Card>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}