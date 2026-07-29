import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { format, startOfDay, subDays, eachDayOfInterval } from 'date-fns';
import { db, auth } from '../lib/firebase';
import { Clock, TrendingUp, Calendar, ArrowLeft, Trophy, Sparkles, Award, BarChart2 } from 'lucide-react';
import BadgeShowcase from './BadgeShowcase';
import { BadgeUnlockToast } from './BadgeUnlockToast';
import { Badge } from '../lib/badgeSystem';

interface StudySession {
  id: string;
  userId: string;
  durationSeconds: number;
  startTime: any;
  endTime: any;
  categoryId?: string;
}

interface ChartData {
  date: string;
  hours: number;
}

const CATEGORY_THEMES: Record<string, { name: string, colors: [string, string, string], accent: string }> = {
  'all': { name: 'Tất cả', colors: ['#F8F8F8', '#F3F4F6', '#EEF2FF'], accent: '#000000' },
  '1': { name: 'Toán học', colors: ['#EFF6FF', '#DBEAFE', '#BFDBFE'], accent: '#2563EB' },
  '2': { name: 'Lập trình', colors: ['#F0FDF4', '#DCFCE7', '#BBF7D0'], accent: '#16A34A' },
  '3': { name: 'Nghệ thuật', colors: ['#FAF5FF', '#F3E8FF', '#E9D5FF'], accent: '#9333EA' },
  '4': { name: 'Ngoại ngữ', colors: ['#FFFBEB', '#FEF3C7', '#FDE68A'], accent: '#D97706' },
  '5': { name: 'Xã hội', colors: ['#FFF1F2', '#FFE4E6', '#FECDD3'], accent: '#E11D48' },
};

