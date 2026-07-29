import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Sparkles, CheckCircle2, X, Trophy, Sun, Brain, Moon, Timer, Hourglass, Compass, Feather } from 'lucide-react';
import { Badge } from '../lib/badgeSystem';

interface BadgeUnlockToastProps {
  badge: Badge | null;
  language?: 'en' | 'vi';
  onClose: () => void;
}

const ICON_MAP: Record<string, React.FC<{ size?: number; className?: string }>> = {
  Compass, Sun, Brain, Moon, Timer, Trophy, Hourglass, Feather
};

export const BadgeUnlockToast: React.FC<BadgeUnlockToastProps> = ({ badge, language = 'vi', onClose }) => {
  if (!badge) return null;

  const isVi = language === 'vi';
  const IconComp = ICON_MAP[badge.icon] || Trophy;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: -30 }}
          className="relative bg-gradient-to-b from-zinc-900 via-black to-zinc-950 text-white rounded-3xl p-8 max-w-sm w-full border border-amber-400/40 shadow-2xl text-center overflow-hidden space-y-5"
        >
          {/* Confetti Glow Background */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent pointer-events-none" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 text-zinc-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </button>

          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-mono font-bold border border-amber-400/40">
              <Sparkles size={14} className="animate-bounce" />
              <span>{isVi ? 'THÀNH TÍCH MỚI!' : 'NEW BADGE UNLOCKED!'}</span>
            </div>

            {/* Glowing Icon */}
            <div className="relative w-24 h-24 mx-auto my-2">
              <div className="absolute inset-0 bg-amber-400/30 rounded-3xl blur-xl animate-pulse" />
              <div className="relative w-full h-full rounded-3xl bg-black border-2 border-amber-400 text-amber-400 flex items-center justify-center shadow-xl">
                <IconComp size={48} />
              </div>
            </div>

            <div>
              <h3 className="text-2xl font-extrabold text-white tracking-tight">
                {isVi ? badge.titleVi : badge.title}
              </h3>
              <p className="text-xs text-amber-200 font-medium mt-1">
                {isVi ? badge.descVi : badge.desc}
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-zinc-300">
              {isVi 
                ? 'Chúc mừng bạn đã xuất sắc duy trì thói quen học tập tích cực!' 
                : 'Congratulations on maintaining consistent focus sessions!'}
            </div>

            <button
              onClick={onClose}
              className="w-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black py-3 rounded-2xl font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-amber-500/20"
            >
              {isVi ? 'Nhận Huy Chương' : 'Claim Badge'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
