import initializeApi from './api';
import { expoNotificationItems, markExpoRead, markAllExpoRead } from './expoNotificationBridge';

export interface NotificationItem {
  id: number;
  title: string;
  body_text: string;
  read: boolean;
  createdAt: string;
  tipo: string;
}

const normalize = (item: any): NotificationItem => {
  const data = item?.attributes || item || {};
  return {
    id: Number(item?.id ?? data.id),
    title: String(data.title ?? data.titulo ?? 'Notificação'),
    body_text: String(data.body_text ?? data.mensagem ?? ''),
    read: Boolean(data.read ?? data.lida),
    createdAt: String(data.createdAt || new Date().toISOString()),
    tipo: String(data.tipo || 'GERAL'),
  };
};

/** Aceita a resposta do controller AgroMart, a resposta padrão do Strapi e
 * envelopes usados por versões anteriores. Nunca converte erros em [] silenciosamente. */
const extractRows = (payload: any): any[] => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data?.results)) return payload.data.results;
  if (Array.isArray(payload?.notifications)) return payload.notifications;
  if (Array.isArray(payload?.notificacoes)) return payload.notificacoes;

  const details = typeof payload === 'string'
    ? `texto (${payload.slice(0, 90).replace(/\s+/g, ' ')})`
    : `tipo=${typeof payload}; chaves=${Object.keys(payload || {}).slice(0, 12).join(', ')}`;
  throw new Error(`Formato inesperado em /notificacoes/me: ${details}`);
};

const merge = (remote: NotificationItem[]): NotificationItem[] => {
  // IDs negativos são exclusivos do espelho transitório do Expo.
  const byKey = new Map<string, NotificationItem>();
  for (const item of [...remote, ...expoNotificationItems()]) {
    byKey.set(`${item.id < 0 ? 'expo' : 'api'}:${item.id}`, item);
  }
  return [...byKey.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
};

async function fetchRemote(): Promise<NotificationItem[]> {
  const api = await initializeApi();
  const response = await api.get('/notificacoes/me');
  try {
    return extractRows(response.data).map(normalize).filter(item => Number.isFinite(item.id));
  } catch (error) {
    console.warn('Diagnóstico notificações: status HTTP', response.status,
      'tipo de resposta:', typeof response.data,
      'chaves:', typeof response.data === 'object' && response.data !== null
        ? Object.keys(response.data).slice(0, 12) : '(não é objeto)');
    throw error;
  }
}

export const notificationsService = {
  async list(): Promise<NotificationItem[]> {
    try {
      return merge(await fetchRemote());
    } catch (error) {
      const local = expoNotificationItems();
      if (local.length) {
        console.warn('Falha na API de notificações. Exibindo eventos Expo da sessão:', error);
        return merge([]);
      }
      throw error;
    }
  },
  async unreadCount(): Promise<number> {
    const localCount = expoNotificationItems().filter(n => !n.read).length;
    try {
      const api = await initializeApi();
      const response = await api.get('/notificacoes/me/contagem');
      const data = response.data?.data ?? response.data;
      const value = data?.nao_lidas ?? data?.naoLidas ?? data?.unreadCount;
      if (value !== undefined && Number.isFinite(Number(value))) {
        return Math.max(0, Number(value)) + localCount;
      }
      // Alguns controladores não retornam o envelope esperado pela contagem.
      return (await fetchRemote()).filter(n => !n.read).length + localCount;
    } catch (error) {
      console.warn('Contagem de notificações indisponível; tentando pela lista:', error);
      try { return (await fetchRemote()).filter(n => !n.read).length + localCount; }
      catch (listError) {
        console.warn('Não foi possível ler as notificações persistidas:', listError);
        return localCount;
      }
    }
  },
  async markRead(id: number): Promise<void> {
    if (id < 0) { markExpoRead(id); return; }
    const api = await initializeApi();
    await api.put(`/notificacoes/me/${id}/lida`);
  },
  async markAllRead(): Promise<void> {
    const api = await initializeApi();
    await api.put('/notificacoes/me/ler-todas');
    markAllExpoRead();
  },
};
