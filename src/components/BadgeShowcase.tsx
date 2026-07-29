import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, Sun, Brain, Moon, Timer, Trophy, Hourglass, 
  Compass, Feather, CheckCircle2, Lock, Sparkles, Zap, Flame, Shield, Filter
} from 'lucide-react';
import { 
  BADGE_DEFINITIONS, 
  Badge, 
  getUnlockedBadges, 
  getLocalSessions, 
  evaluateBadges, 
  UnlockedBadge, 
  recordSessionAndCheckBadges 
} from '../lib/badgeSystem';

interface BadgeShowcaseProps {
  language?: 'en' | 'vi';
  onUnlockNewBadge?: (badge: Badge) => void;
}

const ICON_MAP: Record<string, React.FC<{ size?: number; className?: string }>> = {
  Compass: Compass,
  Sun: Sun,
  Brain: Brain,
  Moon: Moon,
  Timer: Timer,
  Trophy: Trophy,
  Hourglass: Hourglass,
  Feather: Feather,
};

const RARITY_STYLES: Record<string, { bg: string; text: string; border: string; glow: string; badgeLabel: { en: string; vi: string } }> = {
  starter: {
    bg: 'from-blue-500/10 to-indigo-500/10',
    text: 'text-blue-600 dark:text-blue-400',
    border: 'border-blue-200 dark:border-blue-800',
    glow: 'shadow-blue-500/20',
    badgeLabel: { en: 'Starter', vi: 'Tân Thủ' }
  },
  common: {
    bg: 'from-emerald-500/10 to-teal-500/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800',
    glow: 'shadow-emerald-500/20',
    badgeLabel: { en: 'Common', vi: 'Phổ Thông' }
  },
  rare: {
    bg: 'from-amber-500/10 to-orange-500/10',
    text: 'text-amber-600 dark:text-amber-400',
    border: 'border-amber-300 dark:border-amber-700',
    glow: 'shadow-amber-500/30',
    badgeLabel: { en: 'Rare', vi: 'Hiếm' }
  },
  epic: {
    bg: 'from-purple-500/10 to-pink-500/10',
    text: 'text-purple-600 dark:text-purple-400',
    border: 'border-purple-300 dark:border-purple-700',
    glow: 'shadow-purple-500/30',
    badgeLabel: { en: 'Epic', vi: 'Huyền Thoại' }
  },
  legendary: {
    bg: 'from-rose-500/15 via-amber-500/15 to-yellow-500/15',
    text: 'text-rose-600 dark:text-rose-400',
    border: 'border-rose-400 dark:border-rose-600',
    glow: 'shadow-rose-500/40',
    badgeLabel: { en: 'Legendary', vi: 'Thần Thoại' }
  }
};

