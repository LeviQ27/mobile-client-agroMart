import initializeApi from './api';

export interface PaymentSummary {
  id: number;
  pedido_id: number;
  referencia_pedido: string;
  valor: number;
  status: string;
  nome_recebedor: string;
  created_at: string;
}

const normalize = (raw: any): PaymentSummary => {
  const a = raw?.attributes || raw || {};
  return {
    id: Number(raw?.id ?? a.id) || 0,
    pedido_id: Number(a.pedido_id) || 0,
    referencia_pedido: String(a.referencia_pedido || 'Pedido não informado'),
    valor: Number.isFinite(Number(a.valor)) ? Number(a.valor) : 0,
    status: String(a.status || 'PENDENTE').toUpperCase(),
    nome_recebedor: String(a.nome_recebedor || ''),
    created_at: String(a.created_at || ''),
  };
};

export const statusLabel = (status: string): string => ({
  PENDENTE: 'Pendente',
  COMPROVANTE_ENVIADO: 'Comprovante enviado',
  APROVADO: 'Aprovado',
  REJEITADO: 'Rejeitado',
  EXPIRADO: 'Expirado',
}[status] || 'Estado indisponível');

export const paymentsService = {
  async listMine(): Promise<PaymentSummary[]> {
    const api = await initializeApi();
    const response = await api.get('pagamentos/me');
    const data = response.data?.data;
    if (!Array.isArray(data)) throw new Error('Resposta inesperada na consulta de cobranças.');
    return data.map(normalize).filter(row => row.id > 0);
  },
  async findMine(id: number): Promise<PaymentSummary> {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error('Cobrança inválida.');
    const api = await initializeApi();
    const response = await api.get(`pagamentos/${id}`);
    const result = normalize(response.data?.data);
    if (!result.id) throw new Error('Cobrança não encontrada.');
    return result;
  },
};
