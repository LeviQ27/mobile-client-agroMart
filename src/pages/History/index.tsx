import React, { useCallback, useState } from 'react';
import { ScrollView } from 'react-native-gesture-handler';
import { useFocusEffect } from '@react-navigation/native';
import { Text, ActivityIndicator } from 'react-native';

import { ordersService } from '../../services/orders';
import { OrderHistoryEntry } from '../../services/orderHistory';
import { useAuth } from '../../hooks/AuthProvider';
import HistoryItemCard from '../../components/HistoryItemCard';
import { colors } from '../../styles';
import { Container, Content, Heading, HistoryContainer } from './styles';

const History: React.FC = () => {
  const [history, setHistory] = useState<OrderHistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const userId = user?.id;

  useFocusEffect(useCallback(() => {
    let active = true;
    if (!userId) {
      setHistory([]);
      setError('');
      setLoading(false);
      return () => { active = false; };
    }

    setLoading(true);
    setError('');
    ordersService.listMine()
      .then(pedidos => { if (active) setHistory(pedidos); })
      .catch(() => {
        if (active) {
          setHistory([]);
          setError('Não foi possível consultar seus pedidos. Verifique a conexão e tente novamente.');
        }
      })
      .finally(() => { if (active) setLoading(false); });

    // Impede atualização de tela desmontada ou sessão diferente.
    return () => { active = false; };
  }, [userId]));

  return (
    <Container>
      <Heading>Meus pedidos</Heading>
      <Content>
        {loading && <ActivityIndicator size="large" color={colors.secondary} />}
        {!loading && !userId && (
          <Text>É preciso estar logado para visualizar seus pedidos.</Text>
        )}
        {!loading && userId && Boolean(error) && <Text>{error}</Text>}
        {!loading && userId && !error && history.length === 0 && (
          <Text>Você ainda não possui pedidos registrados.</Text>
        )}
        {!loading && userId && !error && history.length > 0 && (
          <ScrollView style={{ width: '100%' }}>
            <HistoryContainer>
              {history.map(item => (
                <HistoryItemCard
                  key={String(item.id)}
                  date={item.created_at}
                  seller={item.loja.nome}
                  value={item.valor_total}
                  order={item}
                />
              ))}
            </HistoryContainer>
          </ScrollView>
        )}
      </Content>
    </Container>
  );
};

export default History;
