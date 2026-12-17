import initializeApi from './api';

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
};
