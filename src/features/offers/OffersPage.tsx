import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { PageProps } from '../../App';
import { hrefFor } from '../../app/routes';
import { Button } from '../../components/Button';
import { Narrow, PageHeader } from '../../components/Page';
import { SkeletonRows } from '../../components/Skeleton';
import { emptyOffer } from '../../data/defaults';
import type { Offer } from '../../data/types';
import { useData } from '../../store/data';
import { editDraftFor, loadDraft } from './draft';
import { OfferDetail } from './OfferDetail';
import { OfferForm } from './OfferForm';
import { MarketPage } from './MarketPage';
import { OfferList } from './OfferList';
import { OfferWizard } from './OfferWizard';

/**
 * Angebote:
 * #/offers             Firmenpreise (veröffentlichte Preise, Startansicht)
 * #/offers/market      dasselbe (ältere Links)
 * #/offers/mine        eigene Angebote und ausgewählte Firmenpakete
 * #/offers/new         Assistent (erstes eigenes Angebot) bzw. Formular
 * #/offers/<id>        Kennzahlen
 * #/offers/<id>/edit   Bearbeiten
 */
export function OffersPage({ params }: PageProps) {
  const [first, second] = params;
  if (!first || first === 'market') return <MarketPage />;
  if (first === 'mine') return <OfferList />;
  if (first === 'new') return <NewOffer />;
  return <ExistingOffer id={first} edit={second === 'edit'} />;
}

function NewOffer() {
  const hydrated = useData((s) => s.hydrated);
  const hasOwnOffers = useData((s) => s.offers.some((o) => !o.isDemo));
  // Ein frisches Angebot pro Besuch der Seite – außer es gibt einen angefangenen Entwurf
  const [initial] = useState(() => emptyOffer());
  const [draft] = useState(() => loadDraft('new'));
  if (!hydrated) return <Loading />;
  return hasOwnOffers ? (
    <OfferForm initial={initial} draft={draft} mode="new" />
  ) : (
    <OfferWizard initial={initial} draft={draft} />
  );
}

function ExistingOffer({ id, edit }: { id: string; edit: boolean }) {
  const hydrated = useData((s) => s.hydrated);
  const offer = useData((s) => s.offers.find((o) => o.id === id));
  if (!hydrated) return <Loading />;
  if (!offer) return <NotFound />;
  return edit ? <EditOffer offer={offer} /> : <OfferDetail offer={offer} />;
}

function EditOffer({ offer }: { offer: Offer }) {
  const [draft] = useState(() => editDraftFor(offer));
  return <OfferForm initial={offer} draft={draft} mode="edit" />;
}

function Loading() {
  const { t } = useTranslation();
  return (
    <Narrow>
      <div className="shimmer mb-10 h-11 w-2/3 rounded-full" />
      <SkeletonRows label={t('common.loading')} rows={4} />
    </Narrow>
  );
}

/** Fehler: sagt, was passiert ist und wie es weitergeht – ohne Entschuldigung. */
function NotFound() {
  const { t } = useTranslation();
  return (
    <Narrow>
      <PageHeader title={t('offer.notFoundTitle')} description={t('offer.notFoundText')} />
      <Button variant="secondary" href={hrefFor('offers', 'mine')}>
        {t('offer.toList')}
      </Button>
    </Narrow>
  );
}
