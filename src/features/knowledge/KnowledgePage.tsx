import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../app/usePreferences';
import { ComingSoon } from '../../components/ComingSoon';
import { KnowledgeIcon } from '../../components/icons';
import { KNOWLEDGE_AS_OF } from '../../engine';
import { formatDate } from '../../lib/format';

export function KnowledgePage() {
  const { t } = useTranslation();
  const language = useLanguage();
  return (
    <ComingSoon
      title={t('knowledge.title')}
      description={t('knowledge.description')}
      Icon={KnowledgeIcon}
    >
      <p className="text-ink-muted mt-6 text-sm">
        {t('knowledge.asOf', { date: formatDate(KNOWLEDGE_AS_OF, language) })}
      </p>
      <p className="text-ink-muted mt-1 text-sm">{t('knowledge.disclaimer')}</p>
    </ComingSoon>
  );
}
