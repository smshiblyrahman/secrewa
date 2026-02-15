import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  List,
  ListItemButton,
  ListItemText,
  AppBar,
  Toolbar,
  Typography,
  Button,
  TextField,
  InputAdornment,
  Avatar,
  CircularProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAppDispatch, useAppSelector } from '../store/store';
import { logout } from '../features/auth/authSlice';
import { setChats, setLoading, addOrUpdateChat } from '../features/chat/chatSlice';
import { appendMessage } from '../features/message/messageSlice';
import { apiGet, apiPost } from '../services/api';
import { getSocket } from '../services/socket';
import { disconnectSocket } from '../services/socket';
import { format } from 'date-fns';

interface ChatRes {
  id: string;
  chatType: string;
  name?: string;
  lastMessageAt?: string;
}

export default function HomePage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const token = useAppSelector((s) => s.auth.accessToken);
  const user = useAppSelector((s) => s.auth.user);
  const chatList = useAppSelector((s) => s.chat.list);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<{ id: string; displayName: string; username?: string }[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      dispatch(setLoading(true));
      try {
        const chats = await apiGet<ChatRes[]>('/messages/chats');
        dispatch(setChats((chats as ChatRes[]).map((c) => ({ ...c, otherUserDisplayName: c.name || 'Chat' }))));
      } catch {
        dispatch(setChats([]));
      } finally {
        dispatch(setLoading(false));
      }
    })();
    const socket = getSocket(token);
    socket.on('new_message', (payload: { message: unknown; chat: { id: string } }) => {
      const m = payload.message as { chatId: string; senderId: string; encryptedContent: string; messageId: string; sentAt: string; messageType?: string; status?: string; senderName?: string };
      dispatch(appendMessage({ chatId: m.chatId, message: { ...m, messageType: m.messageType || 'text', status: m.status || 'delivered' } }));
    });
    return () => {
      socket.off('new_message');
    };
  }, [token, dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    disconnectSocket();
    navigate('/auth');
  };

  const handleSearch = async () => {
    if (search.trim().length < 2) return;
    setLoadingSearch(true);
    try {
      const res = await apiGet<{ id: string; displayName: string; username?: string }[]>(
        `/users/search?q=${encodeURIComponent(search.trim())}`,
      );
      setSearchResults(Array.isArray(res) ? res : []);
    } catch {
      setSearchResults([]);
    } finally {
      setLoadingSearch(false);
    }
  };

  const startChat = async (otherUserId: string) => {
    try {
      const { id } = await apiGet<{ id: string }>(`/messages/chats/private/${otherUserId}`);
      dispatch(addOrUpdateChat({ id, chatType: 'private', otherUserId, otherUserDisplayName: searchResults.find((u) => u.id === otherUserId)?.displayName }));
      setSearch('');
      setSearchResults([]);
      navigate(`/chat/${id}`);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            SecureWA
          </Typography>
          <Button color="inherit" onClick={() => navigate('/groups/new')}>
            New group
          </Button>
          <Typography variant="body2">{user?.displayName}</Typography>
          <Button color="inherit" startIcon={<LogoutIcon />} onClick={handleLogout} sx={{ ml: 1 }}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search users or start chat"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        {search.trim().length >= 2 && (
          <Button fullWidth sx={{ mt: 1 }} onClick={handleSearch} disabled={loadingSearch}>
            {loadingSearch ? <CircularProgress size={20} /> : 'Search'}
          </Button>
        )}
        {searchResults.length > 0 && (
          <List dense>
            {searchResults.map((u) => (
              <ListItemButton key={u.id} onClick={() => startChat(u.id)}>
                <Avatar sx={{ mr: 2 }}>{u.displayName?.[0] || '?'}</Avatar>
                <ListItemText primary={u.displayName} secondary={u.username} />
              </ListItemButton>
            ))}
          </List>
        )}
      </Box>

      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {chatList.length === 0 && !useAppSelector((s) => s.chat.loading) ? (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            Search for a user above to start a chat
          </Typography>
        ) : null}
        <List>
          {chatList.map((chat) => (
            <ListItemButton
              key={chat.id}
              onClick={() => navigate(`/chat/${chat.id}`)}
              selected={false}
            >
              <Avatar sx={{ mr: 2 }}>{chat.otherUserDisplayName?.[0] || chat.name?.[0] || '?'}</Avatar>
              <ListItemText
                primary={chat.otherUserDisplayName || chat.name || 'Chat'}
                secondary={chat.lastMessageAt ? format(new Date(chat.lastMessageAt), 'PPp') : ''}
              />
            </ListItemButton>
          ))}
        </List>
      </Box>
    </Box>
  );
}
