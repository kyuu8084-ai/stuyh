import Peer, { MediaConnection, DataConnection } from 'peerjs';

export interface PeerUser {
  peerId: string;
  userName: string;
  stream?: MediaStream;
  connection?: DataConnection;
}

export class PeerConnectionManager {
  private peer: Peer;
  private calls: Map<string, MediaConnection> = new Map();
  private dataConnections: Map<string, DataConnection> = new Map();
  private onStreamCallback?: (peerId: string, stream: MediaStream, userName: string) => void;
  private onUserLeftCallback?: (peerId: string) => void;
  private localStream?: MediaStream;
  private userName: string;

  constructor(roomId: string, userName: string, localStream?: MediaStream) {
    this.userName = userName;
    this.localStream = localStream;
    
    this.peer = new Peer(undefined as any, {
      host: window.location.hostname,
      port: window.location.port ? parseInt(window.location.port) : (window.location.protocol === 'https:' ? 443 : 80),
      path: '/peerjs',
      secure: window.location.protocol === 'https:',
      debug: 3,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun2.l.google.com:19302' },
          { urls: 'stun:stun3.l.google.com:19302' },
          { urls: 'stun:stun4.l.google.com:19302' },
          { urls: 'stun:global.stun.twilio.com:3478' },
          // TURN servers: needed when two people are on different
          // networks/NATs and can't connect directly (this is what was
          // causing "only see myself"). Free test credentials from
          // Open Relay Project — fine to test with, but rate-limited/shared,
          // so swap in your own TURN credentials before real users rely on it.
          {
            urls: 'turn:relay.metered.ca:80',
            username: 'openrelayproject',
            credential: 'openrelayproject',
          },
          {
            urls: 'turn:relay.metered.ca:443',
            username: 'openrelayproject',
            credential: 'openrelayproject',
          },
          {
            urls: 'turn:relay.metered.ca:443?transport=tcp',
            username: 'openrelayproject',
            credential: 'openrelayproject',
          },
        ],
        sdpSemantics: 'unified-plan'
      }
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    this.peer.on('open', (id) => {
      console.log('My Peer ID:', id);
    });

    this.peer.on('error', (err: any) => {
      console.warn('PeerJS connection warning:', err);
      if (err?.type === 'peer-unavailable') {
        const msg = err.message || '';
        const match = msg.match(/Could not connect to peer ([\w-]+)/);
        const unavailablePeerId = match ? match[1] : null;
        if (unavailablePeerId) {
          this.calls.get(unavailablePeerId)?.close();
          this.calls.delete(unavailablePeerId);
          this.dataConnections.get(unavailablePeerId)?.close();
          this.dataConnections.delete(unavailablePeerId);
        }
      }
    });

    // Handle incoming calls
    this.peer.on('call', (call) => {
      console.log('Incoming call from:', call.peer);
      call.answer(this.localStream);
      
      call.on('stream', (remoteStream) => {
        const userName = call.metadata?.userName || 'Student';
        this.onStreamCallback?.(call.peer, remoteStream, userName);
      });

      call.on('close', () => {
        this.onUserLeftCallback?.(call.peer);
      });

      this.calls.set(call.peer, call);
    });

    // Handle incoming data connections
    this.peer.on('connection', (conn) => {
      console.log('Incoming data connection from:', conn.peer);
      this.setupDataConnection(conn);
    });
  }

  private setupDataConnection(conn: DataConnection) {
    conn.on('open', () => {
      console.log('Data connection opened with:', conn.peer);
    });

    conn.on('data', (data) => {
      console.log('Received data from', conn.peer, ':', data);
      // Handle custom data channel logic here
    });

    conn.on('close', () => {
      this.dataConnections.delete(conn.peer);
    });

    this.dataConnections.set(conn.peer, conn);
  }

  public callUser(peerId: string, userName: string) {
    console.log('Calling user:', userName, '(', peerId, ')');

    let callStream = this.localStream;
    if (!callStream) {
      try {
        const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const dest = ctx.createMediaStreamDestination();
        callStream = dest.stream;
      } catch (e) {
        console.warn("Could not create dummy stream", e);
      }
    }

    if (!callStream) {
      console.warn("No stream available to initiate call");
      // Fallback to data connection only if we still couldn't get a stream
      const conn = this.peer.connect(peerId, {
        metadata: { userName: this.userName }
      });
      this.setupDataConnection(conn);
      return;
    }

    const call = this.peer.call(peerId, callStream, {
      metadata: { userName: this.userName }
    });

    call.on('stream', (remoteStream) => {
      this.onStreamCallback?.(peerId, remoteStream, userName);
    });

    call.on('close', () => {
      this.onUserLeftCallback?.(peerId);
    });

    call.on('error', (err) => {
      console.warn(`Call error with peer ${peerId}:`, err);
      this.calls.delete(peerId);
    });

    this.calls.set(peerId, call);

    // Also establish a data connection
    const conn = this.peer.connect(peerId, {
      metadata: { userName: this.userName }
    });
    conn.on('error', (err) => {
      console.warn(`Data connection error with peer ${peerId}:`, err);
      this.dataConnections.delete(peerId);
    });
    this.setupDataConnection(conn);
  }

  public onStream(callback: (peerId: string, stream: MediaStream, userName: string) => void) {
    this.onStreamCallback = callback;
  }

  /**
   * Replaces the outgoing video track on every active call (e.g. switching
   * between camera and screen share) without tearing down the connection.
   * If a call has no video sender yet (e.g. camera permission was never
   * granted), adds the track instead, which triggers WebRTC renegotiation.
   * Also updates localStream so future calls (peers who join later) get
   * the current track too.
   */
  public replaceVideoTrack(newTrack: MediaStreamTrack) {
    this.calls.forEach((call) => {
      const pc = call.peerConnection;
      if (!pc) {
        console.warn('No peerConnection yet for', call.peer, '- track not sent');
        return;
      }

      const sender = pc.getSenders().find((s) => s.track && s.track.kind === 'video');

      if (sender) {
        console.log('Replacing existing video track for', call.peer);
        sender.replaceTrack(newTrack).catch((err) => {
          console.warn('Failed to replace track for peer', call.peer, err);
        });
      } else {
        console.log('No existing video sender for', call.peer, '- adding track instead');
        try {
          pc.addTrack(newTrack, this.localStream ?? new MediaStream([newTrack]));
        } catch (err) {
          console.warn('Failed to add track for peer', call.peer, err);
        }
      }
    });

    if (this.localStream) {
      const oldVideoTrack = this.localStream.getVideoTracks()[0];
      if (oldVideoTrack) {
        this.localStream.removeTrack(oldVideoTrack);
      }
      this.localStream.addTrack(newTrack);
    }
  }

  public onUserLeft(callback: (peerId: string) => void) {
    this.onUserLeftCallback = callback;
  }

  public getPeerId() {
    return this.peer.id;
  }

  public onOpen(callback: (id: string) => void) {
    this.peer.on('open', callback);
  }

  public destroy() {
    this.peer.destroy();
    this.calls.forEach(call => call.close());
    this.dataConnections.forEach(conn => conn.close());
  }
}
