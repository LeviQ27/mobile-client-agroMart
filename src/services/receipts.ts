import * as DocumentPicker from 'expo-document-picker';
import initializeApi from './api';

export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
export const ACCEPTED_TYPES = ['application/pdf', 'image/png', 'image/jpeg'];

type ReceiptAsset = { uri: string; name: string; mimeType?: string; size?: number };

export const validateReceipt = (file: ReceiptAsset): string | null => {
  const ext = String(file.name || '').split('.').pop()?.toLowerCase();
  const mime = String(file.mimeType || '').toLowerCase();
  const extensionMime = ext === 'pdf' ? 'application/pdf' : ext === 'png' ? 'image/png' : (ext === 'jpg' || ext === 'jpeg') ? 'image/jpeg' : '';
  if (!extensionMime || (mime && extensionMime !== mime)) return 'Formato inválido. Escolha PDF, PNG ou JPG/JPEG.';
  if (typeof file.size === 'number' && (file.size <= 0 || file.size > MAX_RECEIPT_BYTES))
    return 'O comprovante deve ter até 5 MB.';
  if (!file.uri) return 'Arquivo indisponível. Selecione novamente.';
  return null;
};

export const receiptsService = {
  async select(): Promise<ReceiptAsset | null> {
    const result = await DocumentPicker.getDocumentAsync({
      type: ACCEPTED_TYPES,
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (result.canceled || !result.assets?.length) return null;
    return result.assets[0];
  },
  async send(paymentId: number, file: ReceiptAsset) {
    if (!Number.isSafeInteger(paymentId) || paymentId <= 0) throw new Error('Cobrança inválida.');
    const error = validateReceipt(file);
    if (error) throw new Error(error);
    const body = new FormData();
    body.append('comprovante', { uri: file.uri, name: file.name, type: file.mimeType || ACCEPTED_TYPES[0] } as any);
    const api = await initializeApi();
    const response = await api.post(`pagamentos/${paymentId}/comprovante`, body, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 45000,
    });
    if (response.data?.data?.status !== 'COMPROVANTE_ENVIADO')
      throw new Error('Não foi possível confirmar o envio do comprovante.');
    return response.data.data;
  },
};
