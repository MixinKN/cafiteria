'use client';

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar } from 'lucide-react';
import { getWeekdayName } from '@/lib/utils';

interface MenuWeekSelectorProps {
  currentWeekday?: number;
}

export function MenuWeekSelector({ currentWeekday }: MenuWeekSelectorProps) {
  const weekdays = [1, 2, 3, 4, 5, 6, 7];
  const today = new Date().getDay() === 0 ? 7 : new Date().getDay();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Browse by Day
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-2">
          {weekdays.map((weekday) => (
            <Link key={weekday} href={`/menu/${weekday}`}>
              <Button
                variant={currentWeekday === weekday ? 'default' : 'outline'}
                size="sm"
                className="w-full"
              >
                <div className="text-center">
                  <div className="text-xs">{getWeekdayName(weekday).slice(0, 3)}</div>
                  {weekday === today && !currentWeekday && (
                    <div className="text-xs font-bold">Today</div>
                  )}
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
