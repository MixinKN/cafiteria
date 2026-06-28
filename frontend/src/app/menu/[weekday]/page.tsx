'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { DishCard } from '@/components/dishes/DishCard';
import { AllergenFilter } from '@/components/menu/AllergenFilter';
import { MenuWeekSelector } from '@/components/menu/MenuWeekSelector';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { useWeekdayMenu } from '@/hooks/useMenu';
import { getWeekdayName } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Info } from 'lucide-react';
import Link from 'next/link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useTranslations } from 'next-intl';

export default function WeekdayMenuPage() {
    const params = useParams();
    const weekday = parseInt(params.weekday as string);
    const [excludedIngredients, setExcludedIngredients] = useState<string[]>([]);
    const t = useTranslations('menu');
    const tCommon = useTranslations('common');
    const { data: menu, isLoading } = useWeekdayMenu(weekday, excludedIngredients);

    // Check if this is today
    const today = new Date();
    const todayWeekday = today.getDay() === 0 ? 7 : today.getDay();
    const isToday = weekday === todayWeekday;

    // Get weekday name translation with fallback
    const weekdayNames: Record<number, string> = {
        1: t('monday'),
        2: t('tuesday'),
        3: t('wednesday'),
        4: t('thursday'),
        5: t('friday'),
        6: t('saturday'),
        7: t('sunday'),
    };

    // If translation returns the key itself (missing translation), use a fallback
    let weekdayName = weekdayNames[weekday];
    if (!weekdayName || weekdayName === `menu.${['monday','tuesday','wednesday','thursday','friday','saturday','sunday'][weekday-1]}`) {
        // Fallback: use a generic "Day X" or English name from getWeekdayName
        weekdayName = getWeekdayName(weekday) || `${tCommon('day')} ${weekday}`;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <Link href="/menu">
                        <Button variant="ghost" size="sm" className="mb-4">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            {t('backToToday')}
                        </Button>
                    </Link>
                    <h1 className="text-3xl font-bold">{t('viewingDayMenu', { day: weekdayName })}</h1>

                    {!isToday && (
                        <Alert className="mt-4">
                            <Info className="h-4 w-4" />
                            <AlertDescription>
                                {t('viewingDayMenu', { day: weekdayName })}
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                <div className="mb-8 grid gap-4 md:grid-cols-2">
                    <AllergenFilter
                        selectedIngredients={excludedIngredients}
                        onChange={setExcludedIngredients}
                    />
                    <MenuWeekSelector currentWeekday={weekday} />
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                            <p className="mt-4 text-muted-foreground">{tCommon('loading')}</p>
                        </div>
                    </div>
                ) : menu?.dishes && menu.dishes.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {menu.dishes.map((dish) => (
                            <DishCard
                                key={dish.id}
                                dish={dish}
                                isAvailableToday={isToday}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="py-12 text-center">
                        <p className="text-muted-foreground">
                            {excludedIngredients.length > 0
                                ? t('noDishesFiltered')
                                : t('noDishes')}
                        </p>
                    </div>
                )}
            </div>

            <CartDrawer />
        </div>
    );
}