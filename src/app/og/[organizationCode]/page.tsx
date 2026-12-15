'use client';

import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

// /og/:organizationCode → /og/:organizationCode/dashboard 리다이렉션
export default function OrganizationRedirectPage() {
  const router = useRouter();
  const params = useParams();
  const organizationCode = params.organizationCode as string;

  useEffect(() => {
    router.replace(`/og/${organizationCode}/dashboard`);
  }, [router, organizationCode]);

  return null;
}
