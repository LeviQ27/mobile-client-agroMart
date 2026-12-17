import initializeApi from './api';
import { normalizeOrderList, OrderHistoryEntry } from './orderHistory';

export interface CreatedOrder {
  id: number;
  codigo?: string;
}

export interface PedidoItem {
  id: number;
  tipo: 'produto' | 'cesta' | 'plano';
  quantidade: number;
}

export const ordersService = {
  async createPedido(loja: number, itens: PedidoItem[]): Promise<CreatedOrder> {
    const api = await initializeApi();
    const response = await api.post('pedidos', {
      data: { loja, itens, tipo_entrega: 'Receber' },
    });
    const order = response.data?.data?.attributes || response.data?.data;
    const id = Number(response.data?.data?.id ?? order?.id);
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('A API não retornou o identificador do pedido. Consulte seu histórico.');
    return { id, codigo: order?.codigo };
  },

  async listMine(): Promise<OrderHistoryEntry[]> {
    const api = await initializeApi();
    // Titularidade verificada no controller da API pela sessão; nenhum userId
    // recebido do aplicativo deve ser usado como filtro de segurança.
    const response = await api.get('pedidos/me');
    return normalizeOrderList(response.data);
  },
};
