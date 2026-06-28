'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, User, LogOut, Menu as MenuIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Role } from '@/types';
import { useTranslations } from 'next-intl';

export function Navbar() {
    const pathname = usePathname();
    const { user, isAuthenticated, logout } = useAuth();
    const { totalItems } = useCart();
    const t = useTranslations('nav');
    const tAuth = useTranslations('auth');

    if (!isAuthenticated || pathname.includes('/login')) {
        return null;
    }

    return (
        <nav className="border-b bg-white">
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    <div className="flex items-center space-x-8">
                        <Link href="/" className="text-2xl font-bold text-primary">
                            {t('cafeteria')}
                        </Link>

                        <div className="hidden space-x-4 md:flex">
                            {user?.role === Role.CUSTOMER && (
                                <>
                                    <Link
                                        href="/menu"
                                        className={`text-sm font-medium transition-colors hover:text-primary ${
                                            pathname.includes('/menu') ? 'text-primary' : 'text-muted-foreground'
                                        }`}
                                    >
                                        {t('menu')}
                                    </Link>
                                    <Link
                                        href="/orders"
                                        className={`text-sm font-medium transition-colors hover:text-primary ${
                                            pathname.includes('/orders') ? 'text-primary' : 'text-muted-foreground'
                                        }`}
                                    >
                                        {t('myOrders')}
                                    </Link>
                                </>
                            )}

                            {user?.role === Role.OPERATOR && (
                                <>
                                    <Link
                                        href="/operator/orders"
                                        className={`text-sm font-medium transition-colors hover:text-primary ${
                                            pathname === '/operator/orders' ? 'text-primary' : 'text-muted-foreground'
                                        }`}
                                    >
                                        {t('orders')}
                                    </Link>
                                    <Link
                                        href="/operator/scan"
                                        className={`text-sm font-medium transition-colors hover:text-primary ${
                                            pathname === '/operator/scan' ? 'text-primary' : 'text-muted-foreground'
                                        }`}
                                    >
                                        {t('scanQR')}
                                    </Link>
                                </>
                            )}

                            {user?.role === Role.ADMIN && (
                                <>
                                    <Link
                                        href="/admin"
                                        className={`text-sm font-medium transition-colors hover:text-primary ${
                                            pathname === '/admin' ? 'text-primary' : 'text-muted-foreground'
                                        }`}
                                    >
                                        {t('dashboard')}
                                    </Link>
                                    <Link
                                        href="/admin/orders"
                                        className={`text-sm font-medium transition-colors hover:text-primary ${
                                            pathname === '/admin/orders' ? 'text-primary' : 'text-muted-foreground'
                                        }`}
                                    >
                                        {t('orders')}
                                    </Link>
                                    <Link
                                        href="/admin/dishes"
                                        className={`text-sm font-medium transition-colors hover:text-primary ${
                                            pathname === '/admin/dishes' ? 'text-primary' : 'text-muted-foreground'
                                        }`}
                                    >
                                        {t('dishes')}
                                    </Link>
                                    <Link
                                        href="/admin/menu"
                                        className={`text-sm font-medium transition-colors hover:text-primary ${
                                            pathname === '/admin/menu' ? 'text-primary' : 'text-muted-foreground'
                                        }`}
                                    >
                                        {t('menu')}
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <LanguageSwitcher />

                        {user?.role === Role.CUSTOMER && (
                            <Link href="/cart">
                                <Button variant="ghost" size="icon" className="relative">
                                    <ShoppingCart className="h-5 w-5" />
                                    {totalItems > 0 && (
                                        <Badge className="absolute -right-2 -top-2 h-5 w-5 rounded-full p-0 text-xs">
                                            {totalItems}
                                        </Badge>
                                    )}
                                </Button>
                            </Link>
                        )}

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                    <User className="h-5 w-5" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium">{user?.fullName}</p>
                                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {user?.role === Role.CUSTOMER && (
                                    <DropdownMenuItem asChild>
                                        <Link href="/profile">{t('profile')}</Link>
                                    </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => logout()}>
                                    <LogOut className="mr-2 h-4 w-4" />
                                    {tAuth('logout')}
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </div>
            </div>
        </nav>
    );
}