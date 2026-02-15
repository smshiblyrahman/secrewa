import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#25D366' },
    secondary: { main: '#128C7E' },
    background: { default: '#f0f2f5', paper: '#fff' },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"Segoe UI", system-ui, sans-serif',
  },
});
