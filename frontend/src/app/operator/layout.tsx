'use client';

import { Navbar } from '@/components/layout/Navbar';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Role } from '@/types';

export default function OperatorLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={[Role.OPERATOR, Role.ADMIN]}>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        {children}
      </div>
    </ProtectedRoute>
  );
}