const Dashboard: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<StudySession[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [totalHours, setTotalHours] = useState(0);
  const [todayHours, setTodayHours] = useState(0);
  const [streak, setStreak] = useState(0);
  const [dashboardTab, setDashboardTab] = useState<'analytics' | 'badges'>('analytics');
  const [unlockedToastBadge, setUnlockedToastBadge] = useState<Badge | null>(null);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'studySessions'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('startTime', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const sessionsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as StudySession));
      
      setSessions(sessionsData);
    }, (error) => { console.error("Firebase onSnapshot error in src/components/Dashboard.tsx:", error); });

    return () => unsub();
  }, []);

  useEffect(() => {
    const filtered = selectedCategory === 'all' 
      ? sessions 
      : sessions.filter(s => s.categoryId === selectedCategory);
    
    setFilteredSessions(filtered);
    processChartData(filtered);
  }, [sessions, selectedCategory]);

  const processChartData = (data: StudySession[]) => {
    // Last 7 days
    const end = new Date();
    const start = subDays(end, 6);
    const interval = eachDayOfInterval({ start, end });

    const dailyData = interval.map(date => {
      const dayStr = format(date, 'yyyy-MM-dd');
      const daySessions = data.filter(s => {
        const sessionDate = s.startTime?.toDate();
        return sessionDate && format(sessionDate, 'yyyy-MM-dd') === dayStr;
      });

      const totalSeconds = daySessions.reduce((acc, s) => acc + s.durationSeconds, 0);
      return {
        date: format(date, 'EEE'),
        fullDate: dayStr,
        hours: Number((totalSeconds / 3600).toFixed(2))
      };
    });

    setChartData(dailyData);

    // Totals
    const totalSecs = data.reduce((acc, s) => acc + s.durationSeconds, 0);
    setTotalHours(Number((totalSecs / 3600).toFixed(1)));

    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const todaySecs = data
      .filter(s => s.startTime?.toDate() && format(s.startTime.toDate(), 'yyyy-MM-dd') === todayStr)
      .reduce((acc, s) => acc + s.durationSeconds, 0);
    setTodayHours(Number((todaySecs / 3600).toFixed(1)));

    // Simple streak calculation
    let currentStreak = 0;
    for (let i = 0; i < 30; i++) {
      const d = subDays(new Date(), i);
      const dStr = format(d, 'yyyy-MM-dd');
      const hasSession = sessions.some(s => s.startTime?.toDate() && format(s.startTime.toDate(), 'yyyy-MM-dd') === dStr);
      if (hasSession) currentStreak++;
      else if (i > 0) break;
    }
    setStreak(currentStreak);
  };

  const theme = CATEGORY_THEMES[selectedCategory];

  return (
    <div className="relative min-h-screen overflow-hidden font-body text-black transition-colors duration-1000">
      {/* Dynamic Background */}
      <motion.div 
        animate={{ 
          background: `radial-gradient(at 0% 0%, ${theme.colors[0]} 0%, transparent 50%),
                       radial-gradient(at 100% 0%, ${theme.colors[1]} 0%, transparent 50%),
                       radial-gradient(at 50% 100%, ${theme.colors[2]} 0%, transparent 50%)`,
          backgroundColor: theme.colors[0]
        }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
        className="fixed inset-0 -z-10"
      />

      <div className="relative max-w-6xl mx-auto p-8 md:p-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-8">
          <div className="flex items-center gap-6">
            <button 
              onClick={onBack}
              className="p-3 bg-white/80 backdrop-blur-md rounded-2xl border border-black/5 hover:border-black/20 transition-all shadow-sm cursor-pointer"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-3xl font-display">Bảng điều khiển học tập</h1>
              <p className="text-sm text-black/60">Theo dõi tiến trình, hiệu suất & bộ sưu tập huy chương.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* View Tab Switcher */}
            <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl border border-black/5 flex items-center gap-1 shadow-sm">
              <button
                onClick={() => setDashboardTab('analytics')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  dashboardTab === 'analytics'
                    ? 'bg-black text-white shadow-md'
                    : 'text-black/60 hover:text-black'
                }`}
              >
                <BarChart2 size={16} />
                <span>Biểu đồ & Lịch sử</span>
              </button>
              <button
                onClick={() => setDashboardTab('badges')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  dashboardTab === 'badges'
                    ? 'bg-black text-white shadow-md'
                    : 'text-black/60 hover:text-black'
                }`}
              >
                <Award size={16} className={dashboardTab === 'badges' ? 'text-amber-400' : ''} />
                <span>Huy Chương Focus</span>
              </button>
            </div>

            <div className="hidden sm:flex items-center gap-3 px-5 py-3 bg-white/80 backdrop-blur-md rounded-2xl border border-black/5 shadow-sm">
              <Trophy size={20} className="text-yellow-500" />
              <span className="text-sm font-bold">Chuỗi {streak} ngày</span>
            </div>
          </div>
        </header>

        <BadgeUnlockToast 
          badge={unlockedToastBadge} 
          language="vi" 
          onClose={() => setUnlockedToastBadge(null)} 
        />

        {dashboardTab === 'badges' ? (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <BadgeShowcase 
              language="vi" 
              onUnlockNewBadge={(b) => setUnlockedToastBadge(b)} 
            />
          </motion.div>
        ) : (
          <>
            <div className="flex items-center justify-end gap-2 overflow-x-auto pb-4 scrollbar-hide mb-4">
              {Object.entries(CATEGORY_THEMES).map(([id, cat]) => (
                <button
                  key={id}
                  onClick={() => setSelectedCategory(id)}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                    selectedCategory === id 
                      ? 'bg-black text-white border-black shadow-lg shadow-black/10' 
                      : 'bg-white/50 backdrop-blur-sm text-black/60 border-black/5 hover:border-black/20'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 rounded-[32px] bg-white/80 backdrop-blur-xl border border-black/5 shadow-sm group hover:shadow-md transition-all"
          >
            <div className="w-12 h-12 rounded-2xl bg-black/5 flex items-center justify-center text-black mb-6 transition-transform group-hover:scale-110">
              <Clock size={24} />
            </div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-black/40 mb-2">Tổng giờ học</h3>
            <p className="text-4xl font-display">{totalHours}<span className="text-lg ml-2">h</span></p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-8 rounded-[32px] bg-white/80 backdrop-blur-xl border border-black/5 shadow-sm group hover:shadow-md transition-all"
          >
            <div 
              style={{ color: theme.accent, backgroundColor: `${theme.accent}15` }}
              className="w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110"
            >
              <TrendingUp size={24} />
            </div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-black/40 mb-2">Hôm nay</h3>
            <p className="text-4xl font-display">{todayHours}<span className="text-lg ml-2">h</span></p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-8 rounded-[32px] bg-black text-white shadow-xl shadow-black/10 group overflow-hidden relative"
          >
            <motion.div 
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 5, 0]
              }}
              transition={{ duration: 10, repeat: Infinity }}
              className="absolute -right-8 -top-8 w-32 h-32 bg-white/5 rounded-full blur-3xl" 
            />
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white mb-6 relative z-10 transition-transform group-hover:scale-110">
              <Calendar size={24} />
            </div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-white/60 mb-2 relative z-10">Số phiên học</h3>
            <p className="text-4xl font-display relative z-10">{filteredSessions.length}</p>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="p-10 rounded-[40px] bg-white/80 backdrop-blur-xl border border-black/5 shadow-sm mb-12"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-display">Năng suất 7 ngày qua</h3>
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-black/40">
              <Sparkles size={12} style={{ color: theme.accent }} />
              {theme.name}
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" strokeOpacity={0.5} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9CA3AF', fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ fill: '#F9FAFB' }}
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    padding: '12px 16px',
                    backgroundColor: 'white'
                  }}
                />
                <Bar 
                  dataKey="hours" 
                  radius={[8, 8, 8, 8]}
                  barSize={40}
                >
                  {chartData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.hours > 0 ? theme.accent : '#F3F4F6'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <div className="space-y-6">
          <h3 className="text-xl font-display">Lịch sử phiên học</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSessions.slice(0, 6).map(session => (
              <motion.div 
                layout
                key={session.id} 
                className="p-6 rounded-2xl bg-white/60 backdrop-blur-sm border border-black/5 flex items-center justify-between hover:bg-white/80 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div 
                    style={{ backgroundColor: `${theme.accent}10`, color: theme.accent }}
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                  >
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Học tập: {CATEGORY_THEMES[session.categoryId || 'all'].name}</p>
                    <p className="text-[10px] text-black/40 uppercase tracking-wider">
                      {session.startTime?.toDate().toLocaleString('vi-VN')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">{(session.durationSeconds / 60).toFixed(0)} phút</p>
                  <p className="text-[10px] text-black/30 uppercase tracking-wider">Hoàn thành</p>
                </div>
              </motion.div>
            ))}
            {filteredSessions.length === 0 && (
              <div className="col-span-full py-20 text-center p-12 bg-white/50 backdrop-blur-sm rounded-3xl border border-dashed border-black/10">
                <p className="text-black/40">Bắt đầu phiên học đầu tiên của bạn để thấy dữ liệu tại đây.</p>
              </div>
            )}
          </div>
        </div>
      </>
    )}
      </div>
    </div>
  );
};

export default Dashboard;
