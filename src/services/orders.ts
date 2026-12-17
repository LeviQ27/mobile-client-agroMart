import initializeApi from './api';
import { normalizeOrderList, OrderHistoryEntry } from './orderHistory';

export interface PedidoItem {
  id: number;
  tipo: 'produto' | 'cesta' | 'plano';
  quantidade: number;
}

export const ordersService = {
  async createPedido(loja: number, itens: PedidoItem[]) {
    const api = await initializeApi();
    const response = await api.post('pedidos', {
      data: { loja, itens, tipo_entrega: 'Receber' },
    });
    return response.data?.data;
  },

  async listMine(): Promise<OrderHistoryEntry[]> {
    const api = await initializeApi();
    // Titularidade verificada no controller da API pela sessão; nenhum userId
    // recebido do aplicativo deve ser usado como filtro de segurança.
    const response = await api.get('pedidos/me');
    return normalizeOrderList(response.data);
  },
};
