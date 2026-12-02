/** Espelho em memória dos eventos recebidos pelo Expo Notifications.
 * Não substitui o histórico persistido pela API Strapi. */
import { DeviceEventEmitter, Platform } from 'react-native';
import type { NotificationItem } from './notifications';
let items: NotificationItem[] = [];
let started = false;
export const expoNotificationItems = () => items.slice();
export function markExpoRead(id: number) { items = items.map(x => x.id === id ? {...x, read:true} : x); DeviceEventEmitter.emit('agromart:notificacoes-atualizadas'); }
export function markAllExpoRead() { items = items.map(x => ({...x, read:true})); DeviceEventEmitter.emit('agromart:notificacoes-atualizadas'); }
export function startExpoNotificationBridge() {
  if (started || Platform.OS === 'web') return () => {};
  started = true;
  // O módulo é uma dependência Expo opcional em instalações antigas.
  let Notifications: typeof import('expo-notifications');
  try { Notifications = require('expo-notifications'); } catch (error) {
    console.warn('Para receber notificações Expo, instale expo-notifications:', error);
    started = false;
    return () => {};
  }
  const remember = (notification: import('expo-notifications').Notification) => {
    const request = notification.request;
    const rawId = String(request.identifier);
    const data = request.content.data || {};
    // Nunca duplicar o mesmo evento recebido.
    if (items.some(item => item.tipo === `EXPO:${rawId}`)) return;
    const id = -1 - items.length;
    items = [{ id, title: request.content.title || 'Notificação', body_text: request.content.body || '', read: false,
      createdAt: new Date(notification.date || Date.now()).toISOString(), tipo: `EXPO:${rawId}` }, ...items];
    DeviceEventEmitter.emit('agromart:notificacoes-atualizadas');
  };
  const received = Notifications.addNotificationReceivedListener(remember);
  const response = Notifications.addNotificationResponseReceivedListener(event => remember(event.notification));
  return () => {received.remove();response.remove();started=false;};
}
