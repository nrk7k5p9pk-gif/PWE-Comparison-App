import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { NavItem } from '../app/navigation';
import { MAIN_NAV, SETTINGS_NAV } from '../app/navigation';
import type { AppLocation, Route } from '../app/routes';
import { hrefFor, navigationDirection } from '../app/routes';
import { PAGE_SHIFT_PX, SPRING_UI, pageVariants } from '../lib/motion';
import { BREAKPOINTS, useMediaQuery } from '../lib/useMediaQuery';
import { useSettings } from '../store/settings';
import { AppIcon } from './Logo';
import { LockIcon, SidebarIcon } from './icons';

/** Scrollbereich für den Inhalt ab iPad-Breite. */
export const SCROLL_AREA_ID = 'scroll-area';

interface AppShellProps {
  location: AppLocation;
  children: ReactNode;
}

/**
 * Grundlayout nach Fensterbreite (CLAUDE.md 5.1):
 * < 700 px Tab-Leiste unten · 700–1100 px einklappbare Seitenleiste · > 1100 px feste Seitenleiste.
 * Die Seitenleiste ist die „Marken-Fläche“ in Atlantik-Blau, der Inhalt bleibt hell und ruhig.
 */
export function AppShell({ location, children }: AppShellProps) {
  const { route } = location;
  const { t } = useTranslation();
  const isTablet = useMediaQuery(`(min-width: ${BREAKPOINTS.tablet}px)`);

  // Richtung des Seitenwechsels (+1 = weiter rechts in der Navigation bzw. tiefer, −1 = zurück).
  const [nav, setNav] = useState({ location, direction: 0 });
  if (nav.location.path !== location.path) {
    setNav({ location, direction: navigationDirection(nav.location, location) });
  }
  const shift = (nav.direction || 1) * (isTablet ? PAGE_SHIFT_PX.tablet : PAGE_SHIFT_PX.phone);

  useEffect(() => {
    // iPad: Es scrollt nur der Inhaltsbereich; Handy: die ganze Seite.
    const area = document.getElementById(SCROLL_AREA_ID);
    if (area) area.scrollTop = 0;
    window.scrollTo({ top: 0 });
  }, [location.path]);

  return (
    // Ab iPad-Breite ist die App ein fester Rahmen: Seitenleiste steht still, nur der Inhalt
    // scrollt. So wackelt beim Scrollen nichts mit (Safari-Leisten, Gummiband-Effekt).
    <div className="tablet:flex tablet:h-dvh tablet:overflow-hidden print:!block print:!h-auto print:!overflow-visible min-h-dvh">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="bg-surface text-ink sr-only z-50 print:hidden rounded-xl px-4 py-3 shadow focus:not-sr-only focus:fixed focus:top-[calc(env(safe-area-inset-top)+0.5rem)] focus:left-2"
      >
        {t('nav.skipToContent')}
      </a>
      <Sidebar route={route} />
      <div
        id={SCROLL_AREA_ID}
        className="tablet:overflow-y-auto tablet:overscroll-contain print:!overflow-visible flex min-w-0 flex-1 flex-col"
      >
        <PhoneHeader route={route} />
        <main
          id="main"
          tabIndex={-1}
          className="print:!p-0 tablet:pt-[calc(env(safe-area-inset-top)+2rem)] tablet:pb-[calc(env(safe-area-inset-bottom)+3rem)] tablet:pl-8 tablet:pr-[max(2rem,env(safe-area-inset-right))] desktop:pl-12 desktop:pr-[max(3rem,env(safe-area-inset-right))] flex-1 pt-3 pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(env(safe-area-inset-bottom)+6.5rem)] pl-[max(1rem,env(safe-area-inset-left))] outline-none"
        >
          <div className="@container relative mx-auto w-full max-w-[1080px]">
            {/* popLayout: alte Seite blendet aus, neue gleitet sofort herein – unterbrechbar, kein Stau */}
            <AnimatePresence mode="popLayout" initial={false} custom={shift}>
              <motion.div
                key={location.path}
                custom={shift}
                variants={pageVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>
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
      className={`grain tablet:flex hidden print:!hidden h-full overscroll-none dark:border-r dark:border-white/[0.06] shrink-0 flex-col overflow-hidden bg-[linear-gradient(180deg,var(--sc-navy)_0%,var(--sc-navy-deep)_100%)] pt-[calc(env(safe-area-inset-top)+1.25rem)] pb-[calc(env(safe-area-inset-bottom)+1rem)] pl-[env(safe-area-inset-left)] text-[#b9c8da] ${
        collapsed ? 'w-[84px]' : 'w-[264px]'
      }`}
    >
      {/* Sonnenschein von oben – Bezug zum Logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -z-10 size-72 -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.22),transparent)]"
      />
      <div className={`mb-8 flex items-center gap-3 px-4 ${collapsed ? 'flex-col' : ''}`}>
        <AppIcon className="size-11" />
        <span className={collapsed ? 'sr-only' : 'min-w-0 flex-1'}>
          <span className="headline block truncate text-[21px] leading-6 font-[650] text-white">
            {t('app.name')}
          </span>
          <span className="block truncate text-[13px] text-[#8aa0bb]">{t('app.region')}</span>
        </span>
        {!isDesktop && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={!collapsed}
            aria-label={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            title={collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')}
            className="press grid size-11 shrink-0 place-items-center rounded-xl text-[#8aa0bb] hover:bg-white/8 hover:text-white"
          >
            <SidebarIcon />
          </button>
        )}
      </div>

      <nav aria-label={t('nav.label')} className="isolate flex flex-1 flex-col px-3">
        <ul className="flex flex-col gap-1">
          {MAIN_NAV.map((item) => (
            <li key={item.route}>
              <SidebarLink item={item} active={route === item.route} collapsed={collapsed} />
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-col gap-3">
          {!collapsed && (
            <p className="flex items-start gap-2 px-3 text-[12.5px] leading-snug text-[#8aa0bb]">
              <LockIcon className="mt-px size-3.5 shrink-0" />
              {t('nav.privacyNote')}
            </p>
          )}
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
      className={`press relative flex min-h-12 items-center gap-3 rounded-[14px] px-3 text-[15px] font-medium ${
        collapsed ? 'justify-center' : ''
      } ${active ? 'text-white' : 'hover:bg-white/[0.06] hover:text-white'}`}
    >
      {active && (
        <motion.span
          layoutId="sidebar-indicator"
          transition={SPRING_UI}
          className="absolute inset-0 z-0 rounded-[14px] bg-white/[0.09] shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]"
          aria-hidden="true"
        >
          <span className="bg-sun absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-full shadow-[0_0_12px_2px_rgb(255_179_71/0.55)]" />
        </motion.span>
      )}
      <item.Icon className={`relative z-10 shrink-0 ${active ? 'text-sun' : ''}`} />
      <span className={collapsed ? 'sr-only' : 'relative z-10 truncate'}>{label}</span>
    </a>
  );
}

function PhoneHeader({ route }: { route: Route }) {
  const { t } = useTranslation();
  const active = route === SETTINGS_NAV.route;
  return (
    <header className="print:hidden bg-canvas/80 tablet:hidden sticky top-0 z-20 flex items-center gap-2.5 pt-[env(safe-area-inset-top)] pr-[max(0.5rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] backdrop-blur-xl backdrop-saturate-150">
      <AppIcon className="size-8" />
      <span className="headline flex-1 truncate py-3 text-[19px] font-[650]">{t('app.name')}</span>
      <a
        href={hrefFor(SETTINGS_NAV.route)}
        aria-current={active ? 'page' : undefined}
        aria-label={t(SETTINGS_NAV.labelKey)}
        className={`press grid size-11 place-items-center rounded-xl ${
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
      className="print:hidden tablet:hidden fixed inset-x-0 bottom-0 z-30 px-[max(0.75rem,env(safe-area-inset-left))] pb-[max(0.75rem,env(safe-area-inset-bottom))]"
    >
      <ul className="isolate mx-auto flex max-w-xl rounded-[26px] bg-[color-mix(in_oklab,var(--sc-navy)_88%,transparent)] p-1.5 shadow-[0_18px_40px_-12px_rgb(6_20_42/0.55)] ring-1 ring-white/10 backdrop-blur-xl">
        {MAIN_NAV.map((item) => {
          const active = route === item.route;
          return (
            <li key={item.route} className="min-w-0 flex-1">
              <a
                href={hrefFor(item.route)}
                aria-current={active ? 'page' : undefined}
                className={`press relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 px-1 pt-1.5 pb-1 text-[10.5px] font-medium ${
                  active ? 'text-white' : 'text-[#9fb2c9] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tabbar-indicator"
                    transition={SPRING_UI}
                    className="absolute inset-0 z-0 rounded-[20px] bg-white/[0.11]"
                    aria-hidden="true"
                  />
                )}
                <item.Icon className={`relative z-10 size-6 ${active ? 'text-sun' : ''}`} />
                <span className="relative z-10 max-w-full truncate">{t(item.labelKey)}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
