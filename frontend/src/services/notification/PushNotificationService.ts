const API = import.meta.env.VITE_API_URL || '';

export async function requestPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied';
  return Notification.requestPermission();
}

export async function subscribePush(): Promise<PushSubscription | null> {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
  const reg = await navigator.serviceWorker.ready;
  const vapidKey = await fetch(`${API}/notifications/vapid-public-key`).then((r) => r.json()).then((d) => d.key);
  if (!vapidKey) return null;
  const sub = await reg.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: vapidKey,
  });
  await fetch(`${API}/notifications/subscribe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('securewa_access_token')}` },
    body: JSON.stringify({ subscription: sub.toJSON() }),
  });
  return sub;
}

export function onPush(callback: (payload: { title: string; body?: string; data?: Record<string, string> }) => void) {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.addEventListener('push', (e) => {
    const data = e.data?.json() as { title?: string; body?: string; data?: Record<string, string> } | undefined;
    if (data) callback({ title: data.title || 'SecureWA', body: data.body, data: data.data });
  });
}
