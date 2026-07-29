/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { Menu, X, ArrowRight, CheckCircle2, Video as VideoIcon } from 'lucide-react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'motion/react';
import { useForm, ValidationError } from '@formspree/react';
import DustMotes from './components/DustMotes';
import StudyRoom from './components/StudyRoom';
import Community from './components/Community';
import Dashboard from './components/Dashboard';
import Resources from './components/Resources';
import CareerGuidance from './components/CareerGuidance';

const VIDEOS = [
  {
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_081127_0992a171-d3c6-4978-8213-0ec5df8b6d63.mp4',
    label: 'Golden Hour'
  },
  {
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_092026_dd05b805-ea0f-40b2-8c52-332b88502592.mp4',
    label: 'Still Water'
  },
  {
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_081042_df7202bf-bd80-4b2b-bbc6-1f09ba2870e9.mp4',
    label: 'Deep Woods'
  },
  {
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260702_080959_4cac5234-3573-464e-a5b7-76b94b8a7d61.mp4',
    label: 'Quiet Dawn'
  }
];

const NAV_LINKS = ["How It Works", "Features", "Pricing", "Community"];

const TRANSLATIONS = {
  en: {
    nav: ["Career Orientation", "Resources", "Community"],
    getStarted: "Start Studying",
    badge: "Join 50,000+ students mastering deep focus",
    heading: ["Master Your Focus,", "Study Together"],
    subtext: "Join thousands of students in immersive, cinematic study environments. Protect your presence, boost productivity, and reach your academic goals with intention.",
    placeholder: "Your Student Email",
    cta: "Join the Waitlist",
    stats: ["500+ Study Rooms", "50,000+ Students", "Virtual Library", "Deep Focus Tools"],
    videos: ["Golden Hour", "Library Silence", "Study Garden", "Quiet Dawn"],
    successTitle: "You're In!",
    success: "Check your inbox for your study room invitation."
  },
  vi: {
    nav: ["Định hướng nghề nghiệp", "Tài nguyên", "Cộng đồng"],
    getStarted: "Bắt đầu học",
    badge: "Hơn 50.000 sinh viên đang cùng nhau chinh phục mục tiêu",
    heading: ["Làm chủ sự tập trung,", "Học tập cùng nhau"],
    subtext: "Tham gia cùng hàng ngàn sinh viên trong các môi trường học tập sống động. Bảo vệ sự hiện diện, tăng năng suất và đạt được mục tiêu học tập một cách có chủ đích.",
    placeholder: "Email sinh viên của bạn",
    cta: "Đăng ký ngay",
    stats: ["500+ Phòng học", "50.000+ Sinh viên", "Thư viện ảo", "Công cụ học sâu"],
    videos: ["Giờ vàng", "Thư viện tĩnh", "Vườn học tập", "Bình minh tĩnh lặng"],
    successTitle: "Thành công!",
    success: "Hãy kiểm tra hộp thư để nhận lời mời vào phòng học."
  }
};

