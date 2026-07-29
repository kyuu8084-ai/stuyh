import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, Users, BookOpen, Send, Plus, Search, ChevronRight, 
  LayoutGrid, List as ListIcon, X, Image as ImageIcon, Mic, StopCircle, 
  Play as PlayIcon, Trash2, ArrowLeft, Heart, Share2, MoreHorizontal, 
  Edit, Camera, Link as LinkIcon, Calendar as CalendarIcon, Pin, 
  Sparkles, Flame, Award, Filter, ThumbsUp, CheckCircle2, Tag, Eye
} from 'lucide-react';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, getDocs, where, doc, setDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { db, auth, signInWithGoogle } from '../lib/firebase';
import '../styles/fonts.css';
import '../styles/theme.css';

interface Post {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  authorBadge?: string;
  categoryId: string;
  createdAt: any;
  image?: string;
  audio?: string;
  isPinned?: boolean;
  likes?: number;
  commentsCount?: number;
  viewsCount?: number;
  tags?: string[];
}

interface Comment {
  id: string;
  postId: string;
  content: string;
  authorId: string;
  authorName: string;
  authorBadge?: string;
  createdAt: any;
  likes?: number;
}

interface UserProfile {
  id: string;
  displayName: string;
  bio?: string;
  photoURL?: string;
  headerURL?: string;
  createdAt: any;
}

interface Category {
  id: string;
  title: string;
  slug: string;
  desc?: string;
  icon?: string;
}

// Initial High-Quality Seed Data for Forum
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'general', title: 'Thảo Luận Chung', slug: 'general', desc: 'Góc hỏi đáp & chia sẻ góc nhìn học tập' },
  { id: 'majors', title: 'Định Hướng Ngành Học', slug: 'majors', desc: 'Chọn ngành, chọn trường ĐH & xu hướng 2026+' },
  { id: 'scholarships', title: 'Săn Học Bổng & Du Học', slug: 'scholarships', desc: 'Kinh nghiệm thi IELTS, làm Hồ sơ & Portfolio' },
  { id: 'career', title: 'Thực Tập & Tuyển Dụng', slug: 'career', desc: 'Review CV, phỏng vấn & cơ hội việc làm Tech/Biz' },
  { id: 'ai-tech', title: 'Công Nghệ & AI', slug: 'ai-tech', desc: 'Ứng dụng công cụ AI & lập trình trong học tập' },
  { id: 'mentors', title: 'Góc Chia Sẻ Cố Vấn', slug: 'mentors', desc: 'Bài viết chuyên sâu từ Chuyên gia & Mentor' }
];

