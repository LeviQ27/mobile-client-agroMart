import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { useRoute } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import * as Clipboard from 'expo-clipboard';
import BackHeader from '../../components/BackHeader';
import { pixService, PixCharge } from '../../services/pix';
import { priceFormat } from '../../utils';

const PixPayment: React.FC = () => {
  const route = useRoute<any>();
  const pedidoId = Number(route.params?.pedidoId);
  const [payment, setPayment] = useState<PixCharge | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const charge = await pixService.getByPedido(pedidoId);
      setPayment(charge);
    } catch (err: any) {
      setPayment(null);
      setError(err?.response?.data?.error?.message || err?.message || 'Não foi possível carregar o Pix.');
    } finally {
      setLoading(false);
    }
  }, [pedidoId]);

  useEffect(() => { load(); }, [load]);

  const copyCode = async () => {
    if (!payment?.pix_copia_cola) return;
    try {
      await Clipboard.setStringAsync(payment.pix_copia_cola);
      Alert.alert('Copiado', 'Cole o código Pix no aplicativo do seu banco.');
    } catch (_) {
      Alert.alert('Não foi possível copiar', 'Selecione o código abaixo e copie manualmente.');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff' }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <BackHeader text="Pagamento Pix" />
      {loading && <ActivityIndicator size="large" color="#00A890" style={{ marginTop: 40 }} />}
      {!loading && Boolean(error) && (
        <View style={{ marginTop: 30 }}>
          <Text accessibilityRole="alert" style={{ color: '#B00020', marginBottom: 16 }}>{error}</Text>
          <TouchableOpacity onPress={load} accessibilityRole="button" style={{ padding: 14, backgroundColor: '#007E70', borderRadius: 8 }}>
            <Text style={{ color: '#fff', textAlign: 'center' }}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      )}
      {!loading && payment && (
        <View style={{ alignItems: 'center', marginTop: 18 }}>
          <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>Pedido {payment.referencia_pedido}</Text>
          <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#08776C', marginBottom: 10 }}>{priceFormat(payment.valor)}</Text>
          <Text style={{ textAlign: 'center', marginBottom: 12 }}>Recebedor: {payment.nome_recebedor}</Text>
          <Text style={{ textAlign: 'center', marginBottom: 20 }}>Situação da cobrança: {payment.status}</Text>
          <View style={{ padding: 12, backgroundColor: '#fff' }} accessibilityLabel="QR Code da cobrança Pix">
            <QRCode value={payment.pix_copia_cola} size={240} backgroundColor="#FFFFFF" color="#000000" />
          </View>
          <Text style={{ marginVertical: 16, textAlign: 'center' }}>Escaneie o QR Code usando o aplicativo do seu banco ou copie o código abaixo.</Text>
          <Text selectable style={{ width: '100%', padding: 12, backgroundColor: '#F2F5F4', borderRadius: 8 }}>
            {payment.pix_copia_cola}
          </Text>
          <TouchableOpacity onPress={copyCode} accessibilityRole="button" style={{ backgroundColor: '#007E70', padding: 16, borderRadius: 8, marginTop: 16, width: '100%' }}>
            <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>Copiar Pix Copia e Cola</Text>
          </TouchableOpacity>
          <Text style={{ marginTop: 18, textAlign: 'center', color: '#555' }}>O QR Code não confirma o pagamento. A confirmação será realizada após a conferência do comprovante.</Text>
        </View>
      )}
    </ScrollView>
  );
};

export default PixPayment;
