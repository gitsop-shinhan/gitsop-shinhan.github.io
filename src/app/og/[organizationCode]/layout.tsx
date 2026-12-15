'use client';

import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Layout, theme } from 'antd';
import { useAuth } from '@/lib/providers/auth-provider';
import { useSidebarPreference } from '@/lib/providers/sidebar-preference-provider';
import { notFound, useParams, usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { AppHeader, BasicModal, Sidebar } from '@/components/layout';
import { createAppHeaderSearchActions } from '@/components/layout/app-header/search-actions';
import { DEMO_ORGANIZATION } from '@/demo/team';
import { quickLinks } from '@/lib/layout/header-quick-links';

const { Content } = Layout;

const HEADER_HEIGHT = 'var(--header-height, 64px)';
const SIDEBAR_WIDTH = 236;
const SIDEBAR_WIDTH_COLLAPSED = 76;

export default function OrganizationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const { logout } = useAuth();
  const { collapsed, setCollapsed } = useSidebarPreference();
  const tNav = useTranslations('nav');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const pathname = usePathname().replace(/\/$/, '');
  const queryClient = useQueryClient();
  const params = useParams();
  const { token } = theme.useToken();

  const organizationCode = params.organizationCode as string;
  const usesLayoutBackground = pathname === `/og/${organizationCode}/dashboard`
    || pathname === `/og/${organizationCode}/merge-requests`;
  const headerSearchActions = useMemo(
    () =>
      createAppHeaderSearchActions({
        organizationCode,
        queryClient,
        navigate: (href) => {
          router.push(href);
        },
      }),
    [organizationCode, queryClient, router],
  );

  if (organizationCode !== DEMO_ORGANIZATION) notFound();

  const sidebarWidth = collapsed ? SIDEBAR_WIDTH_COLLAPSED : SIDEBAR_WIDTH;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AppHeader
        organizationCode={organizationCode}
        collapsed={collapsed}
        onLogoutClick={() => setLogoutModalOpen(true)}
        searchActions={headerSearchActions}
        quickLinks={quickLinks}
      />

      <BasicModal
        open={logoutModalOpen}
        title={tNav('logout')}
        onCancel={() => setLogoutModalOpen(false)}
        footer={(
          <>
            <BasicModal.CancelButton onClick={() => setLogoutModalOpen(false)}>
              {tCommon('cancel')}
            </BasicModal.CancelButton>
            <BasicModal.ConfirmButton onClick={() => { setLogoutModalOpen(false); logout(); }}>
              {tNav('logout')}
            </BasicModal.ConfirmButton>
          </>
        )}
      >
        {tNav('logoutConfirm')}
      </BasicModal>

      <Sidebar
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
      />

      <Layout
        style={{
          marginLeft: sidebarWidth,
          marginTop: HEADER_HEIGHT,
          transition: 'margin-left 0.2s ease',
          height: `calc(100vh - ${HEADER_HEIGHT})`,
        }}
      >
        <Content
          style={{
            background: usesLayoutBackground ? token.colorBgLayout : token.colorBgBase,
            height: '100%',
            overflow: 'auto',
            scrollbarGutter: pathname === `/og/${organizationCode}/dashboard/activity` ? 'stable' : undefined,
          }}
        >
          <div>
            {children}
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