const INITIAL_POSTS: Post[] = [
  {
    id: 'seed-1',
    title: '📌 [Cẩm Nang 2026] Chọn Ngành Học Kỷ Nguyên AI: Nên Chọn Công Nghệ AI, Vi Mạch Bán Dẫn Hay Fintech?',
    content: `Chào các bạn sinh viên và sĩ tử 2026+!

Rất nhiều bạn hỏi tôi: "Em nên chọn Công Nghệ Thông Tin (AI), Kỹ Thuật Vi Mạch Bán Dẫn hay Quản Trị Fintech để không lo bị đào thải trong 5-10 năm tới?"

Dưới đây là 3 điểm cốt lõi giúp các bạn định hướng:

1. Kỹ sư AI & Data Science:
- Nhu cầu cực lớn ở lĩnh vực LLM, Computer Vision, MLOps.
- Lương Fresher dao động 18 - 28 triệu/tháng.
- Yêu cầu bắt buộc: Tư duy Toán giải tích, Xác suất thống kê & Tiếng Anh đọc tài liệu chuẩn.

2. Vi Mạch Bán Dẫn (Semiconductor Design):
- Chiến lược quốc gia đang rót vốn hàng tỷ USD. Các tập đoàn như Synopsys, Marvell, NVIDIA đang mở rộng R&D tại VN.
- Lương kỹ sư mới ra trường từ 22 - 35 triệu/tháng.
- Cần học sâu môn Kỹ thuật Điện tử, Kiến trúc máy tính & ngôn ngữ Verilog/VHDL.

3. Fintech & Quản Trị Kinh Doanh Số:
- Kết hợp giữa tài chính truyền thống & công nghệ ngân hàng số.
- Phù hợp với bạn thích kinh tế nhưng có tư duy phân tích dữ liệu (SQL, Python for Finance).

💡 Lời khuyên: Đừng chỉ chọn ngành vì "Hot Name", hãy nhìn vào năng lực lõi và khả năng kiên trì của bản thân!`,
    authorId: 'mentor-1',
    authorName: 'TS. Nguyễn Hoàng Nam',
    authorBadge: 'Senior AI Specialist @ Google / VinAI',
    categoryId: 'majors',
    createdAt: new Date(Date.now() - 3600000 * 2),
    isPinned: true,
    likes: 342,
    commentsCount: 48,
    viewsCount: 2150,
    tags: ['#ĐịnhHướng2026', '#AI', '#ViMạchBánDẫn', '#Fintech']
  },
  {
    id: 'seed-2',
    title: '📌 Tổng Hợp Các Khối Thi Xét Tuyển ĐH (A00, A01, D01, D07...) & Bí Quyết Phân Bổ Nguyện Vọng An Toàn',
    content: `Để giúp các sĩ tử không bị bỡ ngỡ khi đăng ký nguyện vọng Đại học 2026+, Ban Quản Trị tổng hợp danh sách các khối thi phổ biến nhất:

- Khối A00 (Toán, Lý, Hóa): Ngành Kỹ thuật phần mềm, Vi mạch, Hóa dược.
- Khối A01 (Toán, Lý, Anh): Ngành AI, Khoa học dữ liệu, Ngân hàng, UI/UX.
- Khối D01 (Toán, Văn, Anh): Ngành Truyền thông số, Kinh tế quốc tế, Thương mại điện tử.
- Khối D07 (Toán, Hóa, Anh): Ngành Công nghệ sinh học, Dược học, Kỹ thuật y sinh.

Mẹo xếp nguyện vọng theo công thức 3-Tầng:
- Tầng 1 (1-3 NV): Ngành/Trường mơ ước (Điểm chuẩn có thể cao hơn điểm thi 1-1.5 điểm).
- Tầng 2 (4-6 NV): Ngành/Trường vừa sức (Điểm ngang bằng điểm thi thử).
- Tầng 3 (7-10 NV): Ngành/Trường an toàn chắc chắn đỗ để không bị rớt nguyện vọng.`,
    authorId: 'admin-1',
    authorName: 'Ban Cố Vấn Tuyển Sinh',
    authorBadge: 'Verified Admin',
    categoryId: 'general',
    createdAt: new Date(Date.now() - 3600000 * 5),
    isPinned: true,
    likes: 289,
    commentsCount: 35,
    viewsCount: 1840,
    tags: ['#KhốiThi2026', '#XétTuyểnĐH', '#CẩmNang']
  },
  {
    id: 'seed-3',
    title: 'Review Thực Tế Ngành UI/UX Design: Lương Fresher Có Thực Sự 15-20 Triệu & AI Có Thay Thế Được Không?',
    content: `Chào mọi người! Là một Lead UI/UX đã làm việc 8 năm qua các công ty Grab & Shopee, mình xin chia sẻ thẳng thắn về góc khuất & cơ hội ngành Thiết kế trải nghiệm người dùng:

1. Thiết kế UI/UX khác gì Thiết kế đồ họa (Graphic Design)?
- Graphic tập trung vào thẩm mỹ thị giác (Visual & Brand).
- UI/UX tập trung vào hành vi người dùng, luồng trải nghiệm (User Journey), Wireframing, Figma System & A/B Testing.

2. AI như Figma AI, Midjourney có làm UI/UX thất nghiệp?
- AI hỗ trợ tạo layout cực nhanh, nhưng KHÔNG THỂ thay thế tư duy nghiên cứu người dùng (User Research), thấu cảm khách hàng và đàm phán sản phẩm với lập trình viên (Devs).

3. Portfolio như thế nào sẽ ăn điểm tuyển dụng?
- Làm ít nhất 2 Case Study hoàn chỉnh từ bước Research -> Wireframe -> Prototype -> Usability Testing. Đừng chỉ đăng ảnh thiết kế bóng đòn vô thực!`,
    authorId: 'mentor-2',
    authorName: 'Lê Minh Trí',
    authorBadge: 'Lead UI/UX @ Grab & Shopee',
    categoryId: 'career',
    createdAt: new Date(Date.now() - 3600000 * 12),
    likes: 198,
    commentsCount: 26,
    viewsCount: 1220,
    tags: ['#UIUXDesign', '#LươngFresher', '#Figma', '#CareerPath']
  },
  {
    id: 'seed-4',
    title: 'Lộ Trình Săn Học Bổng Thạc Sĩ/Đại Học AI 100% Tại Châu Âu & Mỹ Cho Sinh Viên Năm 2-4',
    content: `Hôm nay mình xin chia sẻ kinh nghiệm chuẩn bị hồ sơ săn học bổng toàn phần (Erasmus Mundus, Fulbright, Chevening):

1. Điểm GPA (Grade Point Average):
- Đạt tối thiểu 3.2/4.0 (hoặc 8.0/10). Cố gắng duy trì điểm cao ở các môn chuyên ngành.

2. Ngoại Ngữ:
- IELTS 7.0+ (không kỹ năng nào dưới 6.5) hoặc TOEFL iBT 95+.

3. Bài luận mục đích (SOP - Statement of Purpose):
- Hãy trả lời 3 câu hỏi: Bạn là ai? Tại sao lại chọn ngành này? Bạn sẽ cống hiến gì cho cộng đồng sau khi hoàn thành học tập?

4. Hoạt động nghiên cứu / Bài báo khoa học:
- Nếu có 1 bài báo đăng ở Hội nghị quốc tế (IEEE, ACM), tỷ lệ đậu học bổng của bạn lên tới 90%!`,
    authorId: 'mentor-3',
    authorName: 'Phạm Phương Thảo',
    authorBadge: 'Fintech Director @ Momo',
    categoryId: 'scholarships',
    createdAt: new Date(Date.now() - 3600000 * 24),
    likes: 254,
    commentsCount: 42,
    viewsCount: 1690,
    tags: ['#HọcBổngChâuÂu', '#IELTS', '#ThạcSĩAI']
  },
  {
    id: 'seed-5',
    title: 'So Sánh Học CNTT Tại Bách Khoa vs. KHTN vs. FPT: Giáo Trình, Học Phí & Khả Năng Có Việc Làm Tốt?',
    content: `Chào anh chị và các bạn! Em hiện là sinh viên K66 ngành Kỹ thuật Phần mềm Bách Khoa. Xin đưa ra đánh giá khách quan dựa trên trải nghiệm cá nhân & bạn bè ở các trường:

- Bách Khoa (HUST/VNU-HCM): Giáo trình rất nặng về Toán & Lý thuyết nền tảng. Áp lực thi cử lớn nhưng sinh viên ra trường có tư duy thuật toán cực kỳ trâu bò.
- KHTN: Mạnh về nghiên cứu Khoa học máy tính, AI & Học thuật sâu.
- FPT: Giáo trình cập nhật nhanh theo doanh nghiệp, học 100% giáo trình tiếng Anh, môi trường năng động, thực tập OJT sớm từ năm 3.

Mọi người có thắc mắc gì thêm về chọn trường CNTT cứ cmt bên dưới em sẽ giải đáp nhé!`,
    authorId: 'student-1',
    authorName: 'Trần Hoàng Long',
    authorBadge: 'Sinh viên K66 Bách Khoa',
    categoryId: 'majors',
    createdAt: new Date(Date.now() - 3600000 * 36),
    likes: 167,
    commentsCount: 51,
    viewsCount: 1410,
    tags: ['#CNTT', '#BáchKhoa', '#KHTN', '#ĐạihọcFPT']
  }
];

