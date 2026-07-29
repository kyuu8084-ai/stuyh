const fs = require('fs');
let code = fs.readFileSync('src/components/StudyRoom.tsx', 'utf8');

const missingHelpers = `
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
        try { localStorage.setItem(\`profilePic_\${auth.currentUser?.uid || "anon"}\`, base64String); } catch (e) { console.warn("Quota exceeded for profile pic", e); }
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
        
        // Re-call everyone with the camera stream
        if (peerManagerRef.current) {
           // A real app would use replaceTrack on existing calls, but for simplicity here
           // we could just restart the peer manager or iterate calls
           // peerManagerRef.current.replaceTrack(streamRef.current.getVideoTracks()[0]);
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
      
      // Update peers
      // A real app would use replaceTrack on existing calls
      
    } catch (e) {
      console.warn("Screen share cancelled", e);
    }
  };

  const sendMessage = (e: React.FormEvent) => {
`;

code = code.replace(/const sendMessage = \(e: React\.FormEvent\) => \{/, missingHelpers);

fs.writeFileSync('src/components/StudyRoom.tsx', code);
console.log('Fixed helper functions');
