import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  TextField,
  Button,
  List,
  ListItem,
  Paper,
  Avatar,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SendIcon from '@mui/icons-material/Send';
import { useAppDispatch, useAppSelector } from '../store/store';
import { setActiveChat } from '../features/chat/chatSlice';
import { setMessages, appendMessage, replaceTempMessage, setTyping, removeTyping } from '../features/message/messageSlice';
import { apiGet, apiPost } from '../services/api';
import { getSocket } from '../services/socket';
import { format } from 'date-fns';

function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export default function ChatPage() {
  const { chatId } = useParams<{ chatId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.accessToken);
  const userId = useAppSelector((s) => s.auth.user?.id);
  const messages = useAppSelector((s) => s.message.byChatId[chatId || ''] || []);
  const typing = useAppSelector((s) => s.message.typing[chatId || ''] || []);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (chatId) dispatch(setActiveChat(chatId));
    return () => { dispatch(setActiveChat(null)); };
  }, [chatId, dispatch]);

  useEffect(() => {
    if (!chatId || !token) return;
    (async () => {
      try {
        const { messages: msgs } = await apiGet<{ messages: unknown[] }>(`/messages/chats/${chatId}/messages?limit=50`);
        dispatch(setMessages({ chatId, messages: (msgs as { messageId: string; chatId: string; senderId: string; messageType: string; encryptedContent: string; status: string; sentAt: string }[]).map((m) => ({ ...m, senderName: (m as { senderName?: string }).senderName })) }));
      } catch {
        dispatch(setMessages({ chatId, messages: [] }));
      }
    })();
  }, [chatId, token, dispatch]);

  useEffect(() => {
    listRef.current?.scrollTo(0, listRef.current.scrollHeight);
  }, [messages]);

  useEffect(() => {
    if (!token || !chatId) return;
    const socket = getSocket(token);
    socket.emit('join_chat', { chatId });
    socket.on('new_message', (payload: { message: unknown; chat: { id: string } }) => {
      const m = payload.message as { chatId: string; messageId: string; senderId: string; encryptedContent: string; sentAt: string; messageType?: string; status?: string; senderName?: string };
      if (m.chatId === chatId) dispatch(appendMessage({ chatId, message: { ...m, messageType: m.messageType || 'text', status: m.status || 'delivered' } }));
    });
    socket.on('message_sent', (data: { tempId: string; messageId: string }) => {
      dispatch(replaceTempMessage({ chatId: chatId!, tempId: data.tempId, messageId: data.messageId }));
    });
    socket.on('user_typing', (data: { chatId: string; userId: string; userName?: string }) => {
      if (data.chatId === chatId) dispatch(setTyping({ chatId, userId: data.userId, userName: data.userName }));
    });
    socket.on('user_stopped_typing', (data: { chatId: string; userId: string }) => {
      if (data.chatId === chatId) dispatch(removeTyping({ chatId, userId: data.userId }));
    });
    return () => {
      socket.off('new_message');
      socket.off('message_sent');
      socket.off('user_typing');
      socket.off('user_stopped_typing');
    };
  }, [token, chatId, userId, dispatch]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || !chatId || !token || sending) return;
    setInput('');
    setSending(true);
    const tempId = uuidv4();
    const socket = getSocket(token);
    socket.emit('send_message', {
      chatId,
      encryptedContent: text,
      messageType: 'text',
      tempId,
    });
    dispatch(appendMessage({
      chatId,
      message: {
        messageId: tempId,
        chatId,
        senderId: userId!,
        messageType: 'text',
        encryptedContent: text,
        status: 'sending',
        sentAt: new Date().toISOString(),
        tempId,
      },
    }));
    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (!chatId) return null;

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => navigate('/')} sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Avatar sx={{ mr: 2 }}>?</Avatar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Chat
          </Typography>
        </Toolbar>
      </AppBar>

      <List ref={listRef} sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {messages.map((m) => (
          <ListItem key={m.messageId || m.tempId} sx={{ justifyContent: m.senderId === userId ? 'flex-end' : 'flex-start' }}>
            <Paper
              elevation={1}
              sx={{
                p: 1.5,
                maxWidth: '75%',
                bgcolor: m.senderId === userId ? 'primary.light' : 'grey.200',
                color: m.senderId === userId ? 'primary.contrastText' : 'text.primary',
              }}
            >
              <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                {m.encryptedContent}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {format(new Date(m.sentAt), 'HH:mm')}
              </Typography>
            </Paper>
          </ListItem>
        ))}
        {typing.length > 0 && (
          <ListItem sx={{ justifyContent: 'flex-start' }}>
            <Typography variant="caption" color="text.secondary">
              {typing.join(', ')} typing...
            </Typography>
          </ListItem>
        )}
      </List>

      <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Type a message (E2E encrypted)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={sending}
          multiline
          maxRows={4}
          sx={{ mb: 1 }}
        />
        <Button variant="contained" endIcon={<SendIcon />} onClick={sendMessage} disabled={!input.trim() || sending}>
          Send
        </Button>
      </Box>
    </Box>
  );
}
