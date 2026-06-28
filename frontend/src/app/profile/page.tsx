'use client';

import { Navbar } from '@/components/layout/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';
import { formatDateTime } from '@/lib/utils';
import { Mail, User, Calendar, Shield } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function ProfilePage() {
  const { user } = useAuth();
  const tProfile = useTranslations('profile');
  const tAuth = useTranslations('auth');

  if (!user) return null;

  const formattedDate = user.createdAt ? formatDateTime(user.createdAt) : '';

  // Translate role
  const roleMap: Record<string, string> = {
    ADMIN: tProfile('roles.ADMIN'),
    OPERATOR: tProfile('roles.OPERATOR'),
    CUSTOMER: tProfile('roles.CUSTOMER'),
  };
  const translatedRole = roleMap[user.role] || user.role;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">{tProfile('title')}</h1>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{tProfile('personalInfo')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <User className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">{tAuth('fullName')}</p>
                  <p className="font-medium">{user.fullName}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">{tAuth('email')}</p>
                  <p className="font-medium">{user.email}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Shield className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">{tProfile('role')}</p>
                  <p className="font-medium">{translatedRole}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">{tProfile('memberSince')}</p>
                  <p className="font-medium">{formattedDate}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}