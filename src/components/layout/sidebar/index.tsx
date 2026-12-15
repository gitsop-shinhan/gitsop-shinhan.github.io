'use client';

import { useEffect, useState } from 'react';
import { Layout, Menu } from 'antd';
import { AppIcon, DownOutlined, UpOutlined, type AppIconName } from '@/components/common/icons';
import type { MenuProps } from 'antd';
import { UNSAVED_CHANGES_NAVIGATION_CLASSNAME } from '@/lib/unsaved-changes-navigation';
import { usePathname, useRouter, useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import styles from './layout.module.css';

const { Sider } = Layout;

const HEADER_HEIGHT = 'var(--header-height, 64px)';
const SIDEBAR_WIDTH = 236;
const SIDEBAR_WIDTH_COLLAPSED = 76;
const SECURITY_SCAN_TYPES = ['sast', 'opensource', 'dast', 'container'] as const;
const PMS_MENU_KEYS = ['projects', 'tasks', 'kanban', 'milestones'] as const;

type SecurityScanTypeKey = typeof SECURITY_SCAN_TYPES[number];

interface SubMenuItem {
  key: string;
  label: string;
}

interface MenuDefinition {
  key: string;
  icon: AppIconName;
  label: string;
  subItems?: SubMenuItem[];
}

interface SidebarProps {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}

export default function Sidebar({ collapsed, onCollapsedChange }: SidebarProps) {
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const router = useRouter();
  const pathname = usePathname().replace(/\/$/, '');
  const params = useParams();
  const t = useTranslations('nav');
  const organizationCode = params.organizationCode as string;
  const basePath = `/og/${organizationCode}`;
  const pathAfterOrg = pathname.startsWith(basePath)
    ? pathname.slice(basePath.length) || '/'
    : pathname;

  const getSelectedKey = () => {
    if (pathAfterOrg.startsWith('/securities')) {
      const pathSegments = pathAfterOrg.split('/').filter(Boolean);
      const maybeScanType = pathSegments[1];
      if ((SECURITY_SCAN_TYPES as readonly string[]).includes(maybeScanType)) {
        return maybeScanType;
      }
      return 'security-menu';
    }
    if (pathAfterOrg === '/dashboard' || pathAfterOrg === '' || pathAfterOrg === '/') return 'dashboard';
    if (pathAfterOrg.startsWith('/groups')) return 'groups';
    if (pathAfterOrg.startsWith('/merge-requests')) return 'merge-requests';
    if (pathAfterOrg.startsWith('/deployments')) return 'deploy-request';
    if (pathAfterOrg.startsWith('/projects/milestones')) return 'milestones';
    if (pathAfterOrg.startsWith('/projects/tasks')) return 'tasks';
    if (pathAfterOrg.startsWith('/projects/kanban')) return 'kanban';
    if (pathAfterOrg.startsWith('/projects')) return 'projects';
    if (pathAfterOrg.startsWith('/security')) return 'security-menu';
    return '';
  };

  const selectedKey = getSelectedKey();
  const resolveParentMenuKey = (key: string): string | null => {
    if ((SECURITY_SCAN_TYPES as readonly string[]).includes(key)) {
      return 'security-menu';
    }

    if ((PMS_MENU_KEYS as readonly string[]).includes(key)) {
      return 'pms';
    }

    return null;
  };
  const expandedMenuKey = resolveParentMenuKey(selectedKey);

  useEffect(() => {
    if (collapsed && openKeys.length > 0) {
      setOpenKeys([]);
    }
  }, [collapsed, openKeys]);

  useEffect(() => {
    if (collapsed) {
      return;
    }

    setOpenKeys((previousKeys) => {
      if (previousKeys.length === 0) {
        return previousKeys;
      }

      if (!expandedMenuKey) {
        return [];
      }

      if (previousKeys.length === 1 && previousKeys[0] === expandedMenuKey) {
        return previousKeys;
      }

      return [expandedMenuKey];
    });
  }, [collapsed, expandedMenuKey]);

  const pmsSubItems: SubMenuItem[] = [
    { key: 'projects', label: t('projectList') },
    { key: 'tasks', label: t('tickets') },
    { key: 'kanban', label: t('kanbanBoard') },
    { key: 'milestones', label: t('milestones') },
  ];

  const securitySubItems: SubMenuItem[] = [
    { key: 'sast', label: t('securityTypes.sast') },
    { key: 'opensource', label: t('securityTypes.opensource') },
    { key: 'dast', label: t('securityTypes.dast') },
    { key: 'container', label: t('securityTypes.container') },
  ];

  const menuDefinitions: MenuDefinition[] = [
    { key: 'dashboard', icon: 'ShiIconHome', label: t('dashboard') },
    { key: 'groups', icon: 'ShiIconBook', label: t('gitRepository') },
    { key: 'merge-requests', icon: 'ShiIconMergeRequest', label: t('mergeRequest') },
    { key: 'deploy-request', icon: 'ShiIconUpload', label: t('deployTransfer') },
    { key: 'security-menu', icon: 'ShiIconKey', label: t('securityMenu'), subItems: securitySubItems },
    { key: 'pms', icon: 'ShiIconMenu', label: t('pms'), subItems: pmsSubItems },
  ];

  const renderMenuIcon = (definition: Pick<MenuDefinition, 'icon'>) => (
    <AppIcon name={definition.icon} className={styles.menuIconSvg} />
  );

  const navigateSecurityMenu = (scanType: SecurityScanTypeKey) => {
    router.push(`${basePath}/securities/${scanType}`);
  };

  const mainMenuItems: MenuProps['items'] = menuDefinitions.map((definition) => {
    if (definition.subItems) {
      return {
        key: definition.key,
        icon: renderMenuIcon(definition),
        label: definition.label,
        popupClassName: styles.sidebarSubmenuPopup,
        children: definition.subItems.map((item) => ({
          key: item.key,
          label: item.label,
          className: UNSAVED_CHANGES_NAVIGATION_CLASSNAME,
        })),
      };
    }

    return {
      key: definition.key,
      icon: renderMenuIcon(definition),
      label: definition.label,
      className: UNSAVED_CHANGES_NAVIGATION_CLASSNAME,
    };
  });

  const renderSubmenuPopup: MenuProps['popupRender'] = (originNode, info) => {
    if (!collapsed) {
      return originNode;
    }

    const definition = menuDefinitions.find((item) => item.key === info.keys[0]);

    if (!definition?.subItems) {
      return originNode;
    }

    const active = definition.subItems.some((item) => item.key === selectedKey);

    return (
      <div className={styles.sidebarSubmenuPopupContent}>
        <div
          className={`${styles.sidebarSubmenuPopupHeader} ${active ? styles.sidebarSubmenuPopupHeaderActive : ''}`}
        >
          {renderMenuIcon(definition)}
          <span>{definition.label}</span>
        </div>
        {originNode}
      </div>
    );
  };

  const bottomMenuItems: MenuProps['items'] = [
    {
      key: 'collapse',
      icon: (
        <AppIcon
          name={collapsed ? 'ShiIconArrowRight' : 'ShiIconArrowLeft'}
          className={styles.menuIconSvg}
        />
      ),
      label: collapsed ? t('expandSidebar') : t('collapseSidebar'),
    },
  ];

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    switch (key) {
      case 'dashboard':
        router.push(`${basePath}/dashboard`);
        break;
      case 'groups':
        router.push(`${basePath}/groups`);
        break;
      case 'merge-requests':
        router.push(`${basePath}/merge-requests`);
        break;
      case 'deploy-request':
        router.push(`${basePath}/deployments`);
        break;
      case 'projects':
        router.push(`${basePath}/projects`);
        break;
      case 'tasks':
        router.push(`${basePath}/projects/tasks`);
        break;
      case 'kanban':
        router.push(`${basePath}/projects/kanban`);
        break;
      case 'milestones':
        router.push(`${basePath}/projects/milestones`);
        break;
      case 'sast':
      case 'dast':
      case 'opensource':
      case 'container':
        navigateSecurityMenu(key);
        break;
      case 'collapse':
        if (!collapsed) {
          setOpenKeys([]);
        }
        onCollapsedChange(!collapsed);
        break;
      default:
        break;
    }
  };

  const menuClassName = `${styles.sidebarMenu} ${collapsed ? styles.sidebarMenuCollapsed : ''}`;
  return (
    <Sider
      className="ant-menu-css-var"
      width={SIDEBAR_WIDTH}
      collapsedWidth={SIDEBAR_WIDTH_COLLAPSED}
      collapsed={collapsed}
      trigger={null}
      style={{
        background: 'var(--ant-menu-item-bg)',
        boxShadow: '1px 0 0 0 var(--color-border)',
        position: 'fixed',
        left: 0,
        top: HEADER_HEIGHT,
        bottom: 0,
        height: `calc(100vh - ${HEADER_HEIGHT})`,
        zIndex: 100,
        overflow: 'hidden',
      }}
    >
      <div className={styles.sidebarBody}>
        <div className={styles.menuScrollArea}>
          <div className={menuClassName}>
            <Menu
              mode="inline"
              inlineCollapsed={collapsed}
              selectedKeys={[selectedKey]}
              openKeys={collapsed ? undefined : openKeys}
              expandIcon={collapsed ? undefined : ({ isOpen }) => (
                isOpen ? <UpOutlined className={styles.submenuExpandIcon} /> : <DownOutlined className={styles.submenuExpandIcon} />
              )}
              popupRender={renderSubmenuPopup}
              onOpenChange={(keys) => {
                if (!collapsed) {
                  setOpenKeys(keys.slice(-1));
                }
              }}
              onClick={handleMenuClick}
              items={mainMenuItems}
              style={{ border: 'none', background: 'transparent' }}
            />
          </div>
        </div>

        <div className={styles.bottomMenuSection}>
          <div className={styles.bottomDivider} />
          <div className={menuClassName}>
            <Menu
              mode="inline"
              inlineCollapsed={collapsed}
              selectedKeys={[]}
              onClick={handleMenuClick}
              items={bottomMenuItems}
              style={{ border: 'none', background: 'transparent' }}
            />
          </div>
        </div>
      </div>
    </Sider>
  );
}
