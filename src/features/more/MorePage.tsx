import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import {
  CodeIcon,
  DocumentIcon,
  HouseholdIcon,
  KnowledgeIcon,
  LockIcon,
  ScaleIcon,
  SettingsIcon,
  ShieldIcon,
  SunIcon,
} from '../../components/icons';
import { LIST_SURFACE, ListButton, ListLink } from '../../components/LinkList';
import { useSettings } from '../../store/settings';
import { Narrow, PageHeader } from '../../components/Page';
import { staggerContainer, staggerItem } from '../../lib/motion';

/** „Mehr“: alles, was man nicht bei jedem Besuch braucht – an einem Ort. */
export function MorePage() {
  const { t } = useTranslation();
  const setOnboardingSeen = useSettings((s) => s.setOnboardingSeen);
  const general = [
    {
      href: hrefFor('profile'),
      title: t('more.profile'),
      summary: t('more.profileHint'),
      Icon: HouseholdIcon,
    },
    {
      href: hrefFor('knowledge'),
      title: t('more.knowledge'),
      summary: t('more.knowledgeHint'),
      Icon: KnowledgeIcon,
    },
    {
      href: hrefFor('settings'),
      title: t('more.settings'),
      summary: t('more.settingsHint'),
      Icon: SettingsIcon,
    },
  ];
  const legal = [
    { href: hrefFor('legal', 'imprint'), title: t('legal.imprint.title'), Icon: DocumentIcon },
    { href: hrefFor('legal', 'privacy'), title: t('legal.privacy.title'), Icon: ShieldIcon },
    { href: hrefFor('legal', 'terms'), title: t('legal.terms.title'), Icon: ScaleIcon },
    { href: hrefFor('legal', 'licenses'), title: t('legal.licenses.title'), Icon: CodeIcon },
  ];
  return (
    <Narrow>
      <PageHeader title={t('more.title')} />
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-col gap-9"
      >
        <motion.ul variants={staggerItem} className={LIST_SURFACE}>
          {general.map((item) => (
            <li key={item.href}>
              <ListLink {...item} />
            </li>
          ))}
          <li>
            <ListButton
              onClick={() => setOnboardingSeen(false)}
              title={t('onboarding.reopen')}
              summary={t('onboarding.reopenHint')}
              Icon={SunIcon}
            />
          </li>
        </motion.ul>
        <motion.section variants={staggerItem} aria-labelledby="legal-title">
          <h2 id="legal-title" className="headline mb-3 px-1 text-[22px] font-[650]">
            {t('more.legal')}
          </h2>
          <ul className={LIST_SURFACE}>
            {legal.map((item) => (
              <li key={item.href}>
                <ListLink {...item} />
              </li>
            ))}
          </ul>
        </motion.section>
        <motion.p
          variants={staggerItem}
          className="text-ink-muted flex items-start gap-2 px-1 text-[14px] leading-relaxed"
        >
          <LockIcon className="mt-0.5 size-4 shrink-0" />
          <span>
            {t('nav.privacyNote')} {t('settings.version', { version: __APP_VERSION__ })}
          </span>
        </motion.p>
      </motion.div>
    </Narrow>
  );
}
