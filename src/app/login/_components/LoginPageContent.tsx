'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import LoginScreen from '@/components/auth/login-screen';
import { matchesJuryAccount } from '@/demo/login';
import { DASHBOARD_PATH } from '@/demo/team';
import { useAuth } from '@/lib/providers/auth-provider';
import { getCallbackUrlFromSearch } from '@/lib/utils/callback-url';

export default function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { startSession } = useAuth();
  const t = useTranslations('auth');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  const enterDemo = () => {
    setPending(true);
    startSession();
    const destination = getCallbackUrlFromSearch(searchParams.toString());
    router.replace(destination?.startsWith('/og/') ? destination : DASHBOARD_PATH);
  };

  const login = async (id: string, password: string) => {
    setPending(true);
    try {
      if (await matchesJuryAccount(id, password)) {
        enterDemo();
        return;
      }
      setError(t('loginFailed'));
    } catch {
      setError(t('loginError'));
    }
    setPending(false);
  };

  return (
    <LoginScreen
      labels={{
        idPlaceholder: t('idPlaceholder'),
        passwordPlaceholder: t('passwordPlaceholder'),
        login: t('login'),
        testLogin: t('testLogin'),
        footerText: t('footerText'),
      }}
      pending={pending}
      error={error}
      onEdit={() => setError('')}
      onLogin={login}
      onTest={enterDemo}
    />
  );
}
