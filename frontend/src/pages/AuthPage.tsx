import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch } from 'react-redux';
import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Tab,
  Tabs,
  Alert,
  CircularProgress,
} from '@mui/material';
import { setCredentials } from '../features/auth/authSlice';
import { sendVerificationCode, register, login } from '../features/auth/authAPI';

const sendCodeSchema = z.object({
  phoneNumber: z.string().min(10),
  countryCode: z.string().min(1).max(5),
});

const verifySchema = z.object({
  phoneNumber: z.string().min(10),
  countryCode: z.string().min(1),
  verificationCode: z.string().length(6),
  displayName: z.string().min(2).max(100).optional(),
  username: z.string().min(3).max(50).optional(),
});

type SendCodeForm = z.infer<typeof sendCodeSchema>;
type VerifyForm = z.infer<typeof verifySchema>;

const DEVICE_ID = 'web-' + Math.random().toString(36).slice(2);
const PUBLIC_KEY_PLACEHOLDER = 'placeholder-public-key-for-e2e';

export default function AuthPage() {
  const dispatch = useDispatch();
  const [step, setStep] = useState<'phone' | 'verify'>('phone');
  const [phoneData, setPhoneData] = useState<SendCodeForm>({ countryCode: '+1', phoneNumber: '' });
  const [isNewUser, setIsNewUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register: regSend, handleSubmit: handleSend, formState: { errors: errSend }, getValues: getSendValues } = useForm<SendCodeForm>({
    resolver: zodResolver(sendCodeSchema),
    defaultValues: { countryCode: '+1', phoneNumber: '' },
  });

  const { register: regVerify, handleSubmit: handleVerify, formState: { errors: errVerify }, setValue: setVerifyValue } = useForm<VerifyForm>({
    resolver: zodResolver(verifySchema),
    defaultValues: { ...phoneData, displayName: '', username: '' },
  });

  const onSendCode = async (data: SendCodeForm) => {
    setError('');
    setLoading(true);
    try {
      await sendVerificationCode(data.phoneNumber, data.countryCode);
      setPhoneData({ phoneNumber: data.phoneNumber, countryCode: data.countryCode });
      setVerifyValue('phoneNumber', data.phoneNumber);
      setVerifyValue('countryCode', data.countryCode);
      setStep('verify');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const onVerify = async (data: VerifyForm) => {
    setError('');
    setLoading(true);
    const phoneNumber = data.phoneNumber || phoneData.phoneNumber;
    const countryCode = data.countryCode || phoneData.countryCode;
    try {
      if (isNewUser) {
        const res = await register({
          phoneNumber,
          countryCode,
          verificationCode: data.verificationCode,
          displayName: data.displayName || phoneNumber,
          username: data.username,
          publicKey: PUBLIC_KEY_PLACEHOLDER,
          deviceId: DEVICE_ID,
        });
        dispatch(setCredentials({
          user: res.user as { id: string; phoneNumber: string; displayName: string; username?: string },
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
        }));
      } else {
        const res = await login({
          phoneNumber,
          verificationCode: data.verificationCode,
          deviceId: DEVICE_ID,
        });
        dispatch(setCredentials({
          user: res.user as { id: string; phoneNumber: string; displayName: string; username?: string },
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
        }));
      }
      window.location.href = '/';
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 4, minHeight: '100vh', display: 'flex', alignItems: 'center' }}>
        <Paper elevation={2} sx={{ p: 3, width: '100%' }}>
          <Typography variant="h5" color="primary" gutterBottom align="center">
            SecureWA
          </Typography>
          <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 2 }}>
            End-to-end encrypted messaging
          </Typography>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {step === 'phone' && (
            <form onSubmit={handleSend(onSendCode)}>
              <TextField
                fullWidth
                label="Country code"
                {...regSend('countryCode')}
                error={!!errSend.countryCode}
                helperText={errSend.countryCode?.message}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                label="Phone number"
                {...regSend('phoneNumber')}
                error={!!errSend.phoneNumber}
                helperText={errSend.phoneNumber?.message}
                sx={{ mb: 2 }}
              />
              <Button type="submit" fullWidth variant="contained" disabled={loading}>
                {loading ? <CircularProgress size={24} /> : 'Send code'}
              </Button>
            </form>
          )}

          {step === 'verify' && (
            <>
              <Tabs value={isNewUser ? 1 : 0} onChange={(_, v) => setIsNewUser(v === 1)} sx={{ mb: 2 }}>
                <Tab label="I have an account" />
                <Tab label="Create account" />
              </Tabs>
              <form onSubmit={handleVerify(onVerify)}>
                <input type="hidden" {...regVerify('phoneNumber')} />
                <input type="hidden" {...regVerify('countryCode')} />
                <TextField
                  fullWidth
                  label="Verification code (check console in dev)"
                  {...regVerify('verificationCode')}
                  error={!!errVerify.verificationCode}
                  helperText={errVerify.verificationCode?.message}
                  sx={{ mb: 2 }}
                />
                {isNewUser && (
                  <>
                    <TextField
                      fullWidth
                      label="Display name"
                      {...regVerify('displayName')}
                      error={!!errVerify.displayName}
                      sx={{ mb: 2 }}
                    />
                    <TextField fullWidth label="Username (optional)" {...regVerify('username')} sx={{ mb: 2 }} />
                  </>
                )}
                <Button type="submit" fullWidth variant="contained" disabled={loading}>
                  {loading ? <CircularProgress size={24} /> : isNewUser ? 'Register' : 'Log in'}
                </Button>
              </form>
            </>
          )}
        </Paper>
      </Box>
    </Container>
  );
}
