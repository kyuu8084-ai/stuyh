const fs = require('fs');
let code = fs.readFileSync('SignalingServer.ts', 'utf8');

if (!code.includes('const roomLines: Record<string, any[]> = {};')) {
  code = code.replace(/const roomNotes: Record<string, string> = \{\};/, 'const roomNotes: Record<string, string> = {};\n  const roomLines: Record<string, any[]> = {};');
  
  const drawEventCode = `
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
  `;
  
  code = code.replace(/socket\.on\("draw-data", \(payload: \{ roomId: string, data: any \}\) => \{[\s\S]*?socket\.on\("clear-canvas", \(roomId: string\) => \{[\s\S]*?\}\);/, drawEventCode.trim());
  fs.writeFileSync('SignalingServer.ts', code);
  console.log('Server updated');
}
