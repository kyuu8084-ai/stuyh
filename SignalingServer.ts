import { Server, Socket } from "socket.io";
import { ExpressPeerServer } from "peer";
import { Server as HttpServer } from "http";

export interface UserData {
  socketId: string;
  peerId: string;
  userName: string;
}

export interface Goal {
  id: string;
  text: string;
  completed: boolean;
}

export function setupSignalingServer(httpServer: HttpServer, app: any) {
  // 1. Setup PeerJS Server
  const peerServer = ExpressPeerServer(httpServer, {
    path: "/",
    proxied: true
  });
  app.use("/peerjs", peerServer);

  // 2. Setup Socket.io for Discovery and Room State
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const rooms: Record<string, UserData[]> = {};
  const roomGoals: Record<string, Goal[]> = {};
  const roomNotes: Record<string, string> = {};
  const roomLines: Record<string, any[]> = {};
  const roomHosts: Record<string, string> = {}; // roomId -> peerId
  const roomLocked: Record<string, boolean> = {}; // roomId -> boolean

  io.on("connection", (socket: Socket) => {
    const transport = socket.conn.transport.name; // 'polling' or 'websocket'
    console.log(`User connected to signaling server. ID: ${socket.id}, Transport: ${transport}`);

    socket.conn.on("upgrade", () => {
      const upgradedTransport = socket.conn.transport.name;
      console.log(`User ${socket.id} upgraded transport to: ${upgradedTransport}`);
    });

    socket.on("join-room", (payload: { roomId: string, peerId: string, userName: string }) => {
      const { roomId, peerId, userName } = payload;
      
      // Check if room is locked
      if (roomLocked[roomId] && (!rooms[roomId] || !rooms[roomId].find(u => u.peerId === peerId))) {
        socket.emit("join-failed", { reason: "locked" });
        return;
      }

      const userData: UserData = { socketId: socket.id, peerId, userName };
      
      if (!rooms[roomId]) {
        rooms[roomId] = [];
        roomHosts[roomId] = peerId; // First user is the host
        roomLocked[roomId] = false;
      }
      
      // Prevent duplicates
      const existingUserIndex = rooms[roomId].findIndex(u => u.peerId === peerId);
      if (existingUserIndex >= 0) {
        rooms[roomId][existingUserIndex] = userData;
      } else {
        rooms[roomId].push(userData);
      }
      
      socket.join(roomId);
      console.log(`[ROOM JOIN] User: ${userName}, PeerID: ${peerId}, RoomID: ${roomId}, SocketID: ${socket.id}`);

      // Discovery: Inform the joiner of existing users
      const otherUsers = rooms[roomId].filter(u => u.socketId !== socket.id);
      console.log(`[ROOM STATE] Room ${roomId} has ${rooms[roomId].length} users. Informing joiner of ${otherUsers.length} others.`);
      socket.emit("all-users", otherUsers);
      
      // Room State Synchronization
      socket.emit("update-goals", roomGoals[roomId] || []);
      socket.emit("update-notes", roomNotes[roomId] || "");
      socket.emit("room-info", { 
        hostId: roomHosts[roomId], 
        isLocked: roomLocked[roomId] || false 
      });
      
      // Discovery: Inform existing users of the newcomer
      socket.to(roomId).emit("user-joined", { peerId, userName });
    });

    socket.on("request-all-users", (roomId: string) => {
      if (rooms[roomId]) {
        const otherUsers = rooms[roomId].filter(u => u.socketId !== socket.id);
        socket.emit("all-users", otherUsers);
      }
    });

    socket.on("update-user-name", (payload: { roomId: string, userName: string }) => {
      const { roomId, userName } = payload;
      if (rooms[roomId]) {
        const user = rooms[roomId].find(u => u.socketId === socket.id);
        if (user) {
          user.userName = userName;
          io.to(roomId).emit("user-updated-name", { peerId: user.peerId, userName });
        }
      }
    });

    socket.on("lock-room", (payload: { roomId: string, locked: boolean }) => {
      const { roomId, locked } = payload;
      // Only host should be able to lock, but we can trust the client for now or check peerId
      // In a real app we'd verify the socket.id belongs to the host
      const user = rooms[roomId]?.find(u => u.socketId === socket.id);
      if (user && roomHosts[roomId] === user.peerId) {
        roomLocked[roomId] = locked;
        io.to(roomId).emit("room-locked-update", { isLocked: locked });
      }
    });

    // Handle data channel relay (for those who don't want P2P data channels or as fallback)
    socket.on("add-goal", (payload: { roomId: string, goal: Goal }) => {
      if (!roomGoals[payload.roomId]) roomGoals[payload.roomId] = [];
      roomGoals[payload.roomId].push(payload.goal);
      io.to(payload.roomId).emit("update-goals", roomGoals[payload.roomId]);
    });

    socket.on("toggle-goal", (payload: { roomId: string, goalId: string }) => {
      if (roomGoals[payload.roomId]) {
        roomGoals[payload.roomId] = roomGoals[payload.roomId].map(g => 
          g.id === payload.goalId ? { ...g, completed: !g.completed } : g
        );
        io.to(payload.roomId).emit("update-goals", roomGoals[payload.roomId]);
      }
    });

    socket.on("delete-goal", (payload: { roomId: string, goalId: string }) => {
      if (roomGoals[payload.roomId]) {
        roomGoals[payload.roomId] = roomGoals[payload.roomId].filter(g => g.id !== payload.goalId);
        io.to(payload.roomId).emit("update-goals", roomGoals[payload.roomId]);
      }
    });

    socket.on("cursor-move", (payload: { roomId: string, x: number, y: number, userName: string }) => {
      socket.to(payload.roomId).emit("cursor-update", {
        socketId: socket.id,
        x: payload.x,
        y: payload.y,
        userName: payload.userName
      });
    });

    socket.on("draw-data", (payload: { roomId: string, data: { line: any } }) => {
      if (!roomLines[payload.roomId]) roomLines[payload.roomId] = [];
      
      const lineIndex = roomLines[payload.roomId].findIndex(l => l.id === payload.data.line.id);
      if (lineIndex >= 0) {
        roomLines[payload.roomId][lineIndex] = payload.data.line;
      } else {
        roomLines[payload.roomId].push(payload.data.line);
      }
      
      socket.to(payload.roomId).emit("draw-data", payload.data);
    });

    socket.on("request-whiteboard", (roomId: string) => {
      if (roomLines[roomId]) {
        roomLines[roomId].forEach(line => {
          socket.emit("draw-data", { line });
        });
      }
    });

    socket.on("clear-canvas", (roomId: string) => {
      roomLines[roomId] = [];
      socket.to(roomId).emit("clear-canvas");
    });

    socket.on("send-message", (payload: { roomId: string, message: string, senderName: string }) => {
      socket.to(payload.roomId).emit("receive-message", {
        message: payload.message,
        senderId: socket.id,
        senderName: payload.senderName
      });
    });

    socket.on("send-reaction", (payload: { roomId: string, reaction: string, targetPeerId: string }) => {
      socket.to(payload.roomId).emit("receive-reaction", {
        reaction: payload.reaction,
        targetPeerId: payload.targetPeerId,
        senderId: socket.id
      });
    });

    socket.on("update-goals", (payload: { roomId: string, goals: Goal[] }) => {
      roomGoals[payload.roomId] = payload.goals;
      socket.to(payload.roomId).emit("update-goals", payload.goals);
    });

    socket.on("update-notes", (payload: { roomId: string, notes: string }) => {
      roomNotes[payload.roomId] = payload.notes;
      socket.to(payload.roomId).emit("update-notes", payload.notes);
    });

    socket.on("disconnecting", () => {
      for (const roomId of socket.rooms) {
        if (rooms[roomId]) {
          const user = rooms[roomId].find(u => u.socketId === socket.id);
          rooms[roomId] = rooms[roomId].filter(u => u.socketId !== socket.id);
          
          if (user && roomHosts[roomId] === user.peerId) {
            // Host is leaving, assign next person if any
            if (rooms[roomId].length > 0) {
              roomHosts[roomId] = rooms[roomId][0].peerId;
              io.to(roomId).emit("room-info", { 
                hostId: roomHosts[roomId], 
                isLocked: roomLocked[roomId] || false 
              });
            } else {
              delete roomHosts[roomId];
              delete roomLocked[roomId];
              delete rooms[roomId];
              delete roomGoals[roomId];
              delete roomNotes[roomId];
              delete roomLines[roomId];
            }
          }

          socket.to(roomId).emit("user-left", { 
            socketId: socket.id, 
            peerId: user?.peerId 
          });
        }
      }
    });

    socket.on("disconnect", () => {
      console.log("User disconnected from signaling server:", socket.id);
    });
  });

  return { io, peerServer };
}
