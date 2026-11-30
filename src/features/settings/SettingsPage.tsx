import { useTranslation } from 'react-i18next';
import { Card, Narrow, PageHeader } from '../../components/Page';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Switch } from '../../components/Switch';
import { useSystemReducedMotion } from '../../app/usePreferences';
import { LANGUAGES } from '../../i18n/languages';
import type { LanguagePreference, ThemePreference } from '../../store/settings';
import { useSettings } from '../../store/settings';

import type { PageProps } from '../../App';
import { hrefFor } from '../../app/routes';
import { ChevronRightIcon } from '../../components/icons';
import { countOverrides } from '../../data/evaluate';
import { useData } from '../../store/data';
import { BackLink } from '../../components/LinkList';
import { DataSection } from './DataSection';
import { ExpertPage } from './ExpertPage';

export function SettingsPage({ params }: PageProps) {
  if (params[0] === 'expert') return <ExpertPage />;
  return <SettingsOverview />;
}

function SettingsOverview() {
  const { t } = useTranslation();
  const {
    language,
    theme,
    reduceMotion,
    expertMode,
    setLanguage,
    setTheme,
    setReduceMotion,
    setExpertMode,
  } = useSettings();
  const ownValues = useData((s) => countOverrides(s.calc));
  const systemReducedMotion = useSystemReducedMotion();

  const languageOptions: { value: LanguagePreference; label: string }[] = [
    { value: 'system', label: t('settings.languageSystem') },
    ...LANGUAGES.map((lang) => ({ value: lang, label: t(`languages.${lang}`) })),
  ];
  const themeOptions: { value: ThemePreference; label: string }[] = [
    { value: 'system', label: t('settings.themeSystem') },
    { value: 'light', label: t('settings.themeLight') },
    { value: 'dark', label: t('settings.themeDark') },
  ];

  return (
    <Narrow>
      <BackLink href={hrefFor('more')} label={t('nav.more')} />
      <PageHeader title={t('settings.title')} />
      <div className="flex flex-col gap-4">
        <Card>
          <SegmentedControl
            label={t('settings.language')}
            value={language}
            options={languageOptions}
            onChange={setLanguage}
          />
        </Card>
        <Card>
          <SegmentedControl
            label={t('settings.appearance')}
            value={theme}
            options={themeOptions}
            onChange={setTheme}
          />
        </Card>
        <Card>
          <Switch
            label={t('settings.reduceMotion')}
            description={
              systemReducedMotion
                ? t('settings.reduceMotionSystem')
                : t('settings.reduceMotionHint')
            }
            checked={reduceMotion || systemReducedMotion}
            disabled={systemReducedMotion}
            onChange={setReduceMotion}
          />
        </Card>
        <section className="bg-surface divide-line divide-y overflow-hidden rounded-[22px] shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.06]">
          <div className="px-5 py-4">
            <Switch
              label={t('expert.switch')}
              description={t('expert.switchHint')}
              checked={expertMode}
              onChange={setExpertMode}
            />
          </div>
          {expertMode && (
            <a
              href={hrefFor('settings', 'expert')}
              className="group hover:bg-surface-muted/50 flex min-h-14 items-center gap-3 px-5 py-3"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold">{t('expert.title')}</span>
                <span className="text-ink-muted block text-[13.5px]">
                  {ownValues > 0
                    ? t('expert.ownValues', { count: ownValues })
                    : t('expert.allDefault')}
                </span>
              </span>
              <ChevronRightIcon className="text-ink-muted size-5 transition-transform group-hover:translate-x-0.5" />
            </a>
          )}
        </section>
        <DataSection />
        <Card>
          <h2 className="font-semibold">{t('settings.about')}</h2>
          <p className="text-ink-muted mt-1">{t('settings.privacy')}</p>
          <p className="text-ink-muted mt-3 text-sm">
            {t('settings.version', { version: __APP_VERSION__ })}
          </p>
        </Card>
      </div>
    </Narrow>
  );
}
