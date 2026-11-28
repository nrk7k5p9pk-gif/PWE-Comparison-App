import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { NavItem } from '../app/navigation';
import { MAIN_NAV, SETTINGS_NAV } from '../app/navigation';
import type { Route } from '../app/routes';
import { hrefFor } from '../app/routes';
import { BREAKPOINTS, useMediaQuery } from '../lib/useMediaQuery';
import { useSettings } from '../store/settings';
import { SidebarIcon } from './icons';

const logoSrc = `${import.meta.env.BASE_URL}favicon.svg`;

interface AppShellProps {
  route: Route;
  children: ReactNode;
}

/**
 * Grundlayout nach Fensterbreite (CLAUDE.md 5.1):
 * < 700 px Tab-Leiste unten · 700–1100 px einklappbare Seitenleiste · > 1100 px feste Seitenleiste.
 */
export function AppShell({ route, children }: AppShellProps) {
  const { t } = useTranslation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  return (
    <div className="tablet:flex min-h-dvh">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="bg-surface text-ink sr-only z-50 rounded-xl px-4 py-3 shadow focus:not-sr-only focus:fixed focus:top-[calc(env(safe-area-inset-top)+0.5rem)] focus:left-2"
      >
        {t('nav.skipToContent')}
      </a>
      <Sidebar route={route} />
      <div className="flex min-w-0 flex-1 flex-col">
        <PhoneHeader route={route} />
        <main
          id="main"
          tabIndex={-1}
          className="tablet:pt-[calc(env(safe-area-inset-top)+2.5rem)] tablet:pb-[calc(env(safe-area-inset-bottom)+2.5rem)] tablet:pl-10 tablet:pr-[max(2.5rem,env(safe-area-inset-right))] flex-1 pt-4 pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(env(safe-area-inset-bottom)+6rem)] pl-[max(1rem,env(safe-area-inset-left))] outline-none"
        >
          <div className="@container mx-auto w-full max-w-3xl">{children}</div>
        </main>
      </div>
      <TabBar route={route} />
    </div>
  );
}

function Sidebar({ route }: { route: Route }) {
  const { t } = useTranslation();
  const isDesktop = useMediaQuery(`(min-width: ${BREAKPOINTS.desktop}px)`);
  const sidebarCollapsed = useSettings((s) => s.sidebarCollapsed);
  const toggleSidebar = useSettings((s) => s.toggleSidebar);
  const collapsed = !isDesktop && sidebarCollapsed;

  return (
    <aside
      className={`border-line bg-surface/80 tablet:flex sticky top-0 hidden h-dvh shrink-0 flex-col border-r pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+1rem)] pl-[env(safe-area-inset-left)] backdrop-blur-xl transition-[width] duration-200 ${
        collapsed ? 'w-[76px]' : 'w-64'
      }`}
    >
      <div className={`mb-6 flex items-center gap-2 px-3 ${collapsed ? 'flex-col' : ''}`}>
        <img src={logoSrc} alt="" className="size-9 shrink-0 rounded-[10px]" />
        <span className={collapsed ? 'sr-only' : 'min-w-0 flex-1 truncate text-lg font-semibold'}>
          {t('app.name')}
        </span>
        {!isDesktop && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={!collapsed}
            aria-label={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            title={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            className="text-ink-muted hover:bg-surface-muted hover:text-ink grid size-11 shrink-0 place-items-center rounded-xl transition-colors"
          >
            <SidebarIcon />
          </button>
        )}
      </div>

      <nav aria-label={t('nav.label')} className="flex flex-1 flex-col px-3">
        <ul className="flex flex-col gap-1">
          {MAIN_NAV.map((item) => (
            <li key={item.route}>
              <SidebarLink item={item} active={route === item.route} collapsed={collapsed} />
            </li>
          ))}
        </ul>
        <div className="mt-auto">
          <SidebarLink
            item={SETTINGS_NAV}
            active={route === SETTINGS_NAV.route}
            collapsed={collapsed}
          />
        </div>
      </nav>
    </aside>
  );
}

function SidebarLink({
  item,
  active,
  collapsed,
}: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
}) {
  const { t } = useTranslation();
  const label = t(item.labelKey);
  return (
    <a
      href={hrefFor(item.route)}
      aria-current={active ? 'page' : undefined}
      title={collapsed ? label : undefined}
      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors ${
        collapsed ? 'justify-center' : ''
      } ${
        active
          ? 'bg-accent-soft text-accent-ink'
          : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
      }`}
    >
      <item.Icon className={`shrink-0 ${active ? 'text-accent-strong' : ''}`} />
      <span className={collapsed ? 'sr-only' : 'truncate'}>{label}</span>
    </a>
  );
}

function PhoneHeader({ route }: { route: Route }) {
  const { t } = useTranslation();
  const active = route === SETTINGS_NAV.route;
  return (
    <header className="border-line bg-canvas/80 tablet:hidden sticky top-0 z-20 flex items-center gap-2 border-b pt-[env(safe-area-inset-top)] pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] backdrop-blur-xl">
      <img src={logoSrc} alt="" className="size-7 rounded-[8px]" />
      <span className="flex-1 truncate py-3 text-[17px] font-semibold">{t('app.name')}</span>
      <a
        href={hrefFor(SETTINGS_NAV.route)}
        aria-current={active ? 'page' : undefined}
        aria-label={t(SETTINGS_NAV.labelKey)}
        className={`grid size-11 place-items-center rounded-xl transition-colors ${
          active ? 'text-accent-strong' : 'text-ink-muted hover:text-ink'
        }`}
      >
        <SETTINGS_NAV.Icon />
      </a>
    </header>
  );
}

function TabBar({ route }: { route: Route }) {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t('nav.label')}
      className="border-line bg-surface/85 tablet:hidden fixed inset-x-0 bottom-0 z-30 border-t pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] backdrop-blur-xl"
    >
      <ul className="mx-auto flex max-w-xl">
        {MAIN_NAV.map((item) => {
          const active = route === item.route;
          return (
            <li key={item.route} className="min-w-0 flex-1">
              <a
                href={hrefFor(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 pt-1.5 pb-1 text-[11px] font-medium transition-colors ${
                  active ? 'text-accent-strong' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <item.Icon className="size-6" />
                <span className="max-w-full truncate">{t(item.labelKey)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