export default function App() {
  const [currentView, setCurrentView] = useState<'landing' | 'community' | 'dashboard' | 'resources' | 'career'>('landing');
  const [activeVideo, setActiveVideo] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [language, setLanguage] = useState<'en' | 'vi'>('vi');
  const [isRoomOpen, setIsRoomOpen] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState("main-study-hall");

  const [state, handleSubmit] = useForm('mojgylre');

  const t = TRANSLATIONS[language];

  // Mouse Glow Logic
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  const handleVideoSwitch = useCallback((index: number) => {
    if (index === activeVideo || isTransitioning) return;
    
    setIsTransitioning(true);
    setActiveVideo(index);
    
    setTimeout(() => {
      setIsTransitioning(false);
    }, 1000);
  }, [activeVideo, isTransitioning]);

  const isDarkMode = activeVideo === 2; // Deep Woods index
  const textColor = isDarkMode ? 'text-[#182C41]' : 'text-white';
  const subtextColor = isDarkMode ? 'text-[#182C41]/80' : 'text-white/80';
  const transitionClass = "transition-all duration-700 ease-in-out";

  // Calculate backdrop opacity based on video brightness
  const backdropOpacities = [0.35, 0.4, 0.05, 0.5];
  const currentBackdropOpacity = backdropOpacities[activeVideo];

  if (currentView === 'community') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="community"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Community />
          <button 
            onClick={() => setCurrentView('landing')}
            className="fixed bottom-8 right-8 z-[100] bg-black text-white px-6 py-3 rounded-full text-xs font-bold uppercase tracking-widest hover:scale-105 transition-transform shadow-2xl"
          >
            Quay lại trang chủ
          </button>
        </motion.div>
      </AnimatePresence>
    );
  }

  if (currentView === 'dashboard') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="dashboard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Dashboard onBack={() => setCurrentView('landing')} />
        </motion.div>
      </AnimatePresence>
    );
  }

  if (currentView === 'resources') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="resources"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <Resources onBack={() => setCurrentView('landing')} language={language} />
        </motion.div>
      </AnimatePresence>
    );
  }

  if (currentView === 'career') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="career"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <CareerGuidance 
            onBack={() => setCurrentView('landing')} 
            language={language} 
            onOpenStudyRoom={() => {
              setCurrentView('landing');
              setIsRoomOpen(true);
            }}
          />
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <motion.section 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full h-screen overflow-hidden bg-black font-sans"
    >
      {/* Background Video Layer */}
      {VIDEOS.map((video, index) => (
        <video
          key={video.url}
          src={video.url}
          autoPlay
          muted
          loop
          playsInline
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
            activeVideo === index ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {/* Dynamic Dark Overlay for Legibility */}
      <motion.div 
        animate={{ opacity: currentBackdropOpacity }}
        transition={{ duration: 1 }}
        className="absolute inset-0 z-[1] bg-black pointer-events-none" 
      />

      {/* Dust Motes Particles */}
      <DustMotes />

      {/* Mouse Glow Effect */}
      <motion.div 
        className="absolute inset-0 z-5 pointer-events-none opacity-40 mix-blend-soft-light"
        style={{
          background: `radial-gradient(600px circle at var(--x) var(--y), rgba(255,255,255,0.15), transparent 80%)`,
          // @ts-ignore
          '--x': springX,
          '--y': springY
        }}
      />

      {/* Transparent PNG Overlay */}
      <div 
        className="absolute inset-0 z-1 pointer-events-none bg-center bg-cover animate-train-bob"
        style={{ 
          backgroundImage: 'url("https://soft-zoom-63098134.figma.site/_assets/v11/0b4a435b2df2747593c43d7a1c9b4578f7d8d90c.png")'
        }}
      />


      {/* Content Layer */}
      <div className="relative z-10 flex flex-col h-full px-6 py-8 sm:px-12 sm:py-12">
        
        <AnimatePresence>
          {isRoomOpen && (
            <StudyRoom 
              roomId={currentRoomId} 
              language={language} 
              onLeave={() => setIsRoomOpen(false)} 
              onJoinRoom={(newRoomId) => setCurrentRoomId(newRoomId)}
            />
          )}
        </AnimatePresence>
        
        {/* Navigation */}
        <nav className="flex items-center justify-between w-full max-w-7xl mx-auto">
          <div className="font-serif italic text-white text-xl sm:text-2xl tracking-tight cursor-default">
            StudyWithMe
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* Language Toggle */}
            <button 
              onClick={() => setLanguage(language === 'en' ? 'vi' : 'en')}
              className="liquid-glass px-3 h-10 sm:h-12 rounded-full flex items-center justify-center text-white/90 hover:text-white transition-colors text-xs font-bold tracking-widest uppercase"
            >
              {language === 'en' ? 'EN' : 'VI'}
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1.5 liquid-glass rounded-full p-1.5 px-2">
            {t.nav.map(link => (
              <button 
                key={link} 
                onClick={() => {
                  if (link === t.nav[0]) setCurrentView('career');
                  if (link === t.nav[1]) setCurrentView('resources');
                  if (link === t.nav[2]) setCurrentView('community');
                }}
                className="px-4 py-2 text-white/90 text-sm font-medium hover:text-white transition-colors cursor-pointer"
              >
                {link}
              </button>
            ))}
            <button 
              onClick={() => setIsRoomOpen(true)}
              className="hidden lg:flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-all backdrop-blur-md border border-white/10"
            >
              <VideoIcon size={16} />
              {language === 'en' ? 'Join Study Room' : 'Vào phòng học'}
            </button>
            <button className="bg-white text-black px-5 py-2 rounded-full text-sm font-semibold hover:bg-opacity-90 transition-all ml-2">
              {t.getStarted}
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden liquid-glass w-12 h-12 rounded-full flex items-center justify-center text-white z-[60]"
          >
            <div className="relative w-6 h-6">
              <AnimatePresence mode="wait">
                {isMobileMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, scale: 0.75, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 90, scale: 0.75, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <X className="w-6 h-6" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, scale: 0.75, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: -90, scale: 0.75, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <Menu className="w-6 h-6" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </button>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="flex-1 flex flex-col items-center justify-center text-center max-w-4xl mx-auto space-y-8 sm:space-y-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={`liquid-glass bg-white/5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium tracking-wide text-glow ${textColor} ${transitionClass}`}
          >
            {t.badge}
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className={`font-serif text-4xl sm:text-5xl md:text-7xl lg:text-[5.5rem] leading-[1.1] text-glow-strong ${textColor} ${transitionClass}`}
          >
            {t.heading[0]} <br /> {t.heading[1]}
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className={`max-w-xl text-base sm:text-lg leading-relaxed text-glow ${subtextColor} ${transitionClass}`}
          >
            {t.subtext}
          </motion.p>

          <AnimatePresence mode="wait">
            {state.succeeded ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`liquid-glass rounded-3xl p-8 flex flex-col items-center gap-4 w-full max-w-sm ${textColor} ${transitionClass}`}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.2 }}
                >
                  <CheckCircle2 size={40} className="opacity-80" />
                </motion.div>
                <div className="space-y-1">
                  <h3 className="font-serif italic text-2xl">{t.successTitle}</h3>
                  <p className="text-sm opacity-80">{t.success}</p>
                </div>
                <button 
                  onClick={() => setIsRoomOpen(true)}
                  className="mt-2 w-full bg-white text-black px-6 py-3 rounded-full text-sm font-semibold hover:bg-opacity-90 transition-all flex items-center justify-center gap-2"
                >
                  <VideoIcon size={16} />
                  {language === 'en' ? 'Enter Study Room' : 'Vào phòng học ngay'}
                </button>
              </motion.div>
            ) : (
              <motion.form 
                key="form"
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className={`liquid-glass rounded-full p-1.5 pl-5 flex items-center w-full max-w-[320px] sm:max-w-sm ${transitionClass}`}
              >
                <input 
                  type="email" 
                  name="email"
                  required
                  placeholder={t.placeholder}
                  className={`bg-transparent border-none outline-none flex-1 text-sm ${isDarkMode ? 'placeholder-[#182C41]/50 text-[#182C41]' : 'placeholder-white/50 text-white'}`}
                />
                <ValidationError 
                  prefix="Email" 
                  field="email"
                  errors={state.errors}
                  className="hidden" // We'll keep it simple for now
                />
                <button 
                  type="submit"
                  disabled={state.submitting}
                  className={`bg-white text-black px-5 py-2.5 rounded-full text-sm font-semibold hover:bg-opacity-90 transition-all whitespace-nowrap disabled:opacity-50`}
                >
                  {state.submitting ? '...' : t.cta}
                </button>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Video Switcher */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="flex flex-wrap justify-center gap-4 sm:gap-8 pt-4"
          >
            {VIDEOS.map((video, index) => (
              <button
                key={video.label}
                onClick={() => handleVideoSwitch(index)}
                className={`text-xs sm:text-sm font-medium uppercase tracking-[0.2em] pb-1 border-b-2 transition-all duration-300 ${
                  activeVideo === index 
                    ? `opacity-100 ${isDarkMode ? 'border-[#182C41]' : 'border-white'} ${textColor}` 
                    : `opacity-50 border-transparent hover:opacity-80 ${textColor}`
                } ${transitionClass}`}
              >
                {t.videos[index]}
              </button>
            ))}
          </motion.div>
        </div>

      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center"
          >
            <div className="flex flex-col items-center gap-8">
              {t.nav.map((link, index) => (
                <motion.button
                  key={link}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: 0.1 + index * 0.05,
                    ease: [0.4, 0, 0.2, 1]
                  }}
                  onClick={() => {
                    if (link === t.nav[0]) {
                      setCurrentView('career');
                    } else if (link === t.nav[1]) {
                      setCurrentView('resources');
                    } else if (link === t.nav[2]) {
                      setCurrentView('community');
                    }
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-white text-3xl font-serif italic hover:text-white/70 transition-colors"
                >
                  {link}
                </motion.button>
              ))}
              <motion.button 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="mt-4 bg-white text-black px-8 py-4 rounded-full text-lg font-semibold hover:scale-105 transition-transform"
              >
                {t.getStarted}
              </motion.button>
              <motion.button 
                onClick={() => {
                  setIsRoomOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="mt-2 bg-white/10 text-white px-8 py-4 rounded-full text-lg font-semibold border border-white/20 flex items-center gap-3"
              >
                <VideoIcon size={20} />
                {language === 'en' ? 'Study Room' : 'Phòng học'}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
