import { Box, Button, Paper, Typography } from '@mui/material';
import CallIcon from '@mui/icons-material/Call';
import CallEndIcon from '@mui/icons-material/CallEnd';

interface IncomingCallProps {
  callerName: string;
  callId: string;
  type: 'audio' | 'video';
  onAccept: () => void;
  onReject: () => void;
}

export default function IncomingCall({ callerName, type, onAccept, onReject }: IncomingCallProps) {
  return (
    <Paper sx={{ p: 3, textAlign: 'center', maxWidth: 320, mx: 'auto', mt: 4 }}>
      <Typography variant="h6">Incoming {type} call</Typography>
      <Typography color="text.secondary">{callerName}</Typography>
      <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'center' }}>
        <Button variant="contained" color="success" startIcon={<CallIcon />} onClick={onAccept}>
          Accept
        </Button>
        <Button variant="contained" color="error" startIcon={<CallEndIcon />} onClick={onReject}>
          Reject
        </Button>
      </Box>
    </Paper>
  );
}
