'use client';

import { useState } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { DishCard } from '@/components/dishes/DishCard';
import { AllergenFilter } from '@/components/menu/AllergenFilter';
import { MenuWeekSelector } from '@/components/menu/MenuWeekSelector';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { useTodayMenu } from '@/hooks/useMenu';
import { getWeekdayName } from '@/lib/utils';
import {useTranslations} from "next-intl";

export default function MenuPage() {
    const t = useTranslations('menu');
    const [excludedIngredients, setExcludedIngredients] = useState<string[]>([]);
    const { data: menu, isLoading } = useTodayMenu(excludedIngredients);

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold">{t("todaysMenu")}</h1>
                    <p className="text-muted-foreground">
                        {menu?.weekday && getWeekdayName(menu.weekday)}
                    </p>
                </div>

                <div className="mb-8 grid gap-4 md:grid-cols-2">
                    <AllergenFilter
                        selectedIngredients={excludedIngredients}
                        onChange={setExcludedIngredients}
                    />
                    <MenuWeekSelector />
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="text-center">
                            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                            <p className="mt-4 text-muted-foreground">Loading menu...</p>
                        </div>
                    </div>
                ) : menu?.dishes && menu.dishes.length > 0 ? (
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {menu.dishes.map((dish) => (
                            <DishCard
                                key={dish.id}
                                dish={dish}
                                isAvailableToday={true}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="py-12 text-center">
                        <p className="text-muted-foreground">
                            {excludedIngredients.length > 0
                                ? t("noDishesFiltered")
                                : 'No dishes available for today'}
                        </p>
                    </div>
                )}
            </div>

            <CartDrawer />
        </div>
    );
}