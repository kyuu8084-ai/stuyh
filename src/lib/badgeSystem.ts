import { db, auth } from './firebase';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';

export interface Badge {
  id: string;
  title: string;
  titleVi: string;
  desc: string;
  descVi: string;
  icon: string;
  rarity: 'starter' | 'common' | 'rare' | 'epic' | 'legendary';
  category: 'focus' | 'time' | 'streak' | 'special';
  targetValue: number;
  unit: string;
  unitVi: string;
}

export interface UnlockedBadge {
  badgeId: string;
  unlockedAt: string; // ISO date string
  progress: number; // 0 - 100
}

export interface StudySessionRecord {
  id?: string;
  userId?: string;
  durationSeconds: number;
  startTime: Date;
  endTime: Date;
  categoryId?: string;
  isAmbientActive?: boolean;
}

export const BADGE_DEFINITIONS: Badge[] = [
  {
    id: 'first_step',
    title: 'First Step',
    titleVi: 'Khởi Đầu Hứa Hẹn',
    desc: 'Complete your first study focus session',
    descVi: 'Hoàn thành phiên học tập đầu tiên của bạn',
    icon: 'Compass',
    rarity: 'starter',
    category: 'focus',
    targetValue: 1,
    unit: 'session',
    unitVi: 'phiên'
  },
  {
    id: 'early_bird',
    title: 'Early Bird',
    titleVi: 'Sơn Ca Dậy Sớm',
    desc: 'Complete a focus session between 5:00 AM and 8:00 AM',
    descVi: 'Hoàn thành phiên học vào buổi sáng sớm (từ 5h - 8h sáng)',
    icon: 'Sun',
    rarity: 'rare',
    category: 'time',
    targetValue: 1,
    unit: 'morning session',
    unitVi: 'phiên sáng'
  },
  {
    id: 'deep_focus_master',
    title: 'Deep Focus Master',
    titleVi: 'Bậc Thầy Tập Trung',
    desc: 'Complete an uninterrupted focus session of 45+ minutes',
    descVi: 'Hoàn thành phiên học tập trung liên tục từ 45 phút trở lên',
    icon: 'Brain',
    rarity: 'epic',
    category: 'focus',
    targetValue: 45,
    unit: 'minutes',
    unitVi: 'phút'
  },
  {
    id: 'night_owl',
    title: 'Night Owl',
    titleVi: 'Cú Đêm Học Hái',
    desc: 'Complete a focus session late at night (10:00 PM - 3:00 AM)',
    descVi: 'Hoàn thành phiên học tập vào đêm muộn (từ 22h - 3h sáng)',
    icon: 'Moon',
    rarity: 'rare',
    category: 'time',
    targetValue: 1,
    unit: 'night session',
    unitVi: 'phiên đêm'
  },
  {
    id: 'pomodoro_sprinter',
    title: 'Pomodoro Sprinter',
    titleVi: 'Chiến Binh Pomodoro',
    desc: 'Complete 3 or more focus sessions in a single day',
    descVi: 'Hoàn thành từ 3 phiên tập trung trở lên trong cùng một ngày',
    icon: 'Timer',
    rarity: 'common',
    category: 'focus',
    targetValue: 3,
    unit: 'sessions/day',
    unitVi: 'phiên/ngày'
  },
  {
    id: 'streak_master',
    title: 'Consistency Titan',
    titleVi: 'Thánh Cày Cuốc',
    desc: 'Maintain a study streak for 3 consecutive days',
    descVi: 'Duy trì chuỗi ngày học liên tục trong ít nhất 3 ngày',
    icon: 'Trophy',
    rarity: 'epic',
    category: 'streak',
    targetValue: 3,
    unit: 'days',
    unitVi: 'ngày'
  },
  {
    id: 'marathon_learner',
    title: 'Marathon Learner',
    titleVi: 'Vận Động Viên Học Thuật',
    desc: 'Accumulate a total of 5+ hours of study time',
    descVi: 'Tích lũy tổng cộng từ 5 giờ học tập trở lên',
    icon: 'Hourglass',
    rarity: 'legendary',
    category: 'time',
    targetValue: 5,
    unit: 'hours',
    unitVi: 'giờ'
  },
  {
    id: 'zen_monk',
    title: 'Zen Focus Monk',
    titleVi: 'Thiền Định Học Tập',
    desc: 'Complete a study session with calming ambient audio enabled',
    descVi: 'Hoàn thành phiên học cùng âm thanh nền thư giãn (mưa, rừng, lofi)',
    icon: 'Feather',
    rarity: 'rare',
    category: 'special',
    targetValue: 1,
    unit: 'ambient session',
    unitVi: 'phiên âm thanh'
  }
];

const LOCAL_STORAGE_BADGES_KEY = 'study_horizons_unlocked_badges';
const LOCAL_STORAGE_SESSIONS_KEY = 'study_horizons_local_sessions';

// Helper to get local sessions
export const getLocalSessions = (): StudySessionRecord[] => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return parsed.map((s: any) => ({
      ...s,
      startTime: new Date(s.startTime),
      endTime: new Date(s.endTime)
    }));
  } catch (err) {
    return [];
  }
};

// Helper to save a local session
export const saveLocalSession = (session: StudySessionRecord) => {
  const existing = getLocalSessions();
  const updated = [session, ...existing];
  localStorage.setItem(LOCAL_STORAGE_SESSIONS_KEY, JSON.stringify(updated));
};