const BadgeShowcase: React.FC<BadgeShowcaseProps> = ({ language = 'vi', onUnlockNewBadge }) => {
  const [unlockedMap, setUnlockedMap] = useState<Record<string, UnlockedBadge>>({});
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'focus' | 'time' | 'streak' | 'special'>('all');
  const [activeModalBadge, setActiveModalBadge] = useState<Badge | null>(null);
  const isVi = language === 'vi';

  const refreshBadges = () => {
    const sessions = getLocalSessions();
    const { unlockedMap: updated } = evaluateBadges(sessions);
    setUnlockedMap(updated);
  };

  useEffect(() => {
    refreshBadges();
  }, []);

  const unlockedCount = Object.values(unlockedMap).filter(b => b.progress >= 100).length;
  const totalCount = BADGE_DEFINITIONS.length;
  const totalProgressPercent = Math.round((unlockedCount / totalCount) * 100);

  const filteredBadges = BADGE_DEFINITIONS.filter(b => {
    if (selectedFilter === 'all') return true;
    return b.category === selectedFilter;
  });

  // Simulator helper for testing badges in real-time
  const handleSimulateFocus = async (badgeId: string) => {
    let durationSeconds = 30 * 60; // 30 mins
    let isAmbientActive = false;
    let customStartTime = new Date();

    if (badgeId === 'early_bird') {
      customStartTime.setHours(6, 30, 0, 0); // 6:30 AM
    } else if (badgeId === 'deep_focus_master') {
      durationSeconds = 50 * 60; // 50 mins
    } else if (badgeId === 'night_owl') {
      customStartTime.setHours(23, 15, 0, 0); // 11:15 PM
    } else if (badgeId === 'zen_monk') {
      isAmbientActive = true;
    } else if (badgeId === 'marathon_learner') {
      durationSeconds = 5 * 3600; // 5 hours
    }

    const endTime = new Date(customStartTime.getTime() + durationSeconds * 1000);

    const newlyUnlocked = await recordSessionAndCheckBadges({
      durationSeconds,
      startTime: customStartTime,
      endTime,
      isAmbientActive
    });

    refreshBadges();

    if (newlyUnlocked.length > 0) {
      newlyUnlocked.forEach(b => {
        if (onUnlockNewBadge) onUnlockNewBadge(b);
      });
    }
  };

  return (
    <div className="space-y-8 p-1">
      {/* HEADER & OVERVIEW STATS */}
      <div className="bg-gradient-to-br from-black via-zinc-900 to-neutral-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden border border-white/10">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -top-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-mono font-bold border border-amber-400/30">
              <Sparkles size={14} className="animate-spin-slow" />
              <span>{isVi ? 'Hệ Thống Huy Chương Tập Trung' : 'Focus Badge System'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {isVi ? 'Danh Hiệu & Thành Tích Học Tập' : 'Badges & Focus Achievements'}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xl leading-relaxed">
              {isVi 
                ? 'Tích lũy phiên học, duy trì thói quen thức dậy sớm hoặc học đêm để mở khóa bộ sưu tập huy chương danh giá!' 
                : 'Maintain consistent study sessions, early morning focus, or deep work streaks to unlock prestigious achievement badges!'}
            </p>
          </div>

          {/* Progress gauge */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 min-w-[240px] space-y-3">
            <div className="flex items-center justify-between text-xs font-mono font-bold">
              <span className="text-zinc-300 flex items-center gap-1.5">
                <Trophy size={16} className="text-amber-400" />
                {isVi ? 'Huy Chương Mở Khóa' : 'Unlocked Badges'}
              </span>
              <span className="text-amber-400 text-sm">{unlockedCount} / {totalCount}</span>
            </div>

            <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden p-0.5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${totalProgressPercent}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 rounded-full"
              />
            </div>

            <div className="text-[10px] text-zinc-400 font-mono text-right font-bold">
              {totalProgressPercent}% {isVi ? 'Hoàn thành bộ sưu tập' : 'Collection completed'}
            </div>
          </div>
        </div>
      </div>

      {/* FILTER CATEGORY TABS */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1 scrollbar-hide">
        <div className="flex items-center gap-2">
          {[
            { id: 'all', label: isVi ? 'Tất Cả' : 'All Badges' },
            { id: 'focus', label: isVi ? 'Tập Trung' : 'Deep Focus' },
            { id: 'time', label: isVi ? 'Khung Giờ' : 'Time Based' },
            { id: 'streak', label: isVi ? 'Chuỗi Ngày' : 'Streaks' },
            { id: 'special', label: isVi ? 'Đặc Biệt' : 'Special' },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setSelectedFilter(f.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap border ${
                selectedFilter === f.id
                  ? 'bg-black text-white border-black shadow-md'
                  : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-mono text-gray-500 shrink-0 font-bold hidden sm:inline-block">
          {filteredBadges.length} {isVi ? 'huy chương' : 'badges'}
        </span>
      </div>

      {/* BADGES GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {filteredBadges.map((badge, idx) => {
          const unlockedInfo = unlockedMap[badge.id];
          const isUnlocked = unlockedInfo && unlockedInfo.progress >= 100;
          const progress = unlockedInfo ? unlockedInfo.progress : 0;
          const style = RARITY_STYLES[badge.rarity];
          const IconComp = ICON_MAP[badge.icon] || Trophy;

          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => setActiveModalBadge(badge)}
              className={`group relative rounded-2xl p-5 border transition-all cursor-pointer flex flex-col justify-between overflow-hidden ${
                isUnlocked 
                  ? `bg-gradient-to-br ${style.bg} ${style.border} ${style.glow} shadow-lg hover:scale-[1.02]` 
                  : 'bg-gray-50/80 border-gray-200 opacity-75 hover:opacity-100 hover:border-gray-300'
              }`}
            >
              {/* Top Banner: Rarity & Status */}
              <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-3">
                <span className={`px-2 py-0.5 rounded-full border ${style.border} ${style.text} bg-white/80 uppercase tracking-wider`}>
                  {style.badgeLabel[language]}
                </span>

                {isUnlocked ? (
                  <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 size={12} />
                    {isVi ? 'Đã Đạt' : 'Unlocked'}
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-gray-500 bg-gray-200/80 px-2 py-0.5 rounded-full">
                    <Lock size={12} />
                    {progress}%
                  </span>
                )}
              </div>

              {/* Icon & Title */}
              <div className="space-y-3 my-2 text-center flex flex-col items-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-md ${
                  isUnlocked 
                    ? 'bg-black text-amber-400 border border-white/20' 
                    : 'bg-gray-200 text-gray-400'
                }`}>
                  <IconComp size={32} />
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-gray-900 group-hover:text-black leading-snug">
                    {isVi ? badge.titleVi : badge.title}
                  </h3>
                  <p className="text-[11px] text-gray-500 line-clamp-2 mt-1 leading-relaxed">
                    {isVi ? badge.descVi : badge.desc}
                  </p>
                </div>
              </div>

              {/* Bottom Progress Bar or Unlocked Timestamp */}
              <div className="pt-3 border-t border-black/5 mt-2">
                {isUnlocked ? (
                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-500">
                    <span>{isVi ? 'Mở khóa:' : 'Achieved:'}</span>
                    <span className="font-bold text-gray-800">
                      {unlockedInfo.unlockedAt ? new Date(unlockedInfo.unlockedAt).toLocaleDateString() : 'Hôm nay'}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-mono text-gray-500">
                      <span>{isVi ? 'Tiến độ' : 'Progress'}</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-black h-full rounded-full transition-all duration-500" 
                        style={{ width: `${progress}%` }} 
                      />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* QUICK SIMULATOR PANEL FOR DEMO / TESTING BADGES */}
      <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 text-black font-bold flex items-center justify-center shrink-0 shadow-sm">
            <Zap size={22} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-black uppercase tracking-wider">
              {isVi ? 'Thử Nghiệm Mở Khóa Nhanh Huy Chương' : 'Quick Badge Simulator'}
            </h4>
            <p className="text-xs text-amber-900">
              {isVi 
                ? 'Nhấn vào các nút bên dưới để thử nghiệm lưu phiên học và nhận thông báo huy chương lập tức:' 
                : 'Click any trigger below to simulate completing a study session and receive instant badge notifications:'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleSimulateFocus('early_bird')}
            className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-500 text-black font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Sun size={14} />
            <span>{isVi ? 'Sớm (6h30 sáng)' : 'Early 6:30 AM'}</span>
          </button>

          <button
            onClick={() => handleSimulateFocus('deep_focus_master')}
            className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Brain size={14} />
            <span>{isVi ? 'Tập trung 50p' : '50m Deep Focus'}</span>
          </button>

          <button
            onClick={() => handleSimulateFocus('night_owl')}
            className="px-3 py-1.5 rounded-lg bg-indigo-900 hover:bg-black text-white font-bold text-xs shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Moon size={14} />
            <span>{isVi ? 'Đêm (23h15)' : 'Night 11:15 PM'}</span>
          </button>
        </div>
      </div>

      {/* DETAIL MODAL */}
      <AnimatePresence>
        {activeModalBadge && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-gray-200 shadow-2xl relative space-y-5"
            >
              <button 
                onClick={() => setActiveModalBadge(null)}
                className="absolute right-4 top-4 text-gray-400 hover:text-black font-bold p-1 rounded-full hover:bg-gray-100"
              >
                ✕
              </button>

              <div className="text-center space-y-3">
                <div className="w-20 h-20 mx-auto rounded-3xl bg-black text-amber-400 flex items-center justify-center shadow-xl border-2 border-amber-400/30">
                  {React.createElement(ICON_MAP[activeModalBadge.icon] || Trophy, { size: 40 })}
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase font-bold text-amber-600 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
                    {RARITY_STYLES[activeModalBadge.rarity].badgeLabel[language]} Badge
                  </span>
                  <h3 className="text-xl font-extrabold text-black mt-2">
                    {isVi ? activeModalBadge.titleVi : activeModalBadge.title}
                  </h3>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  {isVi ? activeModalBadge.descVi : activeModalBadge.desc}
                </p>

                <div className="p-3 bg-gray-100 rounded-xl text-left text-xs space-y-1">
                  <div className="flex justify-between font-bold text-gray-700">
                    <span>{isVi ? 'Yêu cầu mở khóa:' : 'Requirement:'}</span>
                    <span className="font-mono text-black">
                      {activeModalBadge.targetValue} {isVi ? activeModalBadge.unitVi : activeModalBadge.unit}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>{isVi ? 'Trạng thái hiện tại:' : 'Current Status:'}</span>
                    <span className="font-bold text-emerald-600 font-mono">
                      {unlockedMap[activeModalBadge.id]?.progress >= 100 
                        ? (isVi ? 'Đã sở hữu 🎉' : 'Unlocked 🎉') 
                        : `${unlockedMap[activeModalBadge.id]?.progress || 0}%`}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    handleSimulateFocus(activeModalBadge.id);
                    setActiveModalBadge(null);
                  }}
                  className="w-full bg-black text-white py-3 rounded-2xl font-bold text-xs uppercase tracking-wider hover:bg-zinc-800 transition-all cursor-pointer shadow-lg"
                >
                  {isVi ? 'Thử Mở Khóa Ngay' : 'Try Unlocking Now'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BadgeShowcase;
