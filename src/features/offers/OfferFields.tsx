import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../app/usePreferences';
import { FormRow, NumberField, TextField } from '../../components/Form';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Switch } from '../../components/Switch';
import { offerGrossPrice, offerSizeKwp } from '../../data/analysis';
import { INSTALLER_SUGGESTIONS } from '../../data/installers';
import type { Offer } from '../../data/types';
import type { VatMode } from '../../engine';
import { DEFAULT_VAT_RATE } from '../../engine';
import { formatCurrency, formatNumber, formatPercent } from '../../lib/format';
import type { QuickErrors } from './validation';

/** Ändert das Angebot über eine Funktion (unveränderlich). */
export type UpdateOffer = (fn: (o: Offer) => Offer) => void;

interface FieldProps {
  offer: Offer;
  update: UpdateOffer;
  errors: QuickErrors;
  autoFocus?: boolean;
}

/** Zwei Felder nebeneinander (ab genug Breite), jedes mit eigenem Label. */
export function FieldPair({ children }: { children: ReactNode }) {
  return <div className="grid gap-x-3 gap-y-4 @md:grid-cols-2">{children}</div>;
}

export function SubField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-2 block text-[15px] font-semibold">
        {label}
      </label>
      {children}
    </div>
  );
}

function ErrorText({ show, children }: { show: boolean | undefined; children: ReactNode }) {
  if (!show) return null;
  return <p className="text-coral-ink mt-2 text-[13.5px] font-medium">{children}</p>;
}

