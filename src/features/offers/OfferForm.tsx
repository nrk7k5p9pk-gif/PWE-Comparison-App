import { useState } from 'react';
import { useToast } from '../../store/toast';
import { DraftNotice } from './DraftNotice';
import type { OfferDraft } from './draft';
import { clearDraft, useDraftAutosave } from './draft';
import { useTranslation } from 'react-i18next';
import { hrefFor, navigate } from '../../app/routes';
import { useLanguage } from '../../app/usePreferences';
import { Button } from '../../components/Button';
import {
  ChecklistRow,
  Disclosure,
  FormRow,
  FormSection,
  NumberField,
  TextArea,
  TextField,
} from '../../components/Form';
import { Narrow, PageHeader } from '../../components/Page';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Switch } from '../../components/Switch';
import { offerSizeKwp } from '../../data/analysis';
import type {
  InverterPhases,
  InverterTopology,
  ModuleType,
  Offer,
  OfferWarranties,
} from '../../data/types';
import { SCOPE_ITEMS } from '../../data/types';
import { formatDate, formatNumber } from '../../lib/format';
import { useData } from '../../store/data';
import { Attachments } from './Attachments';
import type { UpdateOffer } from './OfferFields';
import {
  BatteryFields,
  DateFields,
  FieldPair,
  InstallerFields,
  PriceFields,
  SubField,
  SystemFields,
} from './OfferFields';
import { isValid, validateQuick } from './validation';

