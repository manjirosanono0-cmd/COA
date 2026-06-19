import { useEffect, useRef, useState, useCallback } from 'react';

const STUN = process.env.VITE_STUN_SERVER || 'stun:stun.l.google.com:19302';

export function useWebRTC({ socket, roomId, isActive }) {
  const [isMicOn, setIsMicOn] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [peers, setPeers] = useState(0);
  const localStreamRef = useRef(null);
  const peersRef = useRef({});
  const audioRef = useRef(null);

  const createPeerConnection = useCallback((peerId) => {
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: STUN }],
    });

    pc.onicecandidate = (e) => {
      if (e.candidate) {
        socket?.emit('signal:ice-candidate', { to: peerId, candidate: e.candidate });
      }
    };

    pc.ontrack = (e) => {
      if (!audioRef.current) {
        audioRef.current = new Audio();
        audioRef.current.autoplay = true;
        audioRef.current.srcObject = e.streams[0];
      }
    };

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => pc.addTrack(t, localStreamRef.current));
    }

    peersRef.current[peerId] = pc;
    return pc;
  }, [socket]);

  const startMic = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = stream;
      setIsMicOn(true);

      Object.values(peersRef.current).forEach((pc) => {
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
      });

      socket?.emit('voice:join', { roomId });
    } catch {
      console.warn('[webrtc] Mikrofon-Zugriff verweigert');
    }
  }, [socket, roomId]);

  const stopMic = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setIsMicOn(false);
    socket?.emit('voice:leave', { roomId });

    Object.keys(peersRef.current).forEach((id) => {
      peersRef.current[id].close();
    });
    peersRef.current = {};
    setPeers(0);
  }, [socket, roomId]);

  useEffect(() => {
    if (!socket || !isActive || !roomId) return;

    const handleOffer = async ({ from, offer }) => {
      const pc = createPeerConnection(from);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('signal:answer', { to: from, answer });
    };

    const handleAnswer = async ({ from, answer }) => {
      const pc = peersRef.current[from];
      if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
    };

    const handleIce = async ({ from, candidate }) => {
      const pc = peersRef.current[from];
      if (pc) await pc.addIceCandidate(new RTCIceCandidate(candidate));
    };

    const handlePeerJoined = async ({ peerId }) => {
      const pc = createPeerConnection(peerId);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      socket.emit('signal:offer', { to: peerId, offer });
      setPeers((p) => p + 1);
    };

    const handlePeerLeft = ({ peerId }) => {
      peersRef.current[peerId]?.close();
      delete peersRef.current[peerId];
      setPeers((p) => Math.max(0, p - 1));
    };

    socket.on('signal:offer', handleOffer);
    socket.on('signal:answer', handleAnswer);
    socket.on('signal:ice-candidate', handleIce);
    socket.on('voice:peer-joined', handlePeerJoined);
    socket.on('voice:peer-left', handlePeerLeft);

    return () => {
      socket.off('signal:offer', handleOffer);
      socket.off('signal:answer', handleAnswer);
      socket.off('signal:ice-candidate', handleIce);
      socket.off('voice:peer-joined', handlePeerJoined);
      socket.off('voice:peer-left', handlePeerLeft);
      stopMic();
    };
  }, [socket, isActive, roomId, createPeerConnection, stopMic]);

  return { isMicOn, isSpeaking, peers, startMic, stopMic, toggleMic: isMicOn ? stopMic : startMic };
}
