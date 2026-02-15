import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  List,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
  AppBar,
  Toolbar,
  IconButton,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useAppSelector } from '../store/store';
import { apiGet, apiPost } from '../services/api';

export default function CreateGroupPage() {
  const navigate = useNavigate();
  const token = useAppSelector((s) => s.auth.accessToken);
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState<{ id: string; displayName: string }[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (search.trim().length < 2) return;
    const res = await apiGet<{ id: string; displayName: string }[]>(`/users/search?q=${encodeURIComponent(search.trim())}`);
    setSearchResults(Array.isArray(res) ? res : []);
  };

  const toggleMember = (id: string) => {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  const handleCreate = async () => {
    if (!name.trim()) return;
    setLoading(true);
    try {
      const { id } = await apiPost<{ id: string }>('/groups', { name: name.trim(), memberIds: selected });
      navigate(`/chat/${id}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" color="primary">
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={() => navigate(-1)}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            New group
          </Typography>
        </Toolbar>
      </AppBar>
      <Container sx={{ py: 2 }}>
        <TextField
          fullWidth
          label="Group name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          size="small"
          placeholder="Search users to add"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          sx={{ mb: 1 }}
        />
        <Button fullWidth onClick={handleSearch} sx={{ mb: 2 }}>
          Search
        </Button>
        <List>
          {searchResults.map((u) => (
            <ListItemButton key={u.id} selected={selected.includes(u.id)} onClick={() => toggleMember(u.id)}>
              <ListItemText primary={u.displayName} secondary={selected.includes(u.id) ? 'Added' : ''} />
            </ListItemButton>
          ))}
        </List>
        <Button fullWidth variant="contained" disabled={!name.trim() || loading} onClick={handleCreate} sx={{ mt: 2 }}>
          Create group
        </Button>
      </Container>
    </Box>
  );
}
