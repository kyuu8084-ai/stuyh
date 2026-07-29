import React, { useEffect, useRef, useState, useCallback } from "react";
import io from "socket.io-client";
import { PeerConnectionManager } from "../lib/PeerConnectionManager";
import { Camera, CameraOff, Mic, MicOff, PhoneOff, Users, Maximize2, Music, Volume2, VolumeX, CloudRain, TreePine, Coffee, Wind, Upload, User, Image as ImageIcon, MessageCircle, Send, X, Monitor, MonitorOff, Timer, Play, Pause, RotateCcw, Edit3, Sparkles, CheckCircle2, Circle, Trash2, ListTodo, FileText, NotebookPen, Lock, Unlock, Info, Award } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { collection, addDoc, serverTimestamp, query, where, getDocs } from "firebase/firestore";
import { db, auth } from "../lib/firebase";
import Whiteboard from "./Whiteboard";
import { recordSessionAndCheckBadges, Badge } from "../lib/badgeSystem";
import { BadgeUnlockToast } from "./BadgeUnlockToast";
import BadgeShowcase from "./BadgeShowcase";

interface PeerState {
  peerId: string;
  stream?: MediaStream;
  profilePic?: string;
  userName?: string;
}

interface Reaction {
  id: string;
  emoji: string;
  timestamp: number;
}

interface Goal {
  id: string;
  text: string;
  completed: boolean;
  authorId: string;
  authorName: string;
}

interface Message {
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
}

interface ChatMessage { id: string; senderId: string; senderName: string; text: string; timestamp: number; }
interface StudyRoomProps {
  roomId: string;
  onLeave: () => void;
  onJoinRoom: (roomId: string) => void;
  language: 'en' | 'vi';
}


const Video = ({ stream, profilePic, muted = false, className = "w-full h-full object-cover rounded-2xl bg-black/20" }: { stream?: MediaStream, profilePic?: string, muted?: boolean, className?: string }) => {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (ref.current && stream) {
      ref.current.srcObject = stream;
      ref.current.muted = muted;
      // Auto play check
      ref.current.play().catch(e => console.warn("Video play failed:", e));
    }
  }, [stream, muted]);

  if (!stream && profilePic) {
    return (
      <div className={`flex items-center justify-center bg-zinc-900 overflow-hidden ${className}`}>
        <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
      </div>
    );
  }

  if (!stream && !profilePic) {
    return (
      <div className={`flex items-center justify-center bg-zinc-900 ${className}`}>
        <User size={48} className="text-white/20" />
      </div>
    );
  }

  return (
    <video
      ref={ref}
      autoPlay
      playsInline
      className={className}
    />
  );
};


const TRANSLATIONS: Record<string, Record<string, string>> = {
  en: {
    studyRoom: "Study Room",
    leave: "Leave",
    participants: "Participants",
    focus: "Focus",
    break: "Break",
    discover: "Discover",
    suggested: "Suggested",
    basedOnInterest: "Based on your interests",
    waiting: "Waiting...",
    chat: "Chat",
    goals: "Goals",
    notes: "Notes",
    typeMessage: "Type a message...",
    addNewGoal: "Add a new goal...",
    typeNotes: "Type your notes here...",
    ambience: "Ambience",
    lighting: "Lighting",
    uploadPic: "Upload Profile Picture"
  },
  vi: {
    studyRoom: "Phòng Học",
    leave: "Rời Khỏi",
    participants: "Người",
    focus: "Tập trung",
    break: "Nghỉ ngơi",
    discover: "Khám phá",
    suggested: "Đề xuất",
    basedOnInterest: "Dựa trên sở thích của bạn",
    waiting: "Đang chờ...",
    chat: "Trò chuyện",
    goals: "Mục tiêu",
    notes: "Ghi chú",
    typeMessage: "Nhập tin nhắn...",
    addNewGoal: "Thêm mục tiêu mới...",
    typeNotes: "Nhập ghi chú của bạn ở đây...",
    ambience: "Âm thanh",
    lighting: "Ánh sáng",
    uploadPic: "Tải lên ảnh hồ sơ"
  }
};