export function InstallerFields({ offer, update, errors, autoFocus }: FieldProps) {
  const { t } = useTranslation();
  return (
    <>
      <FormRow label={t('offer.installer')} htmlFor="installer" hint={t('offer.installerHint')}>
        <TextField
          id="installer"
          value={offer.installer}
          onChange={(installer) => update((o) => ({ ...o, installer }))}
          list="installer-suggestions"
          placeholder={t('offer.installerPlaceholder')}
          invalid={errors.installer}
          autoFocus={autoFocus}
          autoComplete="organization"
        />
        <datalist id="installer-suggestions">
          {INSTALLER_SUGGESTIONS.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <ErrorText show={errors.installer}>{t('offer.errorInstaller')}</ErrorText>
      </FormRow>
    </>
  );
}

/** Angebotsdatum und „gültig bis“ – optional, steht in den Details. */
export function DateFields({ offer, update }: Pick<FieldProps, 'offer' | 'update'>) {
  const { t } = useTranslation();
  return (
    <div className="@container px-5 py-4">
      <FieldPair>
        <SubField label={t('offer.offerDate')} htmlFor="offer-date">
          <TextField
            id="offer-date"
            type="date"
            value={offer.offerDate ?? ''}
            onChange={(v) => update((o) => ({ ...o, offerDate: v || null }))}
          />
        </SubField>
        <SubField label={t('offer.validUntil')} htmlFor="valid-until">
          <TextField
            id="valid-until"
            type="date"
            value={offer.validUntil ?? ''}
            onChange={(v) => update((o) => ({ ...o, validUntil: v || null }))}
          />
        </SubField>
      </FieldPair>
    </div>
  );
}

export function PriceFields({ offer, update, errors, autoFocus }: FieldProps) {
  const { t } = useTranslation();
  const language = useLanguage();
  const gross = offerGrossPrice(offer);
  return (
    <>
      <FormRow
        label={t('offer.price')}
        htmlFor="price"
        hint={t('offer.priceHint')}
        info={t('offer.vatInfo')}
      >
        <NumberField
          id="price"
          value={offer.price}
          onChange={(price) => update((o) => ({ ...o, price }))}
          unit="€"
          min={0}
          invalid={errors.price}
          autoFocus={autoFocus}
        />
        <ErrorText show={errors.price}>{t('offer.errorPrice')}</ErrorText>
      </FormRow>
      <div className="px-5 py-4">
        <SegmentedControl<VatMode>
          label={t('offer.vatMode')}
          value={offer.vatMode}
          onChange={(vatMode) => update((o) => ({ ...o, vatMode }))}
          hint={offer.vatMode === 'unknown' ? t('offer.vatUnknownHint') : undefined}
          options={[
            { value: 'included', label: t('offer.vatIncluded') },
            { value: 'excluded', label: t('offer.vatExcluded') },
            { value: 'unknown', label: t('offer.vatUnknown') },
          ]}
        />
      </div>
      {offer.vatMode === 'excluded' && (
        <FormRow label={t('offer.vatRate')} htmlFor="vat-rate" hint={t('offer.vatRateHint')}>
          <NumberField
            id="vat-rate"
            value={Math.round(offer.vatRate * 1000) / 10}
            onChange={(v) =>
              update((o) => ({ ...o, vatRate: v === null ? DEFAULT_VAT_RATE : v / 100 }))
            }
            unit="%"
            min={0}
            max={100}
            maxFractionDigits={1}
          />
        </FormRow>
      )}
      {gross !== null && (
        <div className="flex items-baseline justify-between gap-3 px-5 py-4" aria-live="polite">
          <span className="text-ink-muted text-[15px]">{t('offer.grossPrice')}</span>
          <span className="text-right">
            <span className="headline block text-[26px] font-[650] tabular-nums">
              {formatCurrency(gross, language)}
            </span>
            {offer.vatMode === 'excluded' && offer.price !== null && (
              <span className="text-ink-muted block text-[13.5px]">
                {t('offer.grossBreakdown', {
                  net: formatCurrency(offer.price, language),
                  rate: formatPercent(offer.vatRate, language),
                  vat: formatCurrency(gross - offer.price, language),
                })}
              </span>
            )}
          </span>
        </div>
      )}
    </>
  );
}

export function SystemFields({ offer, update, errors, autoFocus }: FieldProps) {
  const { t } = useTranslation();
  const language = useLanguage();
  const kwp = offerSizeKwp(offer);
  return (
    <>
      <div className="@container px-5 py-4">
        <FieldPair>
          <SubField label={t('offer.modulePower')} htmlFor="module-power">
            <NumberField
              id="module-power"
              value={offer.modules.powerW}
              onChange={(powerW) => update((o) => ({ ...o, modules: { ...o.modules, powerW } }))}
              unit={t('units.w')}
              maxFractionDigits={0}
              min={0}
              placeholder="450"
              invalid={errors.modulePower}
              autoFocus={autoFocus}
            />
            <ErrorText show={errors.modulePower}>{t('offer.errorModulePower')}</ErrorText>
          </SubField>
          <SubField label={t('offer.moduleCount')} htmlFor="module-count">
            <NumberField
              id="module-count"
              value={offer.modules.count}
              onChange={(count) => update((o) => ({ ...o, modules: { ...o.modules, count } }))}
              unit={t('offer.pieces')}
              maxFractionDigits={0}
              min={0}
              placeholder="16"
              invalid={errors.moduleCount}
            />
            <ErrorText show={errors.moduleCount}>{t('offer.errorModuleCount')}</ErrorText>
          </SubField>
        </FieldPair>
        <p className="text-ink-muted mt-3 text-[13.5px] leading-snug">{t('offer.moduleHint')}</p>
      </div>
      <div className="flex items-baseline justify-between gap-3 px-5 py-4" aria-live="polite">
        <span className="text-ink-muted text-[15px]">{t('offer.systemSize')}</span>
        <span className="headline text-[26px] font-[650] tabular-nums">
          {kwp !== null ? (
            <>
              {formatNumber(kwp, language, 2)}{' '}
              <span className="text-ink-muted font-sans text-[15px] font-medium">kWp</span>
            </>
          ) : (
            <span className="text-ink-muted font-sans text-[15px] font-medium">
              {t('offer.systemSizeMissing')}
            </span>
          )}
        </span>
      </div>
    </>
  );
}

export function BatteryFields({ offer, update, autoFocus }: FieldProps) {
  const { t } = useTranslation();
  // Schalter und Wert getrennt: Beim Einschalten bleibt das Feld leer (keine erfundene Vorbelegung).
  const [on, setOn] = useState(offer.battery.usableKwh > 0);
  return (
    <>
      <div className="px-5 py-4">
        <Switch
          label={t('offer.hasBattery')}
          description={t('offer.hasBatteryHint')}
          checked={on}
          onChange={(next) => {
            setOn(next);
            if (!next) update((o) => ({ ...o, battery: { ...o.battery, usableKwh: 0 } }));
          }}
        />
      </div>
      {on && (
        <FormRow
          label={t('offer.batteryUsable')}
          htmlFor="battery-kwh"
          hint={t('offer.batteryUsableHint')}
          info={t('offer.batteryUsableInfo')}
        >
          <NumberField
            id="battery-kwh"
            value={offer.battery.usableKwh > 0 ? offer.battery.usableKwh : null}
            onChange={(v) =>
              update((o) => ({ ...o, battery: { ...o.battery, usableKwh: v ?? 0 } }))
            }
            unit={t('units.kwh')}
            maxFractionDigits={1}
            min={0}
            autoFocus={autoFocus}
          />
        </FormRow>
      )}
    </>
  );
}
