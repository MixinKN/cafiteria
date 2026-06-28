'use client';

import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

const languages = {
    en: { name: 'English', flag: '🇬🇧' },
    ru: { name: 'Русский', flag: '🇷🇺' },
};

export function LanguageSwitcher() {
    const router = useRouter();
    const locale = useLocale();

    const switchLanguage = async (newLocale: string) => {
        document.cookie = `locale=${newLocale}; path=/; max-age=31536000`;
        router.refresh(); // Чтобы SSR поднялся в новой локали
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Globe className="h-5 w-5" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {Object.entries(languages).map(([code, { name, flag }]) => (
                    <DropdownMenuItem
                        key={code}
                        onClick={() => switchLanguage(code)}
                        className={locale === code ? 'bg-accent' : ''}
                    >
                        <span className="mr-2">{flag}</span>
                        {name}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}