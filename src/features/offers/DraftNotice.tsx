import { motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { Button } from '../../components/Button';
import { PencilIcon } from '../../components/icons';
import { SPRING_UI } from '../../lib/motion';

/** Hinweis, dass ein angefangener Entwurf wiederhergestellt wurde – mit Möglichkeit, neu zu beginnen. */
export function DraftNotice({ onDiscard }: { onDiscard: () => void }) {
  const { t } = useTranslation();
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_UI}
      className="bg-accent-soft text-accent-ink mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[18px] py-2 pr-2 pl-4"
    >
      <PencilIcon className="size-[18px] shrink-0" />
      <p className="min-w-0 flex-1 text-[15px] font-medium">{t('offer.draftRestored')}</p>
      <Button variant="tertiary" chevron={false} onClick={onDiscard}>
        {t('offer.draftDiscard')}
      </Button>
    </motion.div>
  );
}
