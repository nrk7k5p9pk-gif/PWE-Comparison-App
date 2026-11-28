import { useTranslation } from 'react-i18next';
import { ComingSoon } from '../../components/ComingSoon';
import { OffersIcon } from '../../components/icons';

export function OffersPage() {
  const { t } = useTranslation();
  return (
    <ComingSoon title={t('offers.title')} description={t('offers.description')} Icon={OffersIcon} />
  );
}