const Community: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'top' | 'discussed'>('newest');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('majors');
  const [newPostTags, setNewPostTags] = useState('');
  
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  
  // Profile view state
  const [viewedProfile, setViewedProfile] = useState<UserProfile | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editBio, setEditBio] = useState('');
  
  const [profilePosts, setProfilePosts] = useState<Post[]>([]);
  const [profileComments, setProfileComments] = useState<Comment[]>([]);
  const [profileTab, setProfileTab] = useState<'posts' | 'comments'>('posts');

  // Media states
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Post detail state
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([
    {
      id: 'c-1',
      postId: 'seed-1',
      authorId: 'u-101',
      authorName: 'Nguyễn Văn Anh',
      authorBadge: 'Sinh viên Năm 2',
      content: 'Bài viết rất chi tiết ạ! Em đang phân vân giữa Vi mạch và AI. Thầy cho em hỏi ngành Vi mạch ở Việt Nam thì nên học trường nào tốt nhất ạ?',
      createdAt: new Date(Date.now() - 3600000),
      likes: 12
    },
    {
      id: 'c-2',
      postId: 'seed-1',
      authorId: 'mentor-1',
      authorName: 'TS. Nguyễn Hoàng Nam',
      authorBadge: 'Author',
      content: 'Chào em! Hiện tại ở VN khối trường Bách Khoa (Hà Nội/HCM), ĐH Quốc Gia và ĐH FPT đều đang mở chuyên ngành Vi mạch rất chuẩn. Em nên tập trung học tốt Toán & Tiếng Anh từ bây giờ nhé!',
      createdAt: new Date(Date.now() - 1800000),
      likes: 18
    }
  ]);
  const [newComment, setNewComment] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoOpacity, setVideoOpacity] = useState(0);

  // Video background fade
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let rafId: number;
    const fadeDuration = 0.5;

    const monitorVideo = () => {
      const { currentTime, duration } = video;
      if (duration) {
        if (currentTime < fadeDuration) {
          setVideoOpacity(currentTime / fadeDuration);
        } else if (currentTime > duration - fadeDuration) {
          setVideoOpacity((duration - currentTime) / fadeDuration);
        } else {
          setVideoOpacity(1);
        }
      }
      rafId = requestAnimationFrame(monitorVideo);
    };

    rafId = requestAnimationFrame(monitorVideo);

    const handleEnded = () => {
      setVideoOpacity(0);
      setTimeout(() => {
        video.currentTime = 0;
        video.play().catch(console.error);
      }, 100);
    };

    video.addEventListener('ended', handleEnded);

    return () => {
      cancelAnimationFrame(rafId);
      video.removeEventListener('ended', handleEnded);
    };
  }, []);

  // Fetch Firestore Realtime Data (Merge with Seed Data)
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });

    const qPosts = query(collection(db, 'forumPosts'), orderBy('createdAt', 'desc'));
    const unsubPosts = onSnapshot(qPosts, (snapshot) => {
      const firebasePosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
      if (firebasePosts.length > 0) {
        // Merge firebase posts with initial seeds without duplicates
        const existingIds = new Set(firebasePosts.map(p => p.id));
        const filteredSeeds = INITIAL_POSTS.filter(s => !existingIds.has(s.id));
        setPosts([...firebasePosts, ...filteredSeeds]);
      }
    }, (error) => { 
      console.log("Firebase snapshot notice (using rich local fallback state):", error.message); 
    });

    return () => {
      unsubPosts();
      unsubAuth();
    };
  }, []);

  // Like Toggle Function
  const handleToggleLike = (postId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const isCurrentlyLiked = likedPosts[postId];
    setLikedPosts(prev => ({ ...prev, [postId]: !isCurrentlyLiked }));
    
    setPosts(prev => prev.map(p => {
      if (p.id === postId) {
        return {
          ...p,
          likes: (p.likes || 0) + (isCurrentlyLiked ? -1 : 1)
        };
      }
      return p;
    }));

    if (selectedPost && selectedPost.id === postId) {
      setSelectedPost(prev => prev ? {
        ...prev,
        likes: (prev.likes || 0) + (isCurrentlyLiked ? -1 : 1)
      } : null);
    }
  };

  // Create Post
  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const parsedTags = newPostTags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)
      .map(t => t.startsWith('#') ? t : `#${t}`);

    const newPostObj: Post = {
      id: 'post-' + Date.now(),
      title: newPostTitle,
      content: newPostContent,
      categoryId: newPostCategory || 'majors',
      authorId: currentUser?.uid || 'guest-' + Date.now(),
      authorName: currentUser?.displayName || 'Bạn (Sinh viên)',
      authorBadge: 'Thành viên mới',
      createdAt: new Date(),
      image: selectedImage || undefined,
      audio: audioBlob || undefined,
      likes: 1,
      commentsCount: 0,
      viewsCount: 1,
      tags: parsedTags.length > 0 ? parsedTags : ['#DiễnĐànHọcTập', '#ĐịnhHướng2026']
    };

    // Push to local state first
    setPosts(prev => [newPostObj, ...prev]);
    setIsCreateModalOpen(false);
    setNewPostTitle('');
    setNewPostContent('');
    setNewPostTags('');
    setSelectedImage(null);
    setAudioBlob(null);

    // Sync to Firebase if auth
    if (auth.currentUser) {
      try {
        await addDoc(collection(db, 'forumPosts'), {
          title: newPostTitle,
          content: newPostContent,
          categoryId: newPostCategory,
          authorId: auth.currentUser.uid,
          authorName: auth.currentUser.displayName || 'Anonymous',
          authorBadge: 'Thành viên',
          createdAt: serverTimestamp(),
          image: selectedImage,
          audio: audioBlob,
          likes: 1,
          commentsCount: 0,
          viewsCount: 1,
          tags: parsedTags
        });
      } catch (err) {
        console.log("Post saved locally.");
      }
    }
  };

  // Add Comment
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !newComment.trim()) return;

    const newCmtObj: Comment = {
      id: 'cmt-' + Date.now(),
      postId: selectedPost.id,
      content: newComment,
      authorId: currentUser?.uid || 'guest-' + Date.now(),
      authorName: currentUser?.displayName || 'Bạn (Thành viên)',
      authorBadge: 'Thành viên thảo luận',
      createdAt: new Date(),
      likes: 0
    };

    setComments(prev => [...prev, newCmtObj]);
    setNewComment('');

    // Update comment count on post
    setPosts(prev => prev.map(p => {
      if (p.id === selectedPost.id) {
        return { ...p, commentsCount: (p.commentsCount || 0) + 1 };
      }
      return p;
    }));

    if (selectedPost) {
      setSelectedPost(prev => prev ? { ...prev, commentsCount: (prev.commentsCount || 0) + 1 } : null);
    }
  };

  // Profile View Loader
  const openProfile = (userId: string, name: string) => {
    setViewedProfile({ 
      id: userId, 
      displayName: name, 
      bio: 'Thành viên hăng hái chia sẻ kinh nghiệm học tập & định hướng nghề nghiệp.',
      createdAt: new Date() 
    });
    setProfilePosts(posts.filter(p => p.authorId === userId));
  };

  // Audio Recording Logic
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlobObj = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => setAudioBlob(reader.result as string);
        reader.readAsDataURL(audioBlobObj);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Microphone access error:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSelectedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  // Filtered & Sorted Posts
  const displayPosts = posts
    .filter(p => {
      if (selectedCategory && p.categoryId !== selectedCategory) return false;
      if (selectedTag && !p.tags?.includes(selectedTag)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.authorName.toLowerCase().includes(q) ||
          p.tags?.some(t => t.toLowerCase().includes(q))
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      if (sortBy === 'top') return (b.likes || 0) - (a.likes || 0);
      if (sortBy === 'discussed') return (b.commentsCount || 0) - (a.commentsCount || 0);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  // Extract all unique tags
  const allTags = Array.from(new Set(posts.flatMap(p => p.tags || []))).slice(0, 10);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-white selection:bg-black selection:text-white font-sans text-gray-900">
      {/* Background Video Layer */}
      <div 
        className="fixed z-0 pointer-events-none overflow-hidden"
        style={{ top: '240px', inset: 'auto 0 0 0', height: 'calc(100vh - 240px)' }}
      >
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
          style={{ opacity: videoOpacity }}
        >
          <source src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_083109_283f3553-e28f-428b-a723-d639c617eb2b.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/80 to-white" />
      </div>

      {/* Top Navbar */}
      <nav className="relative z-10 max-w-7xl mx-auto px-6 py-5 flex justify-between items-center border-b border-black/5">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => { setSelectedPost(null); setSelectedCategory(null); }}>
          <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center font-bold text-sm shadow-md">
            <Users size={20} />
          </div>
          <div>
            <span className="text-xl tracking-tight font-extrabold text-black block leading-none">
              STUDY HORIZONS FORUM<sup>®</sup>
            </span>
            <span className="text-[10px] uppercase font-mono text-gray-500 tracking-widest font-bold">
              Diễn Đàn Học Thuật & Định Hướng Nghề Nghiệp
            </span>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-gray-600">
          <button onClick={() => setSelectedCategory(null)} className="hover:text-black transition-colors">Tất cả bài viết</button>
          <button onClick={() => setSelectedCategory('majors')} className="hover:text-black transition-colors">Định hướng ngành</button>
          <button onClick={() => setSelectedCategory('scholarships')} className="hover:text-black transition-colors">Săn học bổng</button>
          <button onClick={() => setSelectedCategory('mentors')} className="hover:text-black transition-colors">Góc Cố Vấn</button>
        </div>

        <button 
          onClick={() => currentUser ? setIsCreateModalOpen(true) : signInWithGoogle().catch(() => setIsCreateModalOpen(true))}
          className="bg-black text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider hover:scale-105 transition-all flex items-center gap-2 shadow-lg cursor-pointer"
        >
          <Plus size={16} />
          <span>Tạo Thảo Luận Mới</span>
        </button>
      </nav>

      {/* Hero Header Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-8 pb-6 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-100 border border-gray-200 text-xs font-semibold text-gray-800">
          <Sparkles size={14} className="text-amber-500 animate-pulse" />
          <span>Cộng Đồng Hơn 19,200+ Sinh Viên & Chuyên Gia Toàn Quốc</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-black max-w-4xl mx-auto leading-tight">
          Hỏi Đáp Thực Chuyện, Kết Nối <span className="underline decoration-amber-400 decoration-4">Cố Vấn</span> & Kiến Tạo Sự Nghiệp
        </h1>

        <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Nơi chia sẻ góc nhìn chân thực nhất về ngành học Đại học, cẩm nang săn học bổng, phỏng vấn doanh nghiệp & lộ trình bứt phá cùng các Mentor hàng đầu.
        </p>

        {/* Global Search Bar */}
        <div className="max-w-2xl mx-auto relative pt-2">
          <Search className="absolute left-4 top-5 text-gray-400" size={18} />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tra cứu bài viết, từ khóa, khối thi (vd: AI, IELTS, Bách Khoa, Khối A00)..."
            className="w-full bg-white border border-gray-300 shadow-xl rounded-2xl py-3.5 pl-11 pr-24 text-xs sm:text-sm text-black placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-black transition-all"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-4 text-xs text-gray-400 hover:text-black font-semibold bg-gray-100 px-2.5 py-1 rounded-lg"
            >
              Xóa lọc
            </button>
          )}
        </div>
      </section>

      {/* Main Forum Body */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-24 pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT SIDEBAR: Categories & Trending Tags */}
          <aside className="lg:col-span-3 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center justify-between">
                <span>Chuyên Mục Thảo Luận</span>
                <Filter size={14} />
              </h3>

              <div className="space-y-1">
                <button 
                  onClick={() => { setSelectedCategory(null); setSelectedTag(null); }}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${
                    !selectedCategory ? 'bg-black text-white shadow-md' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span>Tất cả bài viết</span>
                  <span className="text-[10px] opacity-70 font-mono font-bold">{posts.length}</span>
                </button>

                {categories.map(cat => {
                  const count = posts.filter(p => p.categoryId === cat.id).length;
                  const isSel = selectedCategory === cat.id;
                  return (
                    <button 
                      key={cat.id}
                      onClick={() => { setSelectedCategory(cat.id); setSelectedTag(null); }}
                      className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${
                        isSel ? 'bg-black text-white shadow-md' : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <span>{cat.title}</span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${isSel ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Trending Tags Widget */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500 flex items-center gap-1.5">
                <Flame size={15} className="text-orange-500" />
                <span>Thẻ Nổi Bật (Tags)</span>
              </h3>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {allTags.map(tag => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                    className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded-lg transition-all cursor-pointer border ${
                      selectedTag === tag 
                        ? 'bg-amber-400 text-black border-amber-300 font-bold shadow-sm' 
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Forum Statistics Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-gray-900 to-black text-white space-y-3 shadow-xl">
              <span className="text-[10px] uppercase font-mono font-bold text-amber-300 tracking-wider block">
                Chỉ Số Diễn Đàn 2026
              </span>
              <div className="grid grid-cols-2 gap-2 text-center pt-1">
                <div className="p-2 rounded-xl bg-white/10 border border-white/10">
                  <span className="text-lg font-bold font-mono text-white block">2,850+</span>
                  <span className="text-[10px] text-gray-300">Bài thảo luận</span>
                </div>
                <div className="p-2 rounded-xl bg-white/10 border border-white/10">
                  <span className="text-lg font-bold font-mono text-emerald-400 block">19,200+</span>
                  <span className="text-[10px] text-gray-300">Thành viên</span>
                </div>
              </div>
            </div>
          </aside>

          {/* MAIN CENTER: Posts List OR Detail View */}
          <main className="lg:col-span-6 space-y-5">
            <AnimatePresence mode="wait">
              {selectedPost ? (
                /* DETAIL VIEW OF SELECTED THREAD */
                <motion.div 
                  key="post-detail"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xl space-y-6"
                >
                  <button 
                    onClick={() => setSelectedPost(null)}
                    className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-black transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={16} />
                    <span>&larr; Quay lại danh sách thảo luận</span>
                  </button>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                      <div 
                        className="flex items-center gap-3 cursor-pointer group"
                        onClick={() => openProfile(selectedPost.authorId, selectedPost.authorName)}
                      >
                        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-black font-extrabold flex items-center justify-center text-sm shadow-md">
                          {selectedPost.authorName[0]}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-black group-hover:text-amber-600 transition-colors">
                              {selectedPost.authorName}
                            </span>
                            <CheckCircle2 size={14} className="text-sky-500 shrink-0" />
                          </div>
                          <span className="text-[11px] font-mono text-gray-500 block">
                            {selectedPost.authorBadge || 'Thành viên diễn đàn'}
                          </span>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono font-bold uppercase px-3 py-1 rounded-full bg-gray-100 text-gray-600 border border-gray-200">
                        {categories.find(c => c.id === selectedPost.categoryId)?.title || 'Chủ đề'}
                      </span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-extrabold text-black leading-tight">
                      {selectedPost.title}
                    </h1>

                    {/* Post Tags */}
                    {selectedPost.tags && selectedPost.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedPost.tags.map((tg, idx) => (
                          <span key={idx} className="text-[10px] font-mono font-bold bg-amber-400/15 text-amber-800 border border-amber-300 px-2 py-0.5 rounded">
                            {tg}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap font-sans py-2 border-y border-gray-100">
                      {selectedPost.content}
                    </div>

                    {selectedPost.image && (
                      <div className="rounded-2xl overflow-hidden border border-gray-200 shadow-md">
                        <img src={selectedPost.image} alt="Post Attachment" className="w-full h-auto max-h-[450px] object-cover" />
                      </div>
                    )}

                    {selectedPost.audio && (
                      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 flex items-center gap-3">
                        <Mic size={20} className="text-amber-500" />
                        <audio controls src={selectedPost.audio} className="flex-1 h-8" />
                      </div>
                    )}

                    {/* Interaction Bar */}
                    <div className="flex items-center justify-between pt-2">
                      <button
                        onClick={(e) => handleToggleLike(selectedPost.id, e)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                          likedPosts[selectedPost.id]
                            ? 'bg-rose-50 text-rose-600 border-rose-200 shadow-sm'
                            : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        <Heart size={16} className={likedPosts[selectedPost.id] ? 'fill-rose-500 text-rose-500' : ''} />
                        <span>Thích ({selectedPost.likes || 0})</span>
                      </button>

                      <div className="flex items-center gap-4 text-xs font-mono text-gray-500">
                        <span className="flex items-center gap-1">
                          <MessageSquare size={14} /> {comments.length} phản hồi
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye size={14} /> {selectedPost.viewsCount || 100} lượt xem
                        </span>
                      </div>
                    </div>

                    {/* COMMENTS SECTION */}
                    <div className="pt-6 border-t border-gray-200 space-y-5">
                      <h3 className="text-base font-bold text-black flex items-center gap-2">
                        <MessageSquare size={18} className="text-amber-500" />
                        Thảo luận trực tiếp ({comments.length})
                      </h3>

                      {/* Comment Form */}
                      <form onSubmit={handleAddComment} className="space-y-3">
                        <textarea 
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          placeholder="Nhập câu hỏi hoặc chia sẻ góc nhìn của bạn..."
                          rows={3}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3.5 text-xs sm:text-sm text-black placeholder-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-black transition-all resize-none"
                        />
                        <div className="flex justify-end">
                          <button 
                            type="submit"
                            className="bg-black text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-gray-800 transition-all cursor-pointer flex items-center gap-2"
                          >
                            <Send size={14} />
                            <span>Gửi bình luận</span>
                          </button>
                        </div>
                      </form>

                      {/* Comment Feed */}
                      <div className="space-y-3 pt-2">
                        {comments.map(c => (
                          <div key={c.id} className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-black text-white font-bold text-xs flex items-center justify-center">
                                  {c.authorName[0]}
                                </div>
                                <div>
                                  <span className="text-xs font-bold text-black block">{c.authorName}</span>
                                  <span className="text-[10px] font-mono text-gray-500">{c.authorBadge}</span>
                                </div>
                              </div>
                              <span className="text-[10px] font-mono text-gray-400">vừa xong</span>
                            </div>
                            <p className="text-xs text-gray-800 leading-relaxed font-sans pl-9">
                              {c.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                /* POSTS LIST VIEW */
                <motion.div 
                  key="posts-list"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  {/* Sorting & Filter Controls Header */}
                  <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">
                        Sắp xếp:
                      </span>
                      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl">
                        {[
                          { id: 'newest', label: 'Mới nhất' },
                          { id: 'top', label: '🔥 Thích nhiều' },
                          { id: 'discussed', label: '💬 Thảo luận' }
                        ].map(st => (
                          <button
                            key={st.id}
                            onClick={() => setSortBy(st.id as typeof sortBy)}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                              sortBy === st.id ? 'bg-white text-black shadow-sm font-bold' : 'text-gray-600 hover:text-black'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <span className="text-xs font-mono text-gray-500 font-bold">
                      Hiển thị {displayPosts.length} bài thảo luận
                    </span>
                  </div>

                  {/* Feed Items */}
                  {displayPosts.length > 0 ? (
                    displayPosts.map(post => (
                      <div 
                        key={post.id}
                        onClick={() => setSelectedPost(post)}
                        className={`bg-white p-5 sm:p-6 rounded-2xl border transition-all hover:shadow-lg cursor-pointer space-y-3 relative group ${
                          post.isPinned ? 'border-amber-300 bg-amber-50/20 shadow-sm' : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {post.isPinned && (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-800 text-[10px] font-bold font-mono border border-amber-300">
                            <Pin size={12} className="rotate-45" />
                            <span>ĐÃ GHIM BỞI BQT</span>
                          </div>
                        )}

                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <div 
                              onClick={(e) => { e.stopPropagation(); openProfile(post.authorId, post.authorName); }}
                              className="w-10 h-10 rounded-full bg-black text-white font-bold text-xs flex items-center justify-center shrink-0 hover:scale-105 transition-transform"
                            >
                              {post.authorName[0]}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-bold text-black group-hover:text-amber-600 transition-colors">
                                  {post.authorName}
                                </span>
                                <CheckCircle2 size={13} className="text-sky-500 shrink-0" />
                              </div>
                              <span className="text-[10px] font-mono text-gray-500 block">
                                {post.authorBadge || 'Thành viên'}
                              </span>
                            </div>
                          </div>

                          <span className="text-[10px] font-mono uppercase font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200 shrink-0">
                            {categories.find(c => c.id === post.categoryId)?.title || 'Chủ đề'}
                          </span>
                        </div>

                        <h3 className="text-base sm:text-lg font-bold text-black group-hover:text-amber-600 transition-colors leading-snug">
                          {post.title}
                        </h3>

                        <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                          {post.content}
                        </p>

                        {/* Tags */}
                        {post.tags && post.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {post.tags.map((t, idx) => (
                              <span key={idx} className="text-[10px] font-mono text-gray-600 bg-gray-100 px-2 py-0.5 rounded font-medium">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Footer stats */}
                        <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
                          <div className="flex items-center gap-4">
                            <button 
                              onClick={(e) => handleToggleLike(post.id, e)}
                              className={`flex items-center gap-1 font-semibold transition-colors ${likedPosts[post.id] ? 'text-rose-600 font-bold' : 'hover:text-black'}`}
                            >
                              <Heart size={14} className={likedPosts[post.id] ? 'fill-rose-500 text-rose-500' : ''} />
                              <span>{post.likes || 0}</span>
                            </button>

                            <span className="flex items-center gap-1 font-medium hover:text-black">
                              <MessageSquare size={14} />
                              <span>{post.commentsCount || 0} bình luận</span>
                            </span>
                          </div>

                          <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            Đọc bài viết &rarr;
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-white p-12 rounded-2xl border border-gray-200 text-center space-y-3">
                      <BookOpen size={36} className="mx-auto text-gray-300" />
                      <p className="text-xs text-gray-500 font-medium">Không tìm thấy bài thảo luận phù hợp.</p>
                      <button 
                        onClick={() => { setSearchQuery(''); setSelectedCategory(null); setSelectedTag(null); }}
                        className="text-xs font-bold text-black underline"
                      >
                        Xóa tất cả bộ lọc
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </main>

          {/* RIGHT SIDEBAR: Leaderboard & Community Guidelines */}
          <aside className="lg:col-span-3 space-y-6">
            {/* Top Contributors Leaderboard */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-2 border-b border-gray-100 pb-2">
                <Award size={16} className="text-amber-500" />
                <span>Bảng Vàng Mentor Tích Cực</span>
              </h3>

              <div className="space-y-3">
                {[
                  { name: 'TS. Nguyễn Hoàng Nam', role: 'Senior AI Specialist', pts: '1,420 điểm', avatar: 'N' },
                  { name: 'Lê Minh Trí', role: 'Lead UI/UX @ Grab', pts: '1,180 điểm', avatar: 'T' },
                  { name: 'Phạm Phương Thảo', role: 'Fintech Director', pts: '950 điểm', avatar: 'P' },
                  { name: 'Trần Hoàng Long', role: 'Sinh viên K66 Bách Khoa', pts: '820 điểm', avatar: 'L' }
                ].map((mb, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] font-mono ${
                        idx === 0 ? 'bg-amber-400 text-black' : idx === 1 ? 'bg-gray-300 text-black' : 'bg-orange-200 text-black'
                      }`}>
                        0{idx + 1}
                      </span>
                      <div>
                        <span className="font-bold text-black block leading-none">{mb.name}</span>
                        <span className="text-[10px] text-gray-500 font-mono">{mb.role}</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {mb.pts}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Forum Guidelines Card */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-800 flex items-center gap-1.5">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span>Quy Tắc Văn Hóa Diễn Đàn</span>
              </h3>

              <ul className="text-xs text-gray-600 space-y-2 list-disc pl-4 font-sans leading-relaxed">
                <li>Tôn trọng các góc nhìn cá nhân và bình luận văn minh.</li>
                <li>Không đăng nội dung quảng cáo rác, thông tin sai sự thật.</li>
                <li>Khuyến khích chia sẻ bài viết có dẫn chứng & trải nghiệm thực tế.</li>
              </ul>
            </div>
          </aside>

        </div>
      </section>

      {/* CREATE NEW THREAD MODAL */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white w-full max-w-xl rounded-3xl p-6 sm:p-8 relative shadow-2xl space-y-5"
            >
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="absolute top-5 right-5 text-gray-400 hover:text-black p-1 cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-amber-600 uppercase tracking-wider block">
                  Đóng Góp Cho Cộng Đồng
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-black">
                  Tạo Bài Thảo Luận Mới
                </h2>
              </div>

              <form onSubmit={handleCreatePost} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Tiêu đề thảo luận
                  </label>
                  <input 
                    type="text"
                    value={newPostTitle}
                    onChange={(e) => setNewPostTitle(e.target.value)}
                    placeholder="VD: [Hỏi Đáp] Nên chọn ngành AI hay Lập trình Web năm 2026?"
                    required
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs sm:text-sm text-black focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Chuyên mục
                    </label>
                    <select
                      value={newPostCategory}
                      onChange={(e) => setNewPostCategory(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-black focus:outline-none focus:ring-2 focus:ring-black"
                    >
                      {categories.map(c => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Thẻ tags (Phân cách bằng dấu phẩy)
                    </label>
                    <input 
                      type="text"
                      value={newPostTags}
                      onChange={(e) => setNewPostTags(e.target.value)}
                      placeholder="VD: #AI, #BáchKhoa, #Lương"
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-black focus:outline-none focus:ring-2 focus:ring-black"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Nội dung chi tiết
                  </label>
                  <textarea 
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    placeholder="Viết chi tiết thắc mắc hoặc góc nhìn của bạn để nhận tư vấn từ Mentor và các bạn sinh viên..."
                    required
                    rows={5}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs sm:text-sm text-black focus:outline-none focus:ring-2 focus:ring-black resize-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex gap-2">
                    <label className="cursor-pointer">
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
                      <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-xs font-semibold text-gray-700">
                        <ImageIcon size={14} /> Tải ảnh
                      </div>
                    </label>

                    <button 
                      type="button"
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <Mic size={14} />
                      <span>{isRecording ? 'Đang ghi âm...' : 'Ghi âm'}</span>
                    </button>
                  </div>

                  <button 
                    type="submit"
                    className="bg-black text-white px-6 py-2.5 rounded-full text-xs font-bold hover:bg-gray-800 transition-all cursor-pointer shadow-lg"
                  >
                    Đăng Thảo Luận Mới
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PROFILE VIEW MODAL */}
      <AnimatePresence>
        {viewedProfile && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div className="bg-white w-full max-w-xl rounded-3xl p-6 sm:p-8 relative shadow-2xl space-y-4">
              <button 
                onClick={() => setViewedProfile(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-black cursor-pointer"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-black text-white font-extrabold flex items-center justify-center text-xl shadow-lg">
                  {viewedProfile.displayName[0]}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-black">{viewedProfile.displayName}</h3>
                  <p className="text-xs text-gray-500 font-mono">Thành viên tích cực Diễn đàn</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700 leading-relaxed">
                {viewedProfile.bio}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setViewedProfile(null)}
                  className="bg-black text-white px-5 py-2 rounded-full text-xs font-bold cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Community;
