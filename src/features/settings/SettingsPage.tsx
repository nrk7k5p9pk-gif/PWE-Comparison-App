import { useTranslation } from 'react-i18next';
import { Card, Narrow, PageHeader } from '../../components/Page';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Switch } from '../../components/Switch';
import { useSystemReducedMotion } from '../../app/usePreferences';
import { LANGUAGES } from '../../i18n/languages';
import type { LanguagePreference, ThemePreference } from '../../store/settings';
import { useSettings } from '../../store/settings';

export function SettingsPage() {
  const { t } = useTranslation();
  const { language, theme, reduceMotion, setLanguage, setTheme, setReduceMotion } = useSettings();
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
