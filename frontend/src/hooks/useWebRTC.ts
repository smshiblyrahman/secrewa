import { useCallback, useRef, useState } from 'react';

const WS_URL = import.meta.env.VITE_WS_URL || '';

export function useWebRTC(token: string) {
  const [incomingCall, setIncomingCall] = useState<{ callId: string; callerId: string; type: 'audio' | 'video' } | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const socketRef = useRef<ReturnType<typeof import('socket.io-client')> | null>(null);

  const getSocket = useCallback(() => {
    if (socketRef.current) return socketRef.current;
    const { io } = require('socket.io-client');
    const url = WS_URL || window.location.origin;
    socketRef.current = io(url + '/calls', { auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current.on('incoming_call', (data: { callId: string; callerId: string; type: 'audio' | 'video' }) => {
      setIncomingCall(data);
    });
    return socketRef.current;
  }, [token]);

  const startCall = useCallback(
    async (calleeId: string, type: 'audio' | 'video') => {
      const socket = getSocket();
      socket.emit('call', { calleeId, type });
    },
    [getSocket],
  );

  const acceptCall = useCallback(
    async (callId: string) => {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      setLocalStream(stream);
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });
      stream.getTracks().forEach((t) => pc.addTrack(t, stream));
      pc.ontrack = (e) => setRemoteStream(e.streams[0]);
      pc.onicecandidate = (e) => {
        if (e.candidate) getSocket().emit('ice-candidate', { callId, targetId: incomingCall?.callerId, candidate: e.candidate });
      };
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      getSocket().emit('answer', { callId, sdp: pc.localDescription });
      pcRef.current = pc;
      setIncomingCall(null);
    },
    [getSocket, incomingCall?.callerId],
  );

  const rejectCall = useCallback(() => {
    setIncomingCall(null);
  }, []);

  const hangup = useCallback(() => {
    localStream?.getTracks().forEach((t) => t.stop());
    setLocalStream(null);
    setRemoteStream(null);
    pcRef.current?.close();
    pcRef.current = null;
  }, [localStream]);

  const toggleMute = useCallback(() => {
    localStream?.getAudioTracks().forEach((t) => (t.enabled = isMuted));
    setIsMuted((m) => !m);
  }, [localStream, isMuted]);

  const toggleVideo = useCallback(() => {
    localStream?.getVideoTracks().forEach((t) => (t.enabled = isVideoOff));
    setIsVideoOff((v) => !v);
  }, [localStream, isVideoOff]);

  return {
    incomingCall,
    localStream,
    remoteStream,
    isMuted,
    isVideoOff,
    startCall,
    acceptCall,
    rejectCall,
    hangup,
    toggleMute,
    toggleVideo,
  };
}
