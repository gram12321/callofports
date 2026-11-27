import { Platform } from 'react-native';

export function isAdminDashboardAvailable(): boolean {
  if (!__DEV__ || Platform.OS !== 'web' || typeof window === 'undefined') return false;
  const hostname = window.location.hostname.trim().toLowerCase().replace(/^\[/, '').replace(/\]$/, '');
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
}
