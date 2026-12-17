import initializeApi from './api';

export interface PixCharge {
  id: number;
  pedido_id: number;
  referencia_pedido: string;
  valor: number;
  status: string;
  pix_copia_cola: string;
  nome_recebedor: string;
  chave_pix: string;
  txid: string;
}

export const normalizePixCharge = (response: any): PixCharge => {
  const raw = response?.data?.attributes || response?.data || response?.attributes || response;
  const id = Number(raw?.id);
  const pedidoId = Number(raw?.pedido_id);
  const valor = Number(raw?.valor);
  const codigo = String(raw?.pix_copia_cola || '').trim();
  if (!Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(pedidoId) || pedidoId <= 0 ||
    !Number.isFinite(valor) || valor <= 0 || !codigo.startsWith('000201')) {
    throw new Error('Dados Pix inválidos. Atualize o pedido e tente novamente.');
  }
  return {
    id,
    pedido_id: pedidoId,
    referencia_pedido: String(raw.referencia_pedido || `PED-${pedidoId}`),
    valor,
    status: String(raw.status || 'PENDENTE'),
    pix_copia_cola: codigo,
    nome_recebedor: String(raw.nome_recebedor || ''),
    chave_pix: String(raw.chave_pix || ''),
    txid: String(raw.txid || ''),
  };
};

export const pixService = {
  async getByPedido(pedidoId: number): Promise<PixCharge> {
    if (!Number.isSafeInteger(pedidoId) || pedidoId <= 0) throw new Error('Pedido inválido.');
    const api = await initializeApi();
    const response = await api.get(`pedidos/${pedidoId}/pix`);
    return normalizePixCharge(response.data);
  },
};
