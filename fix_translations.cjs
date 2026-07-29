const fs = require('fs');

let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const translationsCode = `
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
`;

code = code.replace(/const AMBIENT_SOUNDS = \[/, translationsCode + '\nconst AMBIENT_SOUNDS = [');

fs.writeFileSync('src/components/StudyRoom.tsx', code);