/** Angebot erfassen oder bearbeiten: Schnell-Erfassung + aufklappbare Details (CLAUDE.md 4.2). */
export function OfferForm({
  initial,
  mode,
  draft,
}: {
  initial: Offer;
  mode: 'new' | 'edit';
  draft?: OfferDraft | null;
}) {
  const { t } = useTranslation();
  const saveOffer = useData((s) => s.saveOffer);
  // Ausgangsstand festhalten: Nach dem Speichern ändert sich `initial`, der Entwurf soll aber weg sein.
  const [pristine] = useState(initial);
  const [offer, setOffer] = useState(draft?.offer ?? pristine);
  const [restored, setRestored] = useState(Boolean(draft));
  const draftKey = mode === 'new' ? 'new' : pristine.id;
  useDraftAutosave(draftKey, pristine, offer, 0, mode === 'edit' ? pristine.updatedAt : null);
  const [attempted, setAttempted] = useState(false);
  const update: UpdateOffer = (fn) => setOffer((o) => fn(o));
  const errors = attempted ? validateQuick(offer) : {};

  const save = () => {
    setAttempted(true);
    if (!isValid(validateQuick(offer))) {
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    clearDraft(draftKey);
    saveOffer({ ...offer, installer: offer.installer.trim() });
    useToast.getState().show(t('offer.savedToast'));
    navigate('offers', offer.id);
  };

  return (
    <Narrow>
      <PageHeader
        title={mode === 'new' ? t('offer.newTitle') : t('offer.editTitle')}
        description={mode === 'new' ? t('offer.newDescription') : offer.installer}
      />
      {restored && (
        <DraftNotice
          onDiscard={() => {
            setOffer(pristine);
            setAttempted(false);
            setRestored(false);
            clearDraft(draftKey);
          }}
        />
      )}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="flex flex-col gap-9"
      >
        <FormSection title={t('offer.quickTitle')} description={t('offer.quickDescription')}>
          <InstallerFields offer={offer} update={update} errors={errors} />
          <PriceFields offer={offer} update={update} errors={errors} />
          <SystemFields offer={offer} update={update} errors={errors} />
          <BatteryFields offer={offer} update={update} errors={errors} />
        </FormSection>

        <FormSection title={t('offer.detailsTitle')} description={t('offer.detailsDescription')}>
          <Details offer={offer} update={update} />
        </FormSection>

        {/* Aktionen bleiben erreichbar – auf dem Handy über der Tab-Leiste */}
        <div className="tablet:bottom-[calc(env(safe-area-inset-bottom)+1rem)] sticky bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+5rem)] z-20 flex justify-center">
          <div className="bg-surface/85 ring-line flex items-center gap-2 rounded-full p-1.5 shadow-[var(--shadow-lift)] ring-1 backdrop-blur-xl">
            <Button
              variant="quiet"
              href={mode === 'edit' ? hrefFor('offers', offer.id) : hrefFor('offers', 'mine')}
              onClick={() => clearDraft(draftKey)}
            >
              {t('common.cancel')}
            </Button>
            <Button type="submit">{t('offer.save')}</Button>
          </div>
        </div>
      </form>
    </Narrow>
  );
}

function Details({ offer, update }: { offer: Offer; update: UpdateOffer }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const m = offer.modules;
  const inv = offer.inverter;
  const bat = offer.battery;
  const w = offer.warranties;
  const scopeCount = SCOPE_ITEMS.filter((k) => offer.scope[k]).length;
  const kwp = offerSizeKwp(offer);
  const specific =
    offer.claimedAnnualProductionKwh !== null && kwp
      ? Math.round(offer.claimedAnnualProductionKwh / kwp)
      : null;
  const join = (...parts: (string | null | false | undefined)[]) =>
    parts.filter(Boolean).join(' ') || t('offer.notYetEntered');
  const setW = (key: keyof OfferWarranties) => (v: number | null) =>
    update((o) => ({ ...o, warranties: { ...o.warranties, [key]: v } }));

  return (
    <>
      <Disclosure
        title={t('offer.datesTitle')}
        summary={
          offer.offerDate || offer.validUntil
            ? [
                offer.offerDate && formatDate(offer.offerDate, language),
                offer.validUntil &&
                  t('offer.validUntilSummary', { date: formatDate(offer.validUntil, language) }),
              ]
                .filter(Boolean)
                .join(', ')
            : t('offer.notYetEntered')
        }
      >
        <DateFields offer={offer} update={update} />
      </Disclosure>

      <Disclosure
        title={t('offer.paymentTitle')}
        summary={
          offer.downPaymentPercent !== null
            ? t('offer.downPaymentSummary', { value: offer.downPaymentPercent })
            : t('offer.notYetEntered')
        }
      >
        <FormRow
          label={t('offer.downPayment')}
          htmlFor="down-payment"
          hint={t('offer.downPaymentHint')}
        >
          <NumberField
            id="down-payment"
            value={offer.downPaymentPercent}
            onChange={(downPaymentPercent) => update((o) => ({ ...o, downPaymentPercent }))}
            unit="%"
            min={0}
            max={100}
            maxFractionDigits={0}
          />
        </FormRow>
        <FormRow label={t('offer.paymentPlan')} htmlFor="payment-plan">
          <TextField
            id="payment-plan"
            value={offer.paymentPlan}
            onChange={(paymentPlan) => update((o) => ({ ...o, paymentPlan }))}
            placeholder={t('offer.paymentPlanPlaceholder')}
          />
        </FormRow>
      </Disclosure>

      <Disclosure title={t('offer.modulesTitle')} summary={join(m.brand, m.model)}>
        <div className="@container px-5 py-4">
          <FieldPair>
            <SubField label={t('offer.brand')} htmlFor="module-brand">
              <TextField
                id="module-brand"
                value={m.brand}
                onChange={(brand) => update((o) => ({ ...o, modules: { ...o.modules, brand } }))}
              />
            </SubField>
            <SubField label={t('offer.model')} htmlFor="module-model">
              <TextField
                id="module-model"
                value={m.model}
                onChange={(model) => update((o) => ({ ...o, modules: { ...o.modules, model } }))}
              />
            </SubField>
          </FieldPair>
        </div>
        <div className="px-5 py-4">
          <SegmentedControl<ModuleType | 'unknown'>
            label={t('offer.moduleType')}
            value={m.type ?? 'unknown'}
            onChange={(type) =>
              update((o) => ({
                ...o,
                modules: { ...o.modules, type: type === 'unknown' ? null : type },
              }))
            }
            options={[
              { value: 'mono', label: t('offer.moduleMono') },
              { value: 'bifacial', label: t('offer.moduleBifacial') },
              { value: 'glassGlass', label: t('offer.moduleGlassGlass') },
              { value: 'unknown', label: t('offer.notStated') },
            ]}
          />
        </div>
        <div className="px-5 py-4">
          <Switch
            label={t('offer.saltMist')}
            description={t('offer.saltMistHint')}
            checked={m.saltMistCertified}
            onChange={(saltMistCertified) =>
              update((o) => ({ ...o, modules: { ...o.modules, saltMistCertified } }))
            }
          />
        </div>
      </Disclosure>

      <Disclosure
        title={t('offer.inverterTitle')}
        summary={join(
          inv.brand,
          inv.model,
          inv.powerKw !== null && `${formatNumber(inv.powerKw, language, 1)} kW`,
        )}
      >
        <div className="@container px-5 py-4">
          <FieldPair>
            <SubField label={t('offer.brand')} htmlFor="inverter-brand">
              <TextField
                id="inverter-brand"
                value={inv.brand}
                onChange={(brand) => update((o) => ({ ...o, inverter: { ...o.inverter, brand } }))}
              />
            </SubField>
            <SubField label={t('offer.model')} htmlFor="inverter-model">
              <TextField
                id="inverter-model"
                value={inv.model}
                onChange={(model) => update((o) => ({ ...o, inverter: { ...o.inverter, model } }))}
              />
            </SubField>
          </FieldPair>
        </div>
        <FormRow label={t('offer.inverterPower')} htmlFor="inverter-kw">
          <NumberField
            id="inverter-kw"
            value={inv.powerKw}
            onChange={(powerKw) => update((o) => ({ ...o, inverter: { ...o.inverter, powerKw } }))}
            unit={t('units.kw')}
            min={0}
            maxFractionDigits={1}
          />
        </FormRow>
        <div className="px-5 py-4">
          <Switch
            label={t('offer.hybrid')}
            description={t('offer.hybridHint')}
            checked={inv.hybrid}
            onChange={(hybrid) => update((o) => ({ ...o, inverter: { ...o.inverter, hybrid } }))}
          />
        </div>
        <div className="px-5 py-4">
          <SegmentedControl<InverterPhases | 'unknown'>
            label={t('offer.phases')}
            value={inv.phases ?? 'unknown'}
            onChange={(phases) =>
              update((o) => ({
                ...o,
                inverter: { ...o.inverter, phases: phases === 'unknown' ? null : phases },
              }))
            }
            options={[
              { value: 'single', label: t('offer.phasesSingle') },
              { value: 'three', label: t('offer.phasesThree') },
              { value: 'unknown', label: t('offer.notStated') },
            ]}
          />
        </div>
        <div className="px-5 py-4">
          <SegmentedControl<InverterTopology>
            label={t('offer.topology')}
            value={inv.topology}
            onChange={(topology) =>
              update((o) => ({ ...o, inverter: { ...o.inverter, topology } }))
            }
            hint={t('offer.topologyHint')}
            options={[
              { value: 'string', label: t('offer.topologyString') },
              { value: 'optimizers', label: t('offer.topologyOptimizers') },
              { value: 'micro', label: t('offer.topologyMicro') },
            ]}
          />
        </div>
      </Disclosure>

      {offer.battery.usableKwh > 0 && (
        <Disclosure title={t('offer.batteryTitle')} summary={join(bat.brand, bat.model)}>
          <div className="@container px-5 py-4">
            <FieldPair>
              <SubField label={t('offer.brand')} htmlFor="battery-brand">
                <TextField
                  id="battery-brand"
                  value={bat.brand}
                  onChange={(brand) => update((o) => ({ ...o, battery: { ...o.battery, brand } }))}
                />
              </SubField>
              <SubField label={t('offer.model')} htmlFor="battery-model">
                <TextField
                  id="battery-model"
                  value={bat.model}
                  onChange={(model) => update((o) => ({ ...o, battery: { ...o.battery, model } }))}
                />
              </SubField>
            </FieldPair>
          </div>
          <div className="px-5 py-4">
            <Switch
              label={t('offer.backup')}
              description={t('offer.backupHint')}
              checked={bat.backup}
              onChange={(backup) => update((o) => ({ ...o, battery: { ...o.battery, backup } }))}
            />
          </div>
          <FormRow
            label={t('offer.batteryPrice')}
            htmlFor="battery-price"
            hint={t('offer.batteryPriceHint')}
          >
            <NumberField
              id="battery-price"
              value={bat.priceGrossEur}
              onChange={(priceGrossEur) =>
                update((o) => ({ ...o, battery: { ...o.battery, priceGrossEur } }))
              }
              unit="€"
              min={0}
              placeholder={t('common.optional')}
            />
          </FormRow>
        </Disclosure>
      )}

      <Disclosure
        title={t('offer.scopeTitle')}
        summary={t('offer.scopeSummary', { count: scopeCount, total: SCOPE_ITEMS.length })}
      >
        {SCOPE_ITEMS.map((key) => (
          <ChecklistRow
            key={key}
            label={t(`offer.scope.${key}`)}
            checked={offer.scope[key]}
            onChange={(on) => update((o) => ({ ...o, scope: { ...o.scope, [key]: on } }))}
          />
        ))}
      </Disclosure>

      <Disclosure
        title={t('offer.warrantiesTitle')}
        summary={
          w.installerYears !== null
            ? t('offer.warrantySummary', { count: w.installerYears })
            : t('offer.notYetEntered')
        }
      >
        <div className="@container px-5 py-4">
          <FieldPair>
            <SubField label={t('offer.warrantyModuleProduct')} htmlFor="w-module">
              <NumberField
                id="w-module"
                value={w.moduleProductYears}
                onChange={setW('moduleProductYears')}
                unit={t('units.years')}
                min={0}
                maxFractionDigits={0}
              />
            </SubField>
            <SubField label={t('offer.warrantyInstaller')} htmlFor="w-installer">
              <NumberField
                id="w-installer"
                value={w.installerYears}
                onChange={setW('installerYears')}
                unit={t('units.years')}
                min={0}
                maxFractionDigits={0}
              />
            </SubField>
            <SubField label={t('offer.warrantyPerformance')} htmlFor="w-perf">
              <NumberField
                id="w-perf"
                value={w.modulePerformanceYears}
                onChange={setW('modulePerformanceYears')}
                unit={t('units.years')}
                min={0}
                maxFractionDigits={0}
              />
            </SubField>
            <SubField label={t('offer.warrantyPerformanceEnd')} htmlFor="w-perf-end">
              <NumberField
                id="w-perf-end"
                value={w.modulePerformanceEndPercent}
                onChange={setW('modulePerformanceEndPercent')}
                unit="%"
                min={0}
                max={100}
                maxFractionDigits={1}
              />
            </SubField>
            <SubField label={t('offer.warrantyInverter')} htmlFor="w-inverter">
              <NumberField
                id="w-inverter"
                value={w.inverterYears}
                onChange={setW('inverterYears')}
                unit={t('units.years')}
                min={0}
                maxFractionDigits={0}
              />
            </SubField>
            {offer.battery.usableKwh > 0 && (
              <>
                <SubField label={t('offer.warrantyBattery')} htmlFor="w-battery">
                  <NumberField
                    id="w-battery"
                    value={w.batteryYears}
                    onChange={setW('batteryYears')}
                    unit={t('units.years')}
                    min={0}
                    maxFractionDigits={0}
                  />
                </SubField>
                <SubField label={t('offer.warrantyBatteryCycles')} htmlFor="w-cycles">
                  <NumberField
                    id="w-cycles"
                    value={w.batteryCycles}
                    onChange={setW('batteryCycles')}
                    unit={t('units.cycles')}
                    min={0}
                    maxFractionDigits={0}
                    placeholder={t('common.optional')}
                  />
                </SubField>
              </>
            )}
          </FieldPair>
        </div>
      </Disclosure>

      <Disclosure
        title={t('offer.moreTitle')}
        summary={
          offer.claimedAnnualProductionKwh !== null
            ? t('offer.claimedSummary', {
                value: formatNumber(offer.claimedAnnualProductionKwh, language),
              })
            : t('offer.notYetEntered')
        }
      >
        <FormRow
          label={t('offer.claimedProduction')}
          htmlFor="claimed"
          hint={
            specific !== null
              ? t('offer.claimedSpecific', { value: formatNumber(specific, language) })
              : t('offer.claimedHint')
          }
        >
          <NumberField
            id="claimed"
            value={offer.claimedAnnualProductionKwh}
            onChange={(claimedAnnualProductionKwh) =>
              update((o) => ({ ...o, claimedAnnualProductionKwh }))
            }
            unit={t('units.kwhPerYear')}
            min={0}
            maxFractionDigits={0}
          />
        </FormRow>
        <FormRow label={t('offer.installationPeriod')} htmlFor="install-period">
          <TextField
            id="install-period"
            value={offer.installationPeriod}
            onChange={(installationPeriod) => update((o) => ({ ...o, installationPeriod }))}
            placeholder={t('offer.installationPeriodPlaceholder')}
          />
        </FormRow>
        <FormRow label={t('offer.notes')} htmlFor="notes">
          <TextArea
            id="notes"
            value={offer.notes}
            onChange={(notes) => update((o) => ({ ...o, notes }))}
          />
        </FormRow>
        <Attachments offer={offer} update={update} />
      </Disclosure>
    </>
  );
}
