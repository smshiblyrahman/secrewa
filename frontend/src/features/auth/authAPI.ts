const API = import.meta.env.VITE_API_URL || '';

async function request<T>(
  path: string,
  options: RequestInit & { body?: unknown } = {},
): Promise<T> {
  const { body, ...rest } = options;
  const res = await fetch(`${API}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error((err as { message?: string }).message || 'Request failed');
  }
  return res.json();
}

export async function sendVerificationCode(phoneNumber: string, countryCode: string) {
  return request<{ success: boolean; expiresIn: number }>('/auth/send-code', {
    method: 'POST',
    body: { phoneNumber, countryCode },
  });
}

export async function register(params: {
  phoneNumber: string;
  countryCode: string;
  verificationCode: string;
  displayName: string;
  username?: string;
  publicKey: string;
  deviceId: string;
}) {
  return request<{ user: unknown; accessToken: string; refreshToken: string }>('/auth/register', {
    method: 'POST',
    body: params,
  });
}

export async function login(params: {
  phoneNumber: string;
  verificationCode: string;
  deviceId: string;
}) {
  return request<{ user: unknown; accessToken: string; refreshToken: string }>('/auth/login', {
    method: 'POST',
    body: params,
  });
}

export async function refreshTokens(refreshToken: string) {
  return request<{ accessToken: string; refreshToken: string }>('/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
  });
}
