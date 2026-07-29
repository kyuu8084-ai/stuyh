const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const regex = /socketRef\.current\.on\("receive-message"[\s\S]*?setInputText\(""\);\n  \};/m;

const replacement = `socketRef.current.on("receive-message", (payload: { message: string, senderId: string, senderName: string }) => {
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
    };
  }, [roomId, auth.currentUser]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    const senderName = auth.currentUser?.displayName || "Student";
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
`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/StudyRoom.tsx', code);
console.log('Fixed receive-message and sendMessage');
