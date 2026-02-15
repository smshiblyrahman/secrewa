import { useRef, useEffect } from 'react';
import { Box, Button, Paper, Typography } from '@mui/material';
import CallEndIcon from '@mui/icons-material/CallEnd';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff';

interface ActiveCallProps {
  remoteStream: MediaStream | null;
  localStream: MediaStream | null;
  isMuted: boolean;
  isVideoOff: boolean;
  onToggleMute: () => void;
  onToggleVideo: () => void;
  onHangup: () => void;
}

export default function ActiveCall({
  remoteStream,
  localStream,
  isMuted,
  isVideoOff,
  onToggleMute,
  onToggleVideo,
  onHangup,
}: ActiveCallProps) {
  const remoteRef = useRef<HTMLVideoElement>(null);
  const localRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (remoteRef.current && remoteStream) remoteRef.current.srcObject = remoteStream;
  }, [remoteStream]);
  useEffect(() => {
    if (localRef.current && localStream) localRef.current.srcObject = localStream;
  }, [localStream]);

  return (
    <Paper sx={{ p: 2, maxWidth: 600, mx: 'auto', mt: 2 }}>
      <Typography variant="subtitle1" gutterBottom>
        Call in progress
      </Typography>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <Box sx={{ flex: 1, position: 'relative', bgcolor: 'grey.900', borderRadius: 1, overflow: 'hidden' }}>
          <video ref={remoteRef} autoPlay playsInline style={{ width: '100%', maxHeight: 300 }} />
        </Box>
        <Box sx={{ width: 120, bgcolor: 'grey.800', borderRadius: 1, overflow: 'hidden' }}>
          <video ref={localRef} autoPlay playsInline muted style={{ width: '100%' }} />
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center' }}>
        <Button variant="outlined" onClick={onToggleMute} startIcon={isMuted ? <MicOffIcon /> : <MicIcon />}>
          {isMuted ? 'Unmute' : 'Mute'}
        </Button>
        <Button variant="outlined" onClick={onToggleVideo} startIcon={isVideoOff ? <VideocamOffIcon /> : <VideocamIcon />}>
          {isVideoOff ? 'Video on' : 'Video off'}
        </Button>
        <Button variant="contained" color="error" startIcon={<CallEndIcon />} onClick={onHangup}>
          Hang up
        </Button>
      </Box>
    </Paper>
  );
}
