import React, { useCallback, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { format } from 'date-fns';

import TextButton from '../TextButton';
import ExtractModal from '../ExtractModal';
import {
  Container, Content, HistoryInfo, InfoText, InfoView, InfoTitle,
  TextButtonView, GreenTitle, GreenInfo,
} from './styles';
import { priceFormat } from '../../utils';
import { OrderHistoryEntry, orderStatusLabel } from '../../services/orderHistory';

export type HistoryCardProps = {
  seller: string;
  date: string;
  value: number;
  order: OrderHistoryEntry;
};

const HistoryItemCard: React.FC<HistoryCardProps> = ({ seller, date, value, order }) => {
  const [isVisibleModal, setIsVisibleModal] = useState(false);
  const navigation = useNavigation<StackNavigationProp<{ PixPayment: { pedidoId: number } }>>();
  const handleModal = useCallback(() => setIsVisibleModal(visible => !visible), []);
  const validDate = date && !Number.isNaN(new Date(date).getTime());

  return (
    <Container onPress={handleModal}>
      <Content>
        <HistoryInfo>
          <InfoView>
            <InfoTitle>Pedido: </InfoTitle>
            <InfoText numberOfLines={1}>{order.codigo}</InfoText>
          </InfoView>
          <InfoView>
            <InfoTitle>Vendedor: </InfoTitle>
            <InfoText numberOfLines={1}>{seller}</InfoText>
          </InfoView>
          <InfoView>
            <InfoTitle>Data da compra: </InfoTitle>
            <InfoText numberOfLines={1}>
              {validDate ? format(new Date(date), 'dd/MM/yyyy') : 'Data indisponível'}
            </InfoText>
          </InfoView>
          <InfoView>
            <InfoTitle>Situação: </InfoTitle>
            <InfoText numberOfLines={1}>{orderStatusLabel(order.status)}</InfoText>
          </InfoView>
          <InfoView>
            <GreenTitle>Valor: </GreenTitle>
            <GreenInfo>{priceFormat(value)}</GreenInfo>
          </InfoView>
        </HistoryInfo>
        <TextButtonView>
          <TextButton onPress={handleModal}>Ver Detalhes</TextButton>
          {order.status === 'AGUARDANDO_PAGAMENTO' && (
            <TextButton onPress={() => navigation.navigate('PixPayment', { pedidoId: order.id })}>Ver Pix</TextButton>
          )}
        </TextButtonView>
      </Content>
      <ExtractModal
        order={order}
        handleModal={handleModal}
        isVisibleModal={isVisibleModal}
      />
    </Container>
  );
};

export default HistoryItemCard;
