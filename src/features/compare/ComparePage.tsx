import { useTranslation } from 'react-i18next';
import { ComingSoon } from '../../components/ComingSoon';
import { CompareIcon } from '../../components/icons';

export function ComparePage() {
  const { t } = useTranslation();
  return (
    <ComingSoon
      title={t('compare.title')}
      description={t('compare.description')}
      Icon={CompareIcon}
    />
  );
}
