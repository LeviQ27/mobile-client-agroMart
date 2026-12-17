import React from 'react';
import { Feather } from '@expo/vector-icons';
import { format } from 'date-fns';
import { ScrollView } from 'react-native';
import {
  Modal, ContainerClose, ButtonClose, Container,
  InfoView, InfoTitle, InfoText, GreenTitle, GreenInfo,
} from './styles';
import { priceFormat } from '../../utils';
import { OrderHistoryEntry, orderStatusLabel } from '../../services/orderHistory';

interface ExtractModalProps {
  handleModal(): void;
  isVisibleModal: boolean;
  order: OrderHistoryEntry;
}

const ExtractModal: React.FC<ExtractModalProps> = ({ handleModal, isVisibleModal, order }) => {
  const validDate = order.created_at && !Number.isNaN(new Date(order.created_at).getTime());

  return (
    <Modal
      animationIn="zoomIn"
      animationOut="zoomOut"
      isVisible={isVisibleModal}
      onBackButtonPress={handleModal}
      onSwipeComplete={handleModal}
    >
      <ContainerClose>
        <ButtonClose onPress={handleModal}>
          <Feather name="x-circle" size={29} style={{ color: '#fff' }} />
        </ButtonClose>
      </ContainerClose>
      <Container>
        <ScrollView style={{ width: '100%' }}>
          <InfoTitle style={{ marginBottom: 10 }}>Detalhes do pedido</InfoTitle>
          <InfoView>
            <InfoTitle>Código: </InfoTitle>
            <InfoText>{order.codigo}</InfoText>
          </InfoView>
          <InfoView>
            <InfoTitle>Vendedor: </InfoTitle>
            <InfoText>{order.loja.nome}</InfoText>
          </InfoView>
          <InfoView>
            <InfoTitle>Data: </InfoTitle>
            <InfoText>
              {validDate ? format(new Date(order.created_at), 'dd/MM/yyyy') : 'Data indisponível'}
            </InfoText>
          </InfoView>
          <InfoView>
            <InfoTitle>Situação: </InfoTitle>
            <InfoText>{orderStatusLabel(order.status)}</InfoText>
          </InfoView>
          <InfoView>
            <InfoTitle>Entrega: </InfoTitle>
            <InfoText>{order.tipo_entrega}</InfoText>
          </InfoView>
          <InfoView>
            <GreenTitle>Valor total: </GreenTitle>
            <GreenInfo>{priceFormat(order.valor_total)}</GreenInfo>
          </InfoView>
          <InfoTitle style={{ marginVertical: 10 }}>Itens do pedido</InfoTitle>
          {order.itens.length === 0 && <InfoText>Nenhum item disponível.</InfoText>}
          {order.itens.map((item, index) => (
            <React.Fragment key={`${item.tipo}-${item.id}-${index}`}>
              <InfoView>
                <InfoTitle>Item: </InfoTitle>
                <InfoText>{item.nome}</InfoText>
              </InfoView>
              <InfoView>
                <InfoTitle>Quantidade: </InfoTitle>
                <InfoText>{String(item.quantidade)}</InfoText>
              </InfoView>
              <InfoView>
                <InfoTitle>Valor unitário: </InfoTitle>
                <InfoText>{priceFormat(item.valor_unitario)}</InfoText>
              </InfoView>
              <InfoView>
                <GreenTitle>Subtotal: </GreenTitle>
                <GreenInfo>{priceFormat(item.valor_total)}</GreenInfo>
              </InfoView>
            </React.Fragment>
          ))}
        </ScrollView>
      </Container>
    </Modal>
  );
};

export default ExtractModal;
