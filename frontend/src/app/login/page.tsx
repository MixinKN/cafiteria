'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useTranslations } from 'next-intl';

export default function LoginPage() {
    const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
    const { login, register: registerUser, isLoggingIn, isRegistering } = useAuth();
    const t = useTranslations('auth');
    const tCommon = useTranslations('common');

    const loginSchema = z.object({
        email: z.string().email(t('invalidCredentials')),
        password: z.string().min(6, t('passwordMin', { min: 6 })),
    });

    const registerSchema = z.object({
        email: z.string().email(t('invalidCredentials')),
        password: z.string().min(6, t('passwordMin', { min: 6 })),
        fullName: z.string().min(2, t('nameMin', { min: 2 })),
    });

    type LoginFormData = z.infer<typeof loginSchema>;
    type RegisterFormData = z.infer<typeof registerSchema>;

    const loginForm = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
    });

    const registerForm = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
    });

    const onLogin = (data: LoginFormData) => {
        login(data);
    };

    const onRegister = (data: RegisterFormData) => {
        registerUser(data);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="text-3xl font-bold">{t('welcomeBack')}</CardTitle>
                    <CardDescription>{t('welcomeMessage')}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'login' | 'register')}>
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="login">{t('login')}</TabsTrigger>
                            <TabsTrigger value="register">{t('register')}</TabsTrigger>
                        </TabsList>

                        <TabsContent value="login">
                            <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="login-email">{t('email')}</Label>
                                    <Input
                                        id="login-email"
                                        type="email"
                                        placeholder="your@email.com"
                                        {...loginForm.register('email')}
                                    />
                                    {loginForm.formState.errors.email && (
                                        <p className="text-sm text-destructive">
                                            {loginForm.formState.errors.email.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="login-password">{t('password')}</Label>
                                    <Input
                                        id="login-password"
                                        type="password"
                                        placeholder="••••••••"
                                        {...loginForm.register('password')}
                                    />
                                    {loginForm.formState.errors.password && (
                                        <p className="text-sm text-destructive">
                                            {loginForm.formState.errors.password.message}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" className="w-full" disabled={isLoggingIn}>
                                    {isLoggingIn ? tCommon('loading') : t('signIn')}
                                </Button>

                                <div className="mt-4 text-center text-sm text-muted-foreground">
                                    <p>{t('demoAccounts')}:</p>
                                    <p>Admin: admin@example.com / admin123</p>
                                    <p>Operator: operator@example.com / operator123</p>
                                    <p>Customer: customer@example.com / customer123</p>
                                </div>
                            </form>
                        </TabsContent>

                        <TabsContent value="register">
                            <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="register-fullName">{t('fullName')}</Label>
                                    <Input
                                        id="register-fullName"
                                        type="text"
                                        placeholder="John Doe"
                                        {...registerForm.register('fullName')}
                                    />
                                    {registerForm.formState.errors.fullName && (
                                        <p className="text-sm text-destructive">
                                            {registerForm.formState.errors.fullName.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="register-email">{t('email')}</Label>
                                    <Input
                                        id="register-email"
                                        type="email"
                                        placeholder="your@email.com"
                                        {...registerForm.register('email')}
                                    />
                                    {registerForm.formState.errors.email && (
                                        <p className="text-sm text-destructive">
                                            {registerForm.formState.errors.email.message}
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="register-password">{t('password')}</Label>
                                    <Input
                                        id="register-password"
                                        type="password"
                                        placeholder="••••••••"
                                        {...registerForm.register('password')}
                                    />
                                    {registerForm.formState.errors.password && (
                                        <p className="text-sm text-destructive">
                                            {registerForm.formState.errors.password.message}
                                        </p>
                                    )}
                                </div>

                                <Button type="submit" className="w-full" disabled={isRegistering}>
                                    {isRegistering ? tCommon('loading') : t('createAccount')}
                                </Button>
                            </form>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
}