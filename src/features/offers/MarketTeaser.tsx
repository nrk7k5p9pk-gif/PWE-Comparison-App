import { useTranslation } from 'react-i18next';
import { hrefFor } from '../../app/routes';
import { Button } from '../../components/Button';
import { MARKET_PACKAGES } from '../../data/marketOffers';

const PROVIDER_COUNT = new Set(MARKET_PACKAGES.map((p) => p.provider)).size;

/**
 * Hinweis auf die veröffentlichten Firmenpreise in „Meine Angebote“.
 * Ohne ihn übersehen viele den Reiter „Marktpreise“ und sehen nur die Beispiele.
 */
export function MarketTeaser({ withDemos = false }: { withDemos?: boolean }) {
  const { t } = useTranslation();
  return (
    <section
      aria-labelledby="market-teaser-title"
      className="bg-navy relative overflow-hidden rounded-[22px] px-6 py-6 text-white shadow-[var(--shadow-card)] dark:ring-1 dark:ring-white/[0.08]"
    >
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-16 size-64 rounded-full bg-[radial-gradient(closest-side,rgb(255_179_71/0.35),transparent)]"
      />
      <div className="relative flex flex-col gap-4 @md:flex-row @md:items-center @md:justify-between">
        <div className="min-w-0">
          <h2 id="market-teaser-title" className="headline text-[22px] leading-tight font-[650]">
            {t('market.teaserTitle')}
          </h2>
          <p className="mt-1.5 max-w-[52ch] text-[15px] leading-relaxed text-white/75">
            {t(withDemos ? 'market.teaserText' : 'market.teaserTextEmpty', {
              packages: MARKET_PACKAGES.length,
              providers: PROVIDER_COUNT,
            })}
          </p>
        </div>
        <Button
          href={hrefFor('offers', 'market')}
          chevron
          className="shrink-0 self-start @md:self-center"
        >
          {t('market.teaserAction')}
        </Button>
      </div>
    </section>
  );
}