// Get stored unlocked badges
export const getUnlockedBadges = (): Record<string, UnlockedBadge> => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_BADGES_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    return {};
  }
};

// Save unlocked badges locally
export const saveUnlockedBadgesLocally = (unlocked: Record<string, UnlockedBadge>) => {
  localStorage.setItem(LOCAL_STORAGE_BADGES_KEY, JSON.stringify(unlocked));
};

// Main evaluation logic
export const evaluateBadges = (allSessions: StudySessionRecord[]): {
  unlockedMap: Record<string, UnlockedBadge>;
  newlyUnlocked: Badge[];
} => {
  const existingUnlocked = getUnlockedBadges();
  const updatedUnlocked: Record<string, UnlockedBadge> = { ...existingUnlocked };
  const newlyUnlockedBadges: Badge[] = [];

  const totalSessionsCount = allSessions.length;
  const totalSeconds = allSessions.reduce((acc, s) => acc + s.durationSeconds, 0);
  const totalHours = totalSeconds / 3600;

  // Calculate today's sessions
  const todayStr = new Date().toDateString();
  const todaySessions = allSessions.filter(s => new Date(s.startTime).toDateString() === todayStr);

  // Calculate streak
  let streakDays = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 30; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() - i);
    const targetStr = targetDate.toDateString();
    const hasSessionOnDay = allSessions.some(s => new Date(s.startTime).toDateString() === targetStr);
    
    if (hasSessionOnDay) {
      streakDays++;
    } else if (i > 0) {
      break;
    }
  }

  BADGE_DEFINITIONS.forEach(badge => {
    let isUnlocked = !!updatedUnlocked[badge.id];
    let progressPercent = 0;

    switch (badge.id) {
      case 'first_step': {
        progressPercent = Math.min(100, (totalSessionsCount / 1) * 100);
        if (totalSessionsCount >= 1) isUnlocked = true;
        break;
      }
      case 'early_bird': {
        const hasEarlySession = allSessions.some(s => {
          const hour = new Date(s.startTime).getHours();
          return hour >= 5 && hour < 8;
        });
        progressPercent = hasEarlySession ? 100 : 0;
        if (hasEarlySession) isUnlocked = true;
        break;
      }
      case 'deep_focus_master': {
        const maxDurationMinutes = Math.max(0, ...allSessions.map(s => s.durationSeconds / 60));
        progressPercent = Math.min(100, (maxDurationMinutes / 45) * 100);
        if (maxDurationMinutes >= 45) isUnlocked = true;
        break;
      }
      case 'night_owl': {
        const hasNightSession = allSessions.some(s => {
          const hour = new Date(s.startTime).getHours();
          return hour >= 22 || hour < 3;
        });
        progressPercent = hasNightSession ? 100 : 0;
        if (hasNightSession) isUnlocked = true;
        break;
      }
      case 'pomodoro_sprinter': {
        progressPercent = Math.min(100, (todaySessions.length / 3) * 100);
        if (todaySessions.length >= 3) isUnlocked = true;
        break;
      }
      case 'streak_master': {
        progressPercent = Math.min(100, (streakDays / 3) * 100);
        if (streakDays >= 3) isUnlocked = true;
        break;
      }
      case 'marathon_learner': {
        progressPercent = Math.min(100, (totalHours / 5) * 100);
        if (totalHours >= 5) isUnlocked = true;
        break;
      }
      case 'zen_monk': {
        const hasAmbientSession = allSessions.some(s => s.isAmbientActive);
        progressPercent = hasAmbientSession ? 100 : 0;
        if (hasAmbientSession) isUnlocked = true;
        break;
      }
    }

    if (isUnlocked && !updatedUnlocked[badge.id]) {
      const unlockRecord: UnlockedBadge = {
        badgeId: badge.id,
        unlockedAt: new Date().toISOString(),
        progress: 100
      };
      updatedUnlocked[badge.id] = unlockRecord;
      newlyUnlockedBadges.push(badge);
    } else if (updatedUnlocked[badge.id]) {
      updatedUnlocked[badge.id].progress = 100;
    } else {
      updatedUnlocked[badge.id] = {
        badgeId: badge.id,
        unlockedAt: '',
        progress: Math.round(progressPercent)
      };
    }
  });

  saveUnlockedBadgesLocally(updatedUnlocked);

  return {
    unlockedMap: updatedUnlocked,
    newlyUnlocked: newlyUnlockedBadges
  };
};

// Record a session and calculate new badges
export const recordSessionAndCheckBadges = async (session: StudySessionRecord): Promise<Badge[]> => {
  saveLocalSession(session);

  // Sync to Firestore if authenticated
  if (auth.currentUser) {
    try {
      await addDoc(collection(db, 'studySessions'), {
        userId: auth.currentUser.uid,
        durationSeconds: session.durationSeconds,
        startTime: session.startTime,
        endTime: session.endTime,
        categoryId: session.categoryId || 'all',
        isAmbientActive: session.isAmbientActive || false,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.warn("Could not save session to Firestore, kept locally:", err);
    }
  }

  const allSessions = getLocalSessions();
  const { newlyUnlocked } = evaluateBadges(allSessions);
  return newlyUnlocked;
};
