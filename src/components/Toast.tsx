import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { SPRING_UI } from '../lib/motion';
import { useToast } from '../store/toast';
import { CheckIcon } from './icons';

const VISIBLE_MS = 2200;

/** Einmal in der App-Hülle: über der Tab-Leiste (Handy) bzw. unten mittig (iPad). */
export function ToastHost() {
  const { message, key, hide } = useToast();
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(hide, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [message, key, hide]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="tablet:bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+6.5rem)] z-50 flex justify-center px-4 print:hidden"
    >
      <AnimatePresence>
        {message && (
          <motion.p
            key={key}
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={SPRING_UI}
            className="bg-navy inline-flex items-center gap-2 rounded-full py-2.5 pr-5 pl-3 text-[15px] font-semibold text-white shadow-[var(--shadow-lift)] ring-1 ring-white/10"
          >
            <span className="bg-sun grid size-6 place-items-center rounded-full text-[#0b1b2f]">
              <CheckIcon className="size-4" strokeWidth={2.6} />
            </span>
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
