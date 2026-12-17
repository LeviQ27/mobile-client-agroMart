/** Modelo de leitura dos pedidos registrados pela API na HU03. */
export interface OrderItem {
  id: number;
  tipo: string;
  nome: string;
  quantidade: number;
  valor_unitario: number;
  valor_total: number;
}

export interface OrderHistoryEntry {
  id: number;
  codigo: string;
  status: string;
  tipo_entrega: string;
  valor_total: number;
  created_at: string;
  loja: { id?: number; nome: string };
  itens: OrderItem[];
}

const safeAmount = (value: unknown): number => {
  if (value === null || value === undefined || value === '') return 0;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : 0;
};

const unwrap = (value: any): any => value?.data?.attributes || value?.attributes || value?.data || value || {};

export const normalizeOrder = (value: any): OrderHistoryEntry => {
  const attributes = unwrap(value);
  const id = Number(value?.id ?? attributes.id ?? 0);
  const store = unwrap(attributes.loja);
  const rawItems = Array.isArray(attributes.itens) ? attributes.itens : [];
  const itens = rawItems.map((item: any): OrderItem => {
    const quantidade = safeAmount(item?.quantidade);
    const valor_unitario = safeAmount(item?.valor_unitario);
    return {
      id: Number(item?.id) || 0,
      tipo: String(item?.tipo || 'produto'),
      nome: String(item?.nome || 'Item'),
      quantidade,
      valor_unitario,
      valor_total: safeAmount(item?.valor_total ?? quantidade * valor_unitario),
    };
  });

  return {
    id,
    codigo: String(attributes.codigo || `Pedido #${id}`),
    status: String(attributes.status || 'AGUARDANDO_PAGAMENTO'),
    tipo_entrega: String(attributes.tipo_entrega || 'Receber'),
    // O total do servidor é a fonte de verdade; não recalcular no aplicativo.
    valor_total: safeAmount(attributes.valor_total),
    created_at: String(attributes.created_at || attributes.createdAt || ''),
    loja: {
      id: Number(store.id) || undefined,
      nome: String(store.nome || 'Loja'),
    },
    itens,
  };
};

export const normalizeOrderList = (payload: any): OrderHistoryEntry[] => {
  const list = Array.isArray(payload) ? payload : payload?.data;
  if (!Array.isArray(list)) return [];
  return list.map(normalizeOrder);
};

export const orderStatusLabel = (status: string): string => ({
  AGUARDANDO_PAGAMENTO: 'Aguardando pagamento',
  PAGO: 'Pago',
  EM_PREPARO: 'Em preparo',
  PRONTO: 'Pronto para entrega',
  ENTREGUE: 'Entregue',
  CANCELADO: 'Cancelado',
}[status] || 'Status indisponível');
