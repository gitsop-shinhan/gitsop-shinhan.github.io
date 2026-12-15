import type { LoginScreenProps } from '@/components/auth/login-screen';

export const loginScreenScenarios = {
  happyPath: {
    labels: {
      idPlaceholder: 'Enter your ID',
      passwordPlaceholder: 'Enter your password',
      login: 'Login',
      footerText: 'Shinhan DevSecOps Platform',
    },
    onLogin: () => {},
    onTest: () => {},
  } satisfies LoginScreenProps,
};
