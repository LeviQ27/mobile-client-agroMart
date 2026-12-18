import React, { useCallback, useState } from 'react';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../../hooks/AuthProvider';
import { paymentsService, PaymentSummary, statusLabel } from '../../services/payments';
import { priceFormat } from '../../utils';
import { receiptsService, validateReceipt } from '../../services/receipts';

const Payments: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<StackNavigationProp<{ PixPayment: { pedidoId: number } }>>();
  const [rows, setRows] = useState<PaymentSummary[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState<number | null>(null);
  const userId = user?.id;

  const refresh = useCallback(async (active: () => boolean) => {
    setBusy(true);
    setError('');
    try {
      const result = await paymentsService.listMine();
      if (active()) setRows(result);
    } catch (e: any) {
      if (active()) {
        setRows([]);
        setError(e?.response?.data?.error?.message || 'Não foi possível consultar suas cobranças.');
      }
    } finally { if (active()) setBusy(false); }
  }, []);

  const uploadReceipt = async (paymentId: number) => {
    if (sending !== null) return;
    try {
      const file = await receiptsService.select();
      if (!file) return;
      const validation = validateReceipt(file);
      if (validation) { Alert.alert('Arquivo inválido', validation); return; }
      setSending(paymentId);
      await receiptsService.send(paymentId, file);
      Alert.alert('Comprovante enviado', 'Seu comprovante foi recebido e está aguardando conferência do agricultor.');
      await refresh(() => true);
    } catch (err: any) {
      Alert.alert('Falha no envio', err?.response?.data?.error?.message || err?.message || 'Não foi possível enviar. Tente novamente.');
    } finally { setSending(null); }
  };

  useFocusEffect(useCallback(() => {
    let mounted = true;
    if (!userId) {
      setRows([]); setBusy(false); setError('Autenticação obrigatória.');
      return () => { mounted = false; };
    }
    refresh(() => mounted);
    return () => { mounted = false; };
  }, [userId, refresh]));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff' }} contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>
      <Text style={{ fontSize: 23, fontWeight: 'bold', marginBottom: 12 }}>Minhas cobranças</Text>
      <Text style={{ marginBottom: 18, color: '#555' }}>Acompanhe suas cobranças Pix e o estado de cada pagamento.</Text>
      <TouchableOpacity onPress={() => refresh(() => true)} disabled={busy || !userId} accessibilityRole="button"
        style={{ backgroundColor: '#08776C', borderRadius: 8, padding: 12, marginBottom: 18 }}>
        <Text style={{ color: '#fff', textAlign: 'center' }}>Atualizar cobranças</Text>
      </TouchableOpacity>
      {busy && <ActivityIndicator size="large" color="#08776C" />}
      {!busy && Boolean(error) && <Text accessibilityRole="alert" style={{ color: '#B00020' }}>{error}</Text>}
      {!busy && !error && rows.length === 0 && <Text>Você ainda não possui cobranças.</Text>}
      {!busy && !error && rows.map(row => (
        <View key={String(row.id)} style={{ borderWidth: 1, borderColor: '#DEE5E2', borderRadius: 10, marginBottom: 12, padding: 15 }}>
          <Text style={{ fontWeight: 'bold', fontSize: 17 }}>Pedido {row.referencia_pedido}</Text>
          <Text>Estado: {statusLabel(row.status)}</Text>
          <Text>Recebedor: {row.nome_recebedor || 'Não informado'}</Text>
          <Text style={{ fontWeight: 'bold', color: '#08776C', marginTop: 6 }}>{priceFormat(row.valor)}</Text>
          {row.status === 'PENDENTE' && (
            <TouchableOpacity accessibilityRole="button" disabled={sending !== null}
              onPress={() => uploadReceipt(row.id)}
              style={{ marginTop: 12, padding: 11, backgroundColor: '#17659C', borderRadius: 8 }}>
              <Text style={{ color: '#fff', textAlign: 'center' }}>
                {sending === row.id ? 'Enviando comprovante...' : 'Anexar comprovante (PDF, PNG ou JPG; até 5 MB)'}
              </Text>
            </TouchableOpacity>
          )}
          {row.pedido_id > 0 && row.status === 'PENDENTE' && (
            <TouchableOpacity accessibilityRole="button" onPress={() => navigation.navigate('PixPayment', { pedidoId: row.pedido_id })}
              style={{ marginTop: 12, padding: 11, backgroundColor: '#08776C', borderRadius: 8 }}>
              <Text style={{ color: '#fff', textAlign: 'center' }}>Ver Pix do pedido</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </ScrollView>
  );
};

export default Payments;
