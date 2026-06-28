'use client';

import { MenuBuilder } from '@/components/menu/MenuBuilder';

export default function AdminMenuPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Menu Management</h1>
        <p className="text-muted-foreground">Manage weekly menu assignments</p>
      </div>

      <MenuBuilder />
    </div>
  );
}