const AMBIENT_SOUNDS = [
  { id: 'none', name: { en: 'None', vi: 'Tắt nhạc' }, icon: VolumeX, url: null },
  { id: 'rain', name: { en: 'Rain', vi: 'Tiếng mưa' }, icon: CloudRain, url: '/sounds/rain.mp3' },
  { id: 'forest', name: { en: 'Forest', vi: 'Khu rừng' }, icon: TreePine, url: '/sounds/forest.mp3' },
  { id: 'cafe', name: { en: 'Cafe', vi: 'Quán cà phê' }, icon: Coffee, url: '/sounds/cafe.mp3' },
  { id: 'lofi', name: { en: 'Lofi Chill', vi: 'Lofi thư giãn' }, icon: Wind, url: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3' },
];

const StudyRoom: React.FC<StudyRoomProps> = ({ roomId, onLeave, onJoinRoom, language }) => {
  const [peers, setPeers] = useState<PeerState[]>([]);
  const [userStream, setUserStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isCameraOff, setIsCameraOff] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [activeSpeakerId, setActiveSpeakerId] = useState<string | null>(null);
  const [maximizedPeerId, setMaximizedPeerId] = useState<string | 'local' | null>(null);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  
  const [activeAmbience, setActiveAmbience] = useState('none');
  const [ambienceVolume, setAmbienceVolume] = useState(0.3);
  const [roomLight, setRoomLight] = useState(0.4);
  const [isAmbienceMenuOpen, setIsAmbienceMenuOpen] = useState(false);
  const [profilePic, setProfilePic] = useState<string | undefined>(undefined);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'chat' | 'goals' | 'notes' | 'participants' | 'badges' | null>(null);
  const [unlockedToastBadge, setUnlockedToastBadge] = useState<Badge | null>(null);
  const [notifications, setNotifications] = useState<{ id: string, message: string, type: 'info' | 'success' }[]>([]);

  const addNotification = (message: string, type: 'info' | 'success' = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 5000);
  };
  const [isLocked, setIsLocked] = useState(false);
  const [hostId, setHostId] = useState<string | null>(null);
  const [myPeerId, setMyPeerId] = useState<string | null>(null);

  const [goals, setGoals] = useState<any[]>([]);
  const [sharedNotes, setSharedNotes] = useState('');
  const [newGoalText, setNewGoalText] = useState('');
  const [goalInput, setGoalInput] = useState('');
  const [notes, setNotes] = useState('');
  const [inputText, setInputText] = useState('');
  const screenTrackRef = useRef<MediaStreamTrack | null>(null);
  const callsRef = useRef<Map<string, any>>(new Map());
  const [recommendedRooms, setRecommendedRooms] = useState<any[]>([]);

  
  const [timerActive, setTimerActive] = useState(false);
  const [timerMode, setTimerMode] = useState<'work' | 'break'>('work');
  const [timerTime, setTimerTime] = useState(25 * 60);
  const [initialTime, setInitialTime] = useState(25 * 60);
  const [isTimerVisible, setIsTimerVisible] = useState(true);
  const [isEditingTimer, setIsEditingTimer] = useState(false);
  const [timerInputMinutes, setTimerInputMinutes] = useState('25');
  const [isDiscoveryOpen, setIsDiscoveryOpen] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date>(new Date());
  
  const [reactions, setReactions] = useState<Record<string, { id: string; emoji: string }[]>>({});

  const [myUserName, setMyUserName] = useState<string>(() => {
    if (auth.currentUser?.displayName) return auth.currentUser.displayName;
    const saved = localStorage.getItem("study_user_name");
    if (saved) return saved;
    const randomNum = Math.floor(100 + Math.random() * 900);
    const genName = language === 'vi' ? `Học viên #${randomNum}` : `Student #${randomNum}`;
    localStorage.setItem("study_user_name", genName);
    return genName;
  });
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(myUserName);

  const handleSaveName = (newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setMyUserName(trimmed);
    localStorage.setItem("study_user_name", trimmed);
    setIsEditingName(false);
    if (socketRef.current) {
      socketRef.current.emit("update-user-name", { roomId, userName: trimmed });
    }
  };

  const userVideoRef = useRef<HTMLVideoElement>(null);
  const socketRef = useRef<any>(null);
  const peerManagerRef = useRef<any>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const rafRef = useRef<number>(0);
  const audioAnalyzers = useRef<Map<string, { analyzer: AnalyserNode, dataArray: Uint8Array }>>(new Map());

  // Handle translation
  
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  
  const saveNotes = (newNotes: string) => { socketRef.current.emit('update-notes', { roomId, notes: newNotes }); };
  const resetTimer = () => {
    setTimerActive(false);
    setTimerTime(initialTime);
  };

  const handleSetTimer = () => {
    const mins = parseInt(timerInputMinutes) || 0;
    const totalSeconds = mins * 60;
    setTimerTime(totalSeconds);
    setInitialTime(totalSeconds);
    setIsEditingTimer(false);
  };
  
  const toggleTimer = () => {
    if (!timerActive && timerTime === 0) {
      handleSetTimer();
    }
    setTimerActive(prev => !prev);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timerActive && timerTime > 0) {
      interval = setInterval(() => {
        setTimerTime(prev => prev - 1);
      }, 1000);
    } else if (timerTime === 0 && timerActive) {
      setTimerActive(false);
      const sessionDuration = initialTime > 0 ? initialTime : 25 * 60;
      recordSessionAndCheckBadges({
        durationSeconds: sessionDuration,
        startTime: sessionStartTime,
        endTime: new Date(),
        isAmbientActive: activeAmbience !== 'none'
      }).then(newlyUnlocked => {
        if (newlyUnlocked && newlyUnlocked.length > 0) {
          setUnlockedToastBadge(newlyUnlocked[0]);
        }
      });
      addNotification(language === 'vi' ? '🎉 Hoàn thành phiên học tập tập trung!' : '🎉 Focus session completed!', 'success');
    }
    return () => clearInterval(interval);
  }, [timerActive, timerTime, initialTime, sessionStartTime, activeAmbience, language]);

  // Ambient sound player handler
  const playAmbience = (soundId: string) => {
    setActiveAmbience(soundId);
    const soundObj = AMBIENT_SOUNDS.find(s => s.id === soundId);
    if (!soundObj || !soundObj.url) {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      return;
    }

    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
    }
    
    audioRef.current.src = soundObj.url;
    audioRef.current.volume = ambienceVolume;
    audioRef.current.play().catch(e => {
      console.warn("Ambience play failed:", e);
      addNotification(
        language === 'vi'
          ? `Không phát được âm thanh "${soundObj.name.vi}"`
          : `Could not play "${soundObj.name.en}" sound`,
        'info'
      );
    });
  };

  const handleAmbienceVolumeChange = (vol: number) => {
    setAmbienceVolume(vol);
    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = ambienceVolume;
    }
  }, [ambienceVolume]);

  const t = TRANSLATIONS[language];

  // Voice activity detection
  const setupAudioAnalysis = (stream: MediaStream, peerId: string) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyzer = audioContext.createAnalyser();
      analyzer.fftSize = 256;
      source.connect(analyzer);
      const dataArray = new Uint8Array(analyzer.frequencyBinCount);
      audioAnalyzers.current.set(peerId, { analyzer, dataArray });
    } catch (err) {
      console.warn("Failed to setup audio analysis for", peerId, err);
    }
  };

  const checkAudioLevels = useCallback(() => {
    let maxLevel = 0;
    let currentSpeaker = null;

    audioAnalyzers.current.forEach(({ analyzer, dataArray }, peerId) => {
      analyzer.getByteFrequencyData(dataArray);
      const sum = dataArray.reduce((a, b) => a + b, 0);
      const average = sum / dataArray.length;
      if (average > maxLevel && average > 30) {
        maxLevel = average;
        currentSpeaker = peerId;
      }
    });

    setActiveSpeakerId(currentSpeaker);
    rafRef.current = requestAnimationFrame(checkAudioLevels);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(checkAudioLevels);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [checkAudioLevels]);

  // Main initialization
  useEffect(() => {
    if (!roomId) return;
    
    // Load local profile pic
    const savedPic = localStorage.getItem(`profilePic_${auth.currentUser?.uid || 'anon'}`);
    if (savedPic) setProfilePic(savedPic);

    socketRef.current = io(window.location.origin, {
      transports: ['polling', 'websocket'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000
    });
    console.log("Attempting to connect to signaling server at:", window.location.origin);
    
    socketRef.current.on("connect", () => {
      console.log("Connected to signaling server! Socket ID:", socketRef.current.id);
    });

    socketRef.current.on("connect_error", (err: any) => {
      console.error("Signaling connection error details:", err.message, err.type, err.context);
    });
    
    const currentUserName = myUserName;
    
    const initPeerManager = (stream?: MediaStream) => {
      const manager = new PeerConnectionManager(roomId, currentUserName, stream);
      peerManagerRef.current = manager;

      manager.onStream((peerId, remoteStream, remoteUserName) => {
        console.log("Remote stream received for peer:", peerId, remoteUserName);
        setPeers(prev => {
          const exists = prev.find(p => p.peerId === peerId);
          if (exists) {
            return prev.map(p => p.peerId === peerId ? { ...p, stream: remoteStream, userName: remoteUserName || p.userName } : p);
          }
          return [...prev, { peerId, stream: remoteStream, userName: remoteUserName || (language === 'vi' ? "Học viên" : "Student") }];
        });
        setupAudioAnalysis(remoteStream, peerId);
      });

      manager.onUserLeft((peerId) => {
        console.log("PeerJS stream disconnected for:", peerId);
        setPeers(prev => prev.map(p => p.peerId === peerId ? { ...p, stream: undefined } : p));
        audioAnalyzers.current.delete(peerId);
      });

      manager.onOpen((peerId) => {
        console.log("My Peer ID is ready:", peerId);
        setMyPeerId(peerId);
        socketRef.current.emit("join-room", { roomId, peerId, userName: currentUserName });
      });
    };

    // 1. Setup Local Stream
    navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((stream) => {
      // Set initial camera & microphone state to OFF (muted) when first entering
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) videoTrack.enabled = false;
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) audioTrack.enabled = false;
      
      setUserStream(stream);
      streamRef.current = stream;
      if (userVideoRef.current) {
        userVideoRef.current.srcObject = stream;
      }
      setupAudioAnalysis(stream, 'local');
      initPeerManager(stream);
    }).catch(err => {
      console.warn("Media access denied:", err);
      initPeerManager(undefined);
    });

    const refreshConnections = () => {
      console.log("Manually refreshing connections...");
      socketRef.current.emit("request-all-users", roomId);
    };

    // 2. Socket Events
    socketRef.current.on("user-joined", (payload: { peerId: string, userName: string }) => {
      console.log("User joined notification received:", payload);
      const myId = peerManagerRef.current?.getPeerId() || myPeerId;
      if (!payload.peerId || payload.peerId === myId) return;

      const formattedName = payload.userName || (language === 'vi' ? "Học viên" : "Student");
      addNotification(`${formattedName} ${language === 'vi' ? "đã tham gia phòng" : "joined the room"}`, 'success');

      // Add to peers list immediately
      setPeers(prev => {
        const exists = prev.find(p => p.peerId === payload.peerId);
        if (exists) {
          return prev.map(p => p.peerId === payload.peerId ? { ...p, userName: formattedName } : p);
        }
        return [...prev, { peerId: payload.peerId, userName: formattedName }];
      });
      // Existing user waits for newcomer's call to avoid WebRTC call collision.
    });

    socketRef.current.on("all-users", (users: { socketId: string, peerId: string, userName: string }[]) => {
      console.log("Received all room users:", users);
      const myId = peerManagerRef.current?.getPeerId() || myPeerId;
      const otherUsers = users.filter(u => u.peerId && u.peerId !== myId);
      
      // Update participants list immediately
      setPeers(prev => {
        const existingMap = new Map(prev.map(p => [p.peerId, p]));
        otherUsers.forEach(u => {
          const uName = u.userName || (language === 'vi' ? "Học viên" : "Student");
          if (existingMap.has(u.peerId)) {
            const current = existingMap.get(u.peerId)!;
            existingMap.set(u.peerId, { ...current, userName: uName });
          } else {
            existingMap.set(u.peerId, { peerId: u.peerId, userName: uName });
          }
        });
        return Array.from(existingMap.values());
      });

      // Call each existing user with increasing delays
      otherUsers.forEach((user, index) => {
        setTimeout(() => {
          if (peerManagerRef.current) {
            console.log("Calling existing user:", user.userName, user.peerId);
            peerManagerRef.current?.callUser(user.peerId, currentUserName);
          }
        }, 1000 + (index * 800));
      });
    });

    socketRef.current.on("user-updated-name", (payload: { peerId: string, userName: string }) => {
      setPeers(prev => prev.map(p => p.peerId === payload.peerId ? { ...p, userName: payload.userName } : p));
    });

    socketRef.current.on("user-left", (payload: { socketId: string, peerId?: string }) => {
      if (payload.peerId) {
        setPeers(prev => {
          const leavingUser = prev.find(p => p.peerId === payload.peerId);
          if (leavingUser) {
            addNotification(`${leavingUser.userName || (language === 'vi' ? "Học viên" : "Student")} ${language === 'vi' ? "đã rời phòng" : "left the room"}`, 'info');
          }
          return prev.filter(p => p.peerId !== payload.peerId);
        });
        audioAnalyzers.current.delete(payload.peerId);
      }
    });

    socketRef.current.on("receive-message", (payload: { message: string, senderId: string, senderName: string }) => {
      setMessages(prev => [...prev, {
        id: Math.random().toString(36).substring(7),
        senderId: payload.senderId,
        senderName: payload.senderName,
        text: payload.message,
        timestamp: Date.now()
      }]);
    });

    socketRef.current.on("receive-reaction", (payload: { reaction: string, targetPeerId: string, senderId: string }) => {
      setReactions(prev => ({
        ...prev,
        [payload.targetPeerId]: [...(prev[payload.targetPeerId] || []), { id: Math.random().toString(), emoji: payload.reaction }]
      }));
      setTimeout(() => {
        setReactions(prev => ({
          ...prev,
          [payload.targetPeerId]: prev[payload.targetPeerId].slice(1)
        }));
      }, 3000);
    });

    socketRef.current.on("update-goals", (goals: any[]) => {
      setGoals(goals);
    });

    socketRef.current.on("update-notes", (notes: string) => {
      setSharedNotes(notes);
      setNotes(notes);
    });

    socketRef.current.on("room-info", (info: { hostId: string, isLocked: boolean }) => {
      setHostId(info.hostId);
      setIsLocked(info.isLocked);
    });

    socketRef.current.on("room-locked-update", (payload: { isLocked: boolean }) => {
      setIsLocked(payload.isLocked);
    });

    socketRef.current.on("join-failed", (payload: { reason: string }) => {
      if (payload.reason === "locked") {
        alert(language === "vi" ? "Phòng này đã bị khóa." : "This room is locked.");
        onLeave();
      }
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      if (peerManagerRef.current) {
        peerManagerRef.current.destroy();
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track: any) => track.stop());
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [roomId, auth.currentUser]);

  
  const sendReaction = (reaction: string, targetPeerId: string) => {
    socketRef.current.emit('send-reaction', { roomId, reaction, targetPeerId });
    setReactions(prev => ({
      ...prev,
      [targetPeerId]: [...(prev[targetPeerId] || []), { id: Math.random().toString(), emoji: reaction }]
    }));
    setTimeout(() => {
      setReactions(prev => ({
        ...prev,
        [targetPeerId]: prev[targetPeerId].slice(1)
      }));
    }, 3000);
  };

  const handleProfilePicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setProfilePic(base64String);
        try { localStorage.setItem(`profilePic_${auth.currentUser?.uid || "anon"}`, base64String); } catch (e) { console.warn("Quota exceeded for profile pic", e); }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleMute = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMuted(!audioTrack.enabled);
      }
    }
  };

  const toggleCamera = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOff(!videoTrack.enabled);
      }
    }
  };

  const toggleScreenShare = async () => {
    if (isScreenSharing) {
      if (screenTrackRef.current) {
        screenTrackRef.current.stop();
        if (userVideoRef.current && streamRef.current) {
          userVideoRef.current.srcObject = streamRef.current;
        }
        screenTrackRef.current = null;

        // Switch everyone back to the camera track
        const cameraTrack = streamRef.current?.getVideoTracks()[0];
        if (peerManagerRef.current && cameraTrack) {
          peerManagerRef.current.replaceVideoTrack(cameraTrack);
        }
      }
      setIsScreenSharing(false);
      return;
    }

    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screenStream.getVideoTracks()[0];
      screenTrackRef.current = screenTrack;
      
      screenTrack.onended = () => {
        toggleScreenShare(); // revert when stopped
      };
      
      if (userVideoRef.current) {
        const currentAudio = streamRef.current?.getAudioTracks()[0];
        const newStream = new MediaStream([screenTrack]);
        if (currentAudio) newStream.addTrack(currentAudio);
        userVideoRef.current.srcObject = newStream;
      }
      
      setIsScreenSharing(true);

      // Send the screen track to everyone already in the call
      if (peerManagerRef.current) {
        peerManagerRef.current.replaceVideoTrack(screenTrack);
      }

    } catch (e) {
      console.warn("Screen share cancelled", e);
    }
  };

  const sendMessage = (e: React.FormEvent) => {

    e.preventDefault();
    if (!inputText.trim()) return;
    const senderName = myUserName;
    socketRef.current.emit("send-message", {
      roomId,
      message: inputText,
      senderName
    });
    setMessages(prev => [...prev, {
      id: Math.random().toString(36).substring(7),
      senderId: socketRef.current.id,
      senderName,
      text: inputText,
      timestamp: Date.now()
    }]);
    setInputText("");
  };

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalInput.trim()) return;
    const newGoal = {
      id: Math.random().toString(36).substring(7),
      text: goalInput,
      completed: false
    };
    socketRef.current.emit('add-goal', { roomId, goal: newGoal });
    setGoalInput("");
  };

  const toggleGoal = (goalId: string) => {
    socketRef.current.emit('toggle-goal', { roomId, goalId });
  };

  const deleteGoal = (goalId: string) => {
    socketRef.current.emit('delete-goal', { roomId, goalId });
  };

  const toggleLock = () => {
    const nextLocked = !isLocked;
    socketRef.current.emit('lock-room', { roomId, locked: nextLocked });
  };

  const isHost = hostId && myPeerId === hostId;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col text-white font-inter bg-black overflow-hidden"
      style={{ fontFamily: "'Poppins', sans-serif" }}
    >
      <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none" src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260315_073750_51473149-4350-4920-ae24-c8214286f323.mp4" />
      {/* Room Light Overlay */}
      <motion.div 
        animate={{ opacity: roomLight }}
        className="absolute inset-0 bg-black pointer-events-none z-10"
      />

      {/* Header */}
      <header className="relative z-20 p-6 flex items-center justify-between border-b border-white/10 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-white/40 animate-pulse" />
          <h2 className="italic text-xl" style={{ fontFamily: "'Source Serif 4', serif" }}>{t.studyRoom}</h2>
          {isHost && (
            <span className="px-1.5 py-0.5 rounded-md bg-yellow-500/20 border border-yellow-500/30 text-yellow-500 text-[8px] font-black uppercase tracking-tighter ml-2">Host</span>
          )}
          <span className="text-xs text-white/40 uppercase tracking-widest ml-2 px-2 py-1 rounded bg-white/10 border border-white/20">
            {roomId}
          </span>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              console.log("Manual refresh triggered");
              socketRef.current.emit("request-all-users", roomId);
            }}
            className="p-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white transition-all"
            title={language === "vi" ? "Làm mới kết nối" : "Refresh Connections"}
          >
            <RotateCcw size={14} />
          </button>
          <button 
            onClick={() => setIsTimerVisible(!isTimerVisible)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all ${timerActive ? "bg-white/10 border-white/30 text-white" : "bg-white/10 border-white/20 text-white/60"} border text-xs font-bold uppercase tracking-wider`}
          >
            <Timer size={14} className={timerActive ? "animate-pulse" : ""} />
            <span>{formatTime(timerTime)}</span>
          </button>
          {isHost && (
            <button 
              onClick={toggleLock}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-all border text-xs font-bold uppercase tracking-wider ${isLocked ? "bg-red-500/20 border-red-500/40 text-red-400" : "bg-green-500/10 border-green-500/20 text-green-400"}`}
              title={isLocked ? (language === "vi" ? "Mở khóa phòng" : "Unlock Room") : (language === "vi" ? "Khóa phòng" : "Lock Room")}
            >
              {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
              <span>{isLocked ? (language === "vi" ? "Đã khóa" : "Locked") : (language === "vi" ? "Công khai" : "Public")}</span>
            </button>
          )}
          <div className="relative">
            <button 
              onClick={() => setActiveSidebarTab(activeSidebarTab === 'participants' ? null : 'participants')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 text-xs font-medium transition-colors ${activeSidebarTab === 'participants' ? 'bg-white/20 text-white border border-white/40' : 'text-white/60 hover:bg-white/20 hover:text-white'}`}
            >
              <div className="flex -space-x-2 mr-1">
                <div className="w-6 h-6 rounded-full bg-blue-500/80 border border-black flex items-center justify-center text-white text-[10px] font-bold z-10" title={myUserName}>
                  {myUserName.charAt(0).toUpperCase()}
                </div>
                {peers.slice(0, 3).map((peer, i) => (
                  <div key={peer.peerId} className="w-6 h-6 rounded-full bg-white/20 border border-black flex items-center justify-center text-white text-[10px] font-bold" style={{ zIndex: 9 - i }} title={peer.userName || (language === 'vi' ? 'Học viên' : 'Student')}>
                    {(peer.userName || "H").charAt(0).toUpperCase()}
                  </div>
                ))}
                {peers.length > 3 && (
                  <div className="w-6 h-6 rounded-full bg-white/10 border border-black flex items-center justify-center text-white text-[8px] font-bold" style={{ zIndex: 0 }}>
                    +{peers.length - 3}
                  </div>
                )}
              </div>
              <span>{peers.length + 1} {peers.length + 1 === 1 ? (language === "vi" ? "Người" : "Person") : t.participants}</span>
            </button>
          </div>
          <button 
            onClick={onLeave}
            className="px-4 py-2 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white transition-all text-sm font-semibold flex items-center gap-2"
          >
            <PhoneOff size={16} />
            {t.leave}
          </button>
        </div>
      </header>
      {/* Video Grid Area */}
      <main className="relative z-20 flex-1 w-full flex overflow-hidden">
        <div className="relative flex-1 w-full h-full flex flex-col">
          {/* Whiteboard Overlay */}
            <AnimatePresence>
              {isWhiteboardOpen && (
                <motion.div
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute inset-0 z-30 pointer-events-auto flex items-center justify-center p-12"
                >
<Whiteboard socket={socketRef.current} roomId={roomId} onClose={() => setIsWhiteboardOpen(false)} />
                </motion.div>
              )}
            </AnimatePresence>

                        {/* Pomodoro Overlay */}
            <AnimatePresence>
              {isTimerVisible && (
                <motion.div
                  drag
                  dragMomentum={false}
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  className="absolute left-6 top-6 w-52 liquid-glass-strong p-5 pointer-events-auto flex flex-col gap-5 shadow-2xl z-40 cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Timer size={18} className="text-white" />
                      <span className="text-xs font-bold uppercase tracking-widest">{timerMode === 'work' ? t.focus : t.break}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {!timerActive && (
                        <button 
                          onClick={() => setIsEditingTimer(!isEditingTimer)}
                          onPointerDown={(e) => e.stopPropagation()}
                          className="text-[10px] uppercase tracking-wider bg-white/10 hover:bg-white/20 px-2 py-0.5 rounded-full transition-colors cursor-pointer text-white/70"
                        >
                          {language === 'en' ? 'Set' : 'Cài đặt'}
                        </button>
                      )}
                      <button onClick={() => setIsTimerVisible(false)} className="text-white/40 hover:text-white">
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                  <div className="relative flex items-center justify-center">
                    {isEditingTimer && !timerActive ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-black/60 rounded-full backdrop-blur-sm">
                        <input 
                          type="number" 
                          value={timerInputMinutes}
                          onChange={(e) => setTimerInputMinutes(e.target.value)}
                          onPointerDown={(e) => e.stopPropagation()}
                          className="w-16 bg-black/40 border border-white/20 rounded-xl px-2 py-1 text-center text-xl text-white outline-none focus:border-white/50"
                          min="1"
                          max="999"
                        />
                        <button 
                          onClick={handleSetTimer}
                          onPointerDown={(e) => e.stopPropagation()}
                          className="mt-2 bg-white text-black px-3 py-1 rounded-xl text-xs font-semibold hover:bg-white/90 cursor-pointer"
                        >
                          OK
                        </button>
                      </div>
                    ) : null}
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        className="text-white/10"
                      />
                      <motion.circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray="440"
                        animate={{ strokeDashoffset: initialTime > 0 ? 352 * (1 - timerTime / initialTime) : 0 }}
                        transition={{ duration: 1, ease: "linear" }}
                        className="text-white"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="text-3xl font-light tracking-tighter tabular-nums">{formatTime(timerTime)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-4">
                    <button 
                      onClick={resetTimer}
                      className="w-10 h-10 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 transition-all"
                    >
                      <RotateCcw size={18} />
                    </button>
                    <button 
                      onClick={toggleTimer}
                      className="w-14 h-14 rounded-full bg-white flex items-center justify-center hover:scale-110 transition-all shadow-lg shadow-white/20"
                    >
                      {timerActive ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
                    </button>
                    <div className="w-10 h-10" />
                  </div>
                  <div className="flex bg-white/10 rounded-full p-1 mt-2">
                    <button 
                      onClick={() => {
                        setTimerMode('work');
                        setTimerActive(false);
                      }}
                      className={`flex-1 py-2 rounded-full text-[10px] font-bold uppercase transition-all ${
                        timerMode === 'work' ? 'bg-white text-black' : 'text-white/40 hover:text-white'
                      }`}
                    >
                      Work
                    </button>
                    <button 
                      onClick={() => {
                        setTimerMode('break');
                        setTimerActive(false);
                      }}
                      className={`flex-1 py-2 rounded-full text-[10px] font-bold uppercase transition-all ${
                        timerMode === 'break' ? 'bg-white text-black' : 'text-white/40 hover:text-white'
                      }`}
                    >
                      Break
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

                    {/* Discovery Overlay */}
          <AnimatePresence>
            {isDiscoveryOpen && (
              <motion.div
                initial={{ opacity: 0, x: 20, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 20, scale: 0.95 }}
                className="absolute right-6 top-6 bottom-6 w-80 liquid-glass-strong shadow-2xl pointer-events-auto flex flex-col overflow-hidden z-40"
              >
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles size={16} className="text-white" />
                    <span className="text-xs font-bold uppercase tracking-wider">{t.discover}</span>
                  </div>
                  <button onClick={() => setIsDiscoveryOpen(false)} className="text-white/40 hover:text-white">
                    <X size={16} />
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                  <div className="mb-6">
                    <h4 className="text-sm font-bold">{t.suggested}</h4>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">{t.basedOnInterest}</p>
                  </div>
                  <div className="space-y-3">
                    {recommendedRooms.map((room) => (
                      <div 
                        key={room.id}
                        className="group p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/20 transition-all cursor-pointer hover:bg-white/10"
                      >
                        <div className="flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/5 transition-colors">
                                <Users size={16} className="text-white/40 group-hover:text-white" />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-white group-hover:text-white transition-colors">{room.name[language]}</p>
                                <div className="flex items-center gap-2 mt-1 opacity-40">
                                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                  <span className="text-[10px] uppercase tracking-widest">{room.participants} online</span>
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => {
                                if (room.id !== roomId) {
                                  onJoinRoom(room.id);
                                  setIsDiscoveryOpen(false);
                                }
                              }}
                              className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase transition-all ${
                                room.id === roomId 
                                  ? 'bg-white/10 text-white/40 cursor-default' 
                                  : 'bg-white text-black hover:bg-white/80'
                              }`}
                            >
                              {room.id === roomId ? 'Current' : 'Join'}
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Video Grid (Zoom-style) */}
          <motion.div 
            drag
            dragMomentum={false}
            className="absolute right-8 top-32 z-30 grid gap-3 p-3 liquid-glass-strong overflow-y-auto custom-scrollbar place-content-center items-center cursor-grab active:cursor-grabbing"
            style={{ 
              width: '360px',
              maxHeight: '60vh',
              gridTemplateColumns: `repeat(${
                Math.ceil(Math.sqrt(peers.length + 1))
              }, minmax(0, 1fr))` 
            }}
          >
            {/* User Video/Avatar */}
            <motion.div layout className={`relative w-full max-h-full aspect-video rounded-xl overflow-hidden bg-black shadow-lg group border transition-all duration-500 ${activeSpeakerId === 'local' ? 'border-white ring-2 ring-white/50' : 'border-white/10 hover:border-white/30'}`}
            >
              {isCameraOff && profilePic ? (
                <img src={profilePic} alt="Me" className="w-full h-full object-cover" />
              ) : isCameraOff ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20">
                  <User size={48} />
                </div>
              ) : (
                <video
                  ref={userVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="w-full h-full object-cover bg-white/5"
                />
              )}
              
              <div className="absolute bottom-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-white">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                {myUserName} ({language === 'vi' ? 'Bạn' : 'You'})
                {isMuted && <MicOff size={12} className="text-white ml-1" />}
              </div>

              {/* Maximize Button */}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => setMaximizedPeerId('local')}
                  className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/60 transition-all border border-white/10"
                  title="Maximize"
                >
                  <Maximize2 size={18} />
                </button>
              </div>

              {/* Reactions Overlay */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                <AnimatePresence>
                  {(reactions[peerManagerRef.current?.getPeerId() || 'local'] || []).map((r) => (
                    <motion.div
                      key={r.id}
                      animate={{ 
                        opacity: [0, 1, 1, 0],
                      }}
                      exit={{ opacity: 0 }}
                      className="absolute bottom-10 left-1/2 -translate-x-1/2 text-3xl"
                    >
                      {r.emoji}
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>

            {/* Peer Videos/Avatars */}
            {peers.map((peer) => (
              <motion.div layout key={peer.peerId} className={`relative w-full max-h-full aspect-video rounded-xl overflow-hidden bg-black shadow-lg group border transition-all duration-500 ${activeSpeakerId === peer.peerId ? 'border-white ring-2 ring-white/50' : 'border-white/10 hover:border-white/30'}`}
              >
                {peer.stream ? (
                  <Video stream={peer.stream} />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-white/40 bg-zinc-900/90">
                    <div className="w-14 h-14 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white text-xl font-bold">
                      {(peer.userName || "H").charAt(0).toUpperCase()}
                    </div>
                    <span className="text-xs font-semibold text-white/80">{peer.userName || (language === 'vi' ? 'Học viên' : 'Student')}</span>
                    <span className="text-[10px] text-white/40 uppercase tracking-widest">{language === 'vi' ? 'Sẵn sàng' : 'Ready'}</span>
                  </div>
                )}
                <div className="absolute bottom-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  {peer.userName || (language === 'vi' ? 'Học viên' : 'Student')}
                </div>

                {/* Maximize Button for Peer */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setMaximizedPeerId(peer.peerId)}
                    className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/60 transition-all border border-white/10"
                    title="Maximize"
                  >
                    <Maximize2 size={18} />
                  </button>
                </div>

                {/* Reactions for Peer */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
                  <AnimatePresence>
                    {(reactions[peer.peerId] || []).map((r) => (
                      <motion.div
                        key={r.id}
                        animate={{ 
                          opacity: [0, 1, 1, 0],
                        }}
                        exit={{ opacity: 0 }}
                        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-3xl"
                      >
                        {r.emoji}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Quick Reaction Bar */}
                <div className="absolute top-3 left-3 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {['👏', '🧠', '❤️', '🔥', '✨'].map(emoji => (
                    <button
                      key={emoji}
                      onClick={(e) => {
                        e.stopPropagation();
                        sendReaction(peer.peerId, emoji);
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Unified Sidebar */}
        <AnimatePresence>
          {activeSidebarTab && (
            <motion.aside
              initial={{ width: 0, opacity: 0, x: 20 }}
              animate={{ width: 380, opacity: 1, x: 0 }}
              exit={{ width: 0, opacity: 0, x: 20 }}
              className="relative z-30 bg-white/[0.02] backdrop-blur-3xl border-l border-white/10 flex flex-col overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.8)]"
            >
              {/* Liquid Effect Background */}
              <div className="absolute inset-0 -z-10 opacity-20 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-white blur-[100px] animate-pulse" />
              </div>

              {/* Sidebar Header */}
              <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                    {activeSidebarTab === 'chat' && <MessageCircle size={18} className="text-white" />}
                    {activeSidebarTab === 'goals' && <ListTodo size={18} className="text-white" />}
                    {activeSidebarTab === 'notes' && <NotebookPen size={18} className="text-white" />}
                    {activeSidebarTab === 'participants' && <Users size={18} className="text-white" />}
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] block">
                      {activeSidebarTab === 'chat' ? t.chat : activeSidebarTab === 'goals' ? t.goals : activeSidebarTab === 'participants' ? t.participants : t.notes}
                    </span>
                    <span className="text-[9px] text-white/30 uppercase tracking-widest">Collaborative Space</span>
                  </div>
                </div>
                <button 
                  onClick={() => setActiveSidebarTab(null)} 
                  className="group"
                >
                  <X size={20} className="group-hover:rotate-90 transition-transform" />
                </button>
              </div>

              {/* Sidebar Tabs Switcher */}
              <div className="flex border-b border-white/10">
                {(['chat', 'goals', 'notes', 'participants', 'badges'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveSidebarTab(tab)}
                      className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors ${
                        activeSidebarTab === tab ? "text-white border-b-2 border-white/80"
                        : 'text-white/30 hover:text-white/60'
                    }`}
                  >
                    {tab === 'chat' ? (language === "vi" ? "Chat" : "Chat") : 
                     tab === 'goals' ? (language === "vi" ? "Tiêu" : "Goals") : 
                     tab === 'notes' ? (language === "vi" ? "Ghi" : "Notes") : 
                     tab === 'participants' ? (language === "vi" ? "Người" : "Users") :
                     (language === "vi" ? "Huy chương" : "Badges")}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col px-6 pb-6">
                {activeSidebarTab === 'participants' && (
                  <div className="space-y-6 pt-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[10px] font-black uppercase tracking-widest text-white/40">Active Now ({peers.length + 1})</h3>
                      <button 
                        onClick={() => socketRef.current.emit("request-all-users", roomId)}
                        className="text-[10px] text-white/40 hover:text-white transition-colors flex items-center gap-1"
                      >
                        <RotateCcw size={10} />
                        Refresh
                      </button>
                    </div>

                    <div className="space-y-3">
                      {/* Local User */}
                      <div className="p-4 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            <div className="w-10 h-10 rounded-full bg-blue-500/80 border border-white/20 flex items-center justify-center text-white text-xs font-bold shrink-0">
                              {myUserName.charAt(0).toUpperCase()}
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-zinc-900" />
                          </div>
                          <div className="flex flex-col">
                            {isEditingName ? (
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <input 
                                  type="text" 
                                  value={nameInput}
                                  onChange={(e) => setNameInput(e.target.value)}
                                  onKeyDown={(e) => { if (e.key === 'Enter') handleSaveName(nameInput); }}
                                  className="bg-black/60 border border-white/30 rounded px-2 py-0.5 text-xs text-white focus:outline-none w-28"
                                  autoFocus
                                />
                                <button 
                                  onClick={() => handleSaveName(nameInput)}
                                  className="px-2 py-0.5 bg-white text-black text-[10px] font-bold rounded hover:bg-white/90"
                                >
                                  {language === 'vi' ? 'Lưu' : 'Save'}
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-white tracking-wider">{myUserName}</span>
                                <button 
                                  onClick={() => { setIsEditingName(true); setNameInput(myUserName); }}
                                  className="text-[10px] text-white/50 hover:text-white underline cursor-pointer"
                                  title="Đổi tên"
                                >
                                  {language === 'vi' ? 'Sửa' : 'Edit'}
                                </button>
                                <span className="px-1 py-0.5 rounded bg-white text-[8px] font-black text-black uppercase">{language === 'vi' ? 'Bạn' : 'You'}</span>
                                {isHost && <span className="px-1 py-0.5 rounded bg-yellow-500 text-[8px] font-black text-black uppercase">Host</span>}
                              </div>
                            )}
                            <span className="text-[9px] text-white/40 uppercase tracking-tighter">{language === 'vi' ? 'Đã kết nối' : 'Connected'}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isMuted ? <MicOff size={14} className="text-red-400" /> : <Mic size={14} className="text-green-400" />}
                          {isCameraOff ? <CameraOff size={14} className="text-red-400" /> : <Camera size={14} className="text-green-400" />}
                        </div>
                      </div>

                      {/* Peer Users */}
                      {peers.map((peer) => (
                        <div key={peer.peerId} className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <div className="w-10 h-10 rounded-full bg-white/10 border border-white/10 flex items-center justify-center text-white text-xs font-bold shrink-0">
                                {(peer.userName || "H").charAt(0).toUpperCase()}
                              </div>
                              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-500 border-2 border-zinc-900" />
                            </div>
                            <div className="flex flex-col">
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-white/80 uppercase tracking-wider">{peer.userName || (language === 'vi' ? 'Học viên' : 'Student')}</span>
                                {hostId === peer.peerId && <span className="px-1 py-0.5 rounded bg-yellow-500/20 text-[8px] font-black text-yellow-500 uppercase border border-yellow-500/30">Host</span>}
                              </div>
                              <span className="text-[9px] text-white/40 uppercase tracking-tighter">{peer.stream ? (language === 'vi' ? 'Có camera' : 'Video Active') : (language === 'vi' ? 'Có mic / thoại' : 'Voice Only')}</span>
                            </div>
                          </div>
                        </div>
                      ))}

                      {peers.length === 0 && (
                        <div className="py-12 text-center border border-dashed border-white/10 rounded-3xl opacity-20">
                          <Users size={32} className="mx-auto mb-3" />
                          <p className="text-[10px] font-bold uppercase tracking-widest">Waiting for others</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {activeSidebarTab === 'chat' && (
                  <div className="flex-1 flex flex-col h-full overflow-hidden">
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pt-4 pb-4">
                      {messages.map((msg, idx) => {
                        const isMe = msg.senderId === socketRef.current?.id;
                        return (
                          <motion.div 
                            initial={{ opacity: 0, x: isMe ? 20 : -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            key={idx} 
                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            {!isMe && (
                                <span className="text-[10px] opacity-50 block mb-1 font-bold">
                                  {msg.senderName}
                                </span>
                            )}
                            <div className={`max-w-[90%] p-4 rounded-2xl text-[11px] leading-relaxed shadow-lg ${
                              isMe 
                                ? 'bg-white text-black rounded-br-none shadow-white/10' 
                                : "bg-white/10 text-white rounded-bl-none"
                            }`}>
                              {msg.text}
                            </div>
                          </motion.div>
                        );
                      })}
                      <div ref={chatEndRef} />
                    </div>
                    <form onSubmit={sendMessage} className="flex gap-2 shrink-0 pt-4 border-t border-white/10 bg-transparent">
                      <div className="flex-1 relative group">
                        <input 
                          type="text" 
                          value={inputText}
                          onChange={(e) => setInputText(e.target.value)}
                          placeholder={t.typeMessage}
                          className="w-full bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all pr-12"
                        />
                      </div>
                      <button 
                        type="submit" 
                        disabled={!inputText.trim()}
                        className="w-12 h-12 rounded-full bg-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed hover:bg-white/80 transition-colors shrink-0"
                      >
                        <Send size={16} />
                      </button>
                    </form>
                  </div>
                )}

                {activeSidebarTab === 'goals' && (
                  <div className="flex-1 flex flex-col h-full overflow-hidden">
                    <form onSubmit={addGoal} className="shrink-0 pt-4 pb-4 sticky top-0 bg-transparent z-10">
                      <div className="relative group">
                        <input 
                          type="text" 
                          value={goalInput}
                          onChange={(e) => setGoalInput(e.target.value)}
                          placeholder={t.addNewGoal}
                          className="w-full bg-white/5 border border-white/10 rounded-full px-5 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all pr-12"
                        />
                        <button 
                          type="submit"
                          disabled={!goalInput.trim()}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 disabled:opacity-50 transition-colors"
                        >
                          <Send size={12} />
                        </button>
                      </div>
                    </form>
                    
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3">
                      <AnimatePresence>
                        {goals.length === 0 ? (
                          <div className="text-center text-white/30 text-xs py-8 italic">
                            No goals yet. Start by adding one!
                          </div>
                        ) : (
                          goals.map(goal => (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, scale: 0.9 }}
                              key={goal.id} 
                              className={`group flex items-start gap-3 p-4 rounded-2xl border transition-all ${
                                goal.completed ? 'bg-white/5 border-white/5' : 'bg-white/10 border-white/10 hover:border-white/20'
                              }`}
                            >
                              <button 
                                onClick={() => toggleGoal(goal.id)}
                                className={`mt-0.5 shrink-0 transition-colors ${goal.completed ? 'text-green-500' : 'text-white/40 hover:text-white'}`}
                              >
                                {goal.completed ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                              </button>
                              <div className="flex-1 min-w-0">
                                <p className={`text-sm leading-relaxed break-words ${goal.completed ? 'text-white/40 line-through' : 'text-white/90'}`}>
                                  {goal.text}
                                </p>
                                <span className="text-[10px] text-white/30 uppercase tracking-widest block mt-2">
                                  {goal.authorName}
                                </span>
                              </div>
                              <button 
                                onClick={() => deleteGoal(goal.id)}
                                className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-white transition-colors shrink-0 p-1"
                              >
                                <Trash2 size={14} />
                              </button>
                            </motion.div>
                          ))
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                )}

                {activeSidebarTab === 'notes' && (
                  <div className="flex-1 flex flex-col h-full pt-4">
                    <textarea 
                      value={notes}
                      onChange={(e) => {
                        setNotes(e.target.value);
                        saveNotes(e.target.value);
                      }}
                      placeholder={t.typeNotes}
                      className="flex-1 bg-white/5 border border-white/10 rounded-2xl p-5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all resize-none custom-scrollbar leading-relaxed"
                    />
                    <div className="shrink-0 pt-4 flex justify-between items-center text-[10px] text-white/30 uppercase tracking-widest font-bold">
                      <span>{language === 'vi' ? 'Tự động lưu' : 'Auto-saving'}</span>
                      <Sparkles size={12} className="text-white" />
                    </div>
                  </div>
                )}

                {activeSidebarTab === 'badges' && (
                  <div className="flex-1 overflow-y-auto custom-scrollbar pt-4 text-black">
                    <div className="bg-white rounded-2xl p-4 shadow-xl">
                      <BadgeShowcase 
                        language={language} 
                        onUnlockNewBadge={(b) => setUnlockedToastBadge(b)} 
                      />
                    </div>
                  </div>
                )}
              </div>
</motion.aside>
          )}
        </AnimatePresence>

        {/* Maximized Video Overlay */}
        <AnimatePresence>
          {maximizedPeerId && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black flex flex-col p-4 md:p-8"
            >
              <div className="absolute top-6 right-6 z-[110]">
                <button
                  onClick={() => setMaximizedPeerId(null)}
                  className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 relative flex items-center justify-center">
                {maximizedPeerId === 'local' ? (
                  isCameraOff && profilePic ? (
                    <img src={profilePic} alt="Me" className="max-w-full max-h-full object-contain rounded-3xl" />
                  ) : isCameraOff ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-white/20 rounded-3xl">
                      <User size={120} />
                    </div>
                  ) : (
                    <video
                      ref={(el) => {
                        if (el && userVideoRef.current) {
                          el.srcObject = userVideoRef.current.srcObject;
                        }
                      }}
                      autoPlay
                      muted
                      playsInline
                      className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl"
                    />
                  )
                ) : (
                  (() => {
                    const peer = peers.find(p => p.peerId === maximizedPeerId);
                    if (!peer || !peer.stream) return (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-4 text-white/20 bg-zinc-900 rounded-3xl">
                        <Users size={80} />
                        <p className="text-sm uppercase tracking-widest">{t.waiting}</p>
                      </div>
                    );
                    return <Video stream={peer.stream} className="max-w-full max-h-full object-contain rounded-3xl shadow-2xl" />;
                  })()
                )}
                
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 px-6 py-3 rounded-full bg-black/60 backdrop-blur-md text-xs font-bold uppercase tracking-widest border border-white/10">
                  {maximizedPeerId === 'local' 
                    ? (auth.currentUser?.displayName || "You") 
                    : (peers.find(p => p.peerId === maximizedPeerId)?.userName || "Student")
                  }
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Controls */}
        <AnimatePresence>
          {isAmbienceMenuOpen && (
            <motion.div 
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="absolute bottom-24 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-xl border border-white/10 rounded-3xl p-6 min-w-[300px] shadow-2xl"
            >
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
                      <Volume2 size={14} className="text-blue-400" />
                      {t.ambience}
                    </span>
                    <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md">
                      {Math.round(ambienceVolume * 100)}%
                    </span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="1" 
                    step="0.01" 
                    value={ambienceVolume}
                    onChange={(e) => handleAmbienceVolumeChange(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-blue-400"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/70 flex items-center gap-2">
                      <Sparkles size={14} className="text-amber-400" />
                      {t.lighting}
                    </span>
                    <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md">
                      {Math.round(roomLight * 100)}%
                    </span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="0.8" 
                    step="0.01" 
                    value={roomLight}
                    onChange={(e) => setRoomLight(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-400"
                  />
                </div>
                
                <div className="grid grid-cols-5 gap-2 pt-1">
                  {AMBIENT_SOUNDS.map((sound) => {
                    const Icon = sound.icon;
                    const isActive = activeAmbience === sound.id;
                    return (
                      <button
                        key={sound.id}
                        onClick={() => playAmbience(sound.id)}
                        className={`flex flex-col items-center gap-2 p-2.5 rounded-xl transition-all border ${
                          isActive 
                            ? "bg-white text-black border-white shadow-lg shadow-white/20 scale-105 font-bold" 
                            : "bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/10"
                        }`}
                      >
                        <Icon size={18} className={isActive ? "text-black" : "text-white/80"} />
                        <span className="text-[10px] uppercase tracking-tighter truncate w-full text-center">
                          {sound.name[language]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      <footer className="relative z-20 p-4 md:p-8 flex items-center md:justify-center gap-3 md:gap-6 bg-black/40 backdrop-blur-md border-t border-white/10 overflow-x-auto custom-scrollbar no-scrollbar-mobile whitespace-nowrap">

        <button 
          onClick={() => setActiveSidebarTab(activeSidebarTab === 'chat' ? null : 'chat')}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            activeSidebarTab === 'chat' ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
        >
          <MessageCircle size={20} className="md:size-6" />
        </button>

        <button 
          onClick={() => setIsDiscoveryOpen(!isDiscoveryOpen)}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            isDiscoveryOpen ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
          title={t.discover}
        >
          <Sparkles size={20} className="md:size-6" />
        </button>

        <button 
          onClick={() => setActiveSidebarTab(activeSidebarTab === 'goals' ? null : 'goals')}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            activeSidebarTab === 'goals' ? 'bg-white text-black shadow-lg shadow-white/20 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
          title={t.goals}
        >
          <ListTodo size={20} className="md:size-6" />
        </button>

        <button 
          onClick={() => setActiveSidebarTab(activeSidebarTab === 'notes' ? null : 'notes')}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            activeSidebarTab === 'notes' ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
          title={t.notes}
        >
          <NotebookPen size={20} className="md:size-6" />
        </button>

        <button 
          onClick={() => setActiveSidebarTab(activeSidebarTab === 'participants' ? null : 'participants')}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            activeSidebarTab === 'participants' ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
          title={t.participants}
        >
          <div className="relative">
            <Users size={20} className="md:size-6" />
            <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-blue-500 rounded-full text-[9px] flex items-center justify-center text-white font-black border-2 border-zinc-900 shadow-lg">
              {peers.length + 1}
            </span>
          </div>
        </button>

        <div className="w-px h-8 bg-white/10 mx-1 md:mx-2 flex-shrink-0" />

        <button 
          onClick={() => setIsAmbienceMenuOpen(!isAmbienceMenuOpen)}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            activeAmbience !== 'none' || isAmbienceMenuOpen ? 'bg-white text-black shadow-lg shadow-white/10 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
        >
          <Music size={20} className="md:size-6" />
        </button>

        <div className="w-px h-8 bg-white/10 mx-1 md:mx-2 flex-shrink-0" />

        <input
          type="file"
          ref={fileInputRef}
          onChange={handleProfilePicUpload}
          accept="image/*"
          className="hidden"
        />

        <button 
          onClick={() => fileInputRef.current?.click()}
          className="w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
          title={t.uploadPic}
        >
          <Upload size={20} className="md:size-6" />
        </button>

        <button 
          onClick={toggleMute}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            isMuted ? 'bg-white text-black shadow-lg shadow-white/20' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
        >
          {isMuted ? <MicOff size={20} className="md:size-6" /> : <Mic size={20} className="md:size-6" />}
        </button>

        <button 
          onClick={toggleCamera}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            isCameraOff ? 'bg-white text-black shadow-lg shadow-white/20' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
        >
          {isCameraOff ? <CameraOff size={20} className="md:size-6" /> : <Camera size={20} className="md:size-6" />}
        </button>

        <button 
          onClick={toggleScreenShare}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            isScreenSharing ? 'bg-white text-black shadow-lg shadow-white/20 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
          title="Share Screen"
        >
          {isScreenSharing ? <MonitorOff size={20} className="md:size-6" /> : <Monitor size={20} className="md:size-6" />}
        </button>

        <button 
          onClick={() => setIsWhiteboardOpen(!isWhiteboardOpen)}
          className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 flex items-center justify-center transition-all ${
            isWhiteboardOpen ? 'bg-white text-black shadow-lg shadow-white/20 scale-110' : 'bg-white/10 hover:bg-white/20 text-white'
          }`}
          title="Whiteboard"
        >
          <Edit3 size={20} className="md:size-6" />
        </button>

        <button className="w-12 h-12 md:w-14 md:h-14 rounded-full flex-shrink-0 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all">
          <Maximize2 size={20} className="md:size-6" />
        </button>
      </footer>

      {/* Notifications Toast */}
      <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
              className={`px-6 py-3 rounded-2xl backdrop-blur-xl border shadow-2xl flex items-center gap-3 min-w-[240px] ${
                n.type === 'success' ? 'bg-green-500/20 border-green-500/30 text-green-400' : 'bg-white/10 border-white/20 text-white/80'
              }`}
            >
              {n.type === 'success' ? <Users size={16} /> : <Info size={16} />}
              <span className="text-xs font-bold uppercase tracking-widest">{n.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default StudyRoom;
