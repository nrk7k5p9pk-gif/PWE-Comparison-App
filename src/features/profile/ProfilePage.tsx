import { useTranslation } from 'react-i18next';
import { ComingSoon } from '../../components/ComingSoon';
import { HouseholdIcon } from '../../components/icons';

export function ProfilePage() {
  const { t } = useTranslation();
  return (
    <ComingSoon
      title={t('profile.title')}
      description={t('profile.description')}
      Icon={HouseholdIcon}
    />
  );
}
