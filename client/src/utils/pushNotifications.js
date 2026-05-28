/**
 * Feature #63 — Browser push notification utilities
 * Handles permission request, SW registration, and subscription
 */
export const VAPID_PUBLIC_KEY = 'YOUR_VAPID_PUBLIC_KEY_HERE'; // Replace with real key

export async function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.register('/service-worker.js');
    console.log('AppointMed SW registered:', reg.scope);
    return reg;
  } catch (e) {
    console.warn('SW registration failed:', e);
    return null;
  }
}

export async function requestPushPermission() {
  if (!('Notification' in window)) return 'unsupported';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return await Notification.requestPermission();
}

export async function subscribeToPush(apiInstance) {
  const reg = await registerServiceWorker();
  if (!reg) return null;
  const perm = await requestPushPermission();
  if (perm !== 'granted') return null;
  try {
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
    // Send subscription to server
    await apiInstance.post('/user/push-subscription', sub.toJSON());
    return sub;
  } catch (e) {
    console.warn('Push subscription failed:', e);
    return null;
  }
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) outputArray[i] = rawData.charCodeAt(i);
  return outputArray;
}

export function showLocalNotification(title, body, icon = '/icon-192.png') {
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon });
  }
}
