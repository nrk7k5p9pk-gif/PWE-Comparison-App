import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { SPRING_UI } from '../../lib/motion';

/** Umschalter zwischen eigenen Angeboten und Marktpreisen (gleitende Markierung wie in der Navigation). */
export function OffersTabs({ active }: { active: 'own' | 'market' }) {
  const { t } = useTranslation();
  const tabs = [
    { id: 'own' as const, label: t('market.tabOwn'), href: hrefFor('offers') },
    { id: 'market' as const, label: t('market.tabMarket'), href: hrefFor('offers', 'market') },
  ];
  return (
    <nav aria-label={t('market.tabsLabel')} className="mb-7 -mt-2">
      <ul className="bg-surface-muted isolate inline-flex rounded-full p-1">
        {tabs.map((tab) => {
          const on = tab.id === active;
          return (
            <li key={tab.id}>
              <a
                href={tab.href}
                aria-current={on ? 'page' : undefined}
                className={`press relative flex min-h-11 items-center rounded-full px-5 text-[15px] font-semibold ${
                  on ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="offers-tab"
                    transition={SPRING_UI}
                    className="bg-surface absolute inset-0 -z-10 rounded-full shadow-[0_1px_3px_rgb(11_27_47/0.12)] dark:bg-white/10"
                  />
                )}
                {tab.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
