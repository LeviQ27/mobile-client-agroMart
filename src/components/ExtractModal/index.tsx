/* eslint-disable camelcase */
import React from 'react';
import { Feather } from '@expo/vector-icons';

import { format } from 'date-fns';
import { ScrollView, TouchableWithoutFeedback } from 'react-native';
import {
  Modal,
  ContainerClose,
  ButtonClose,
  Container,
  InfoView,
  InfoTitle,
  InfoText,
  GreenTitle,
  GreenInfo,
} from './styles';
import { priceFormat } from '../../utils';

interface Register {
  id: string;
  itens: string;
  valor: number;
  entregue: false;
  tipo_de_entrega: string;
  loja: {
    id: string;
    nome: string;
    descricao: string;
    banner: string;
    tipos_de_entrega: string;
    contato: string;
    cnpj: string;
    usuario: string;
    extratos: [string];
    endereco: string;
    produtos_avulsos: [string];
    planos: [string];
    cestas: [string];
    published_at: string;
    created_by: string;
    updated_by: string;
  };
  user: {
    id: string;
    username: string;
    email: string;
    provider: string;
    password: string;
    resetPasswordToken: string;
    confirmationToken: string;
    confirmed: true;
    blocked: true;
    role: string;
    loja: string;
    extratos: [string];
    endereco: string;
    assinantes: [string];
    created_by: string;
    updated_by: string;
  };
  pagamento_realizado: false;
  created_at: string;
}

interface Product {
  valor: number;
  produto: string;
  quantidade: number;
}

interface ExtractModalProps {
  handleModal(): void;
  isVisibleModal: boolean;
  extract: Register;
}

const ExtractModal: React.FC<ExtractModalProps> = ({
  handleModal,
  isVisibleModal,
  extract,
}) => {
  const details: any = extract || {};
  const items: any[] = Array.isArray(details.itens) ? details.itens :
    Array.isArray(details.itens?.produtos) ? details.itens.produtos : [];
  const total = Number(details.valor_total ?? details.valor ?? 0);
  const paid = ['PAGO', 'EM_PREPARO', 'PRONTO', 'ENTREGUE'].includes(String(details.status || '').toUpperCase());
  const delivered = String(details.status || '').toUpperCase() === 'ENTREGUE' || details.entregue === true;
  const orderDate = details.created_at || details.createdAt;
  const validDate = orderDate && !Number.isNaN(new Date(orderDate).getTime());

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
          <TouchableWithoutFeedback>
            <>
              <InfoTitle style={{ marginBottom: 10 }}>
                Informações gerais
              </InfoTitle>
              <InfoView>
                <InfoTitle>Vendedor: </InfoTitle>
                <InfoText numberOfLines={1}>{details.loja?.nome || 'Loja não informada'}</InfoText>
              </InfoView>
              <InfoView>
                <InfoTitle>Data da compra: </InfoTitle>
                <InfoText numberOfLines={1}>
                  {validDate ? format(new Date(orderDate), 'dd/MM/yyyy') : 'Data indisponível'}
                </InfoText>
              </InfoView>
              <InfoView>
                <GreenTitle>Valor: </GreenTitle>
                <GreenInfo>{priceFormat(total)}</GreenInfo>
              </InfoView>
              <InfoView>
                <InfoTitle>Pagamento realizado: </InfoTitle>
                <InfoText numberOfLines={1}>
                  {paid ? 'Sim' : 'Não'}
                </InfoText>
              </InfoView>
              <InfoView>
                <InfoTitle>Produto entregue: </InfoTitle>
                <InfoText numberOfLines={1}>
                  {delivered ? 'Sim' : 'Não'}
                </InfoText>
              </InfoView>
               <InfoTitle style={{ marginVertical: 10 }}>{items.length ? 'Itens' : ''}</InfoTitle>
              {items.map((item, index) => (
                <React.Fragment key={item.id || index}>
                  <InfoView>
                    <InfoTitle>Produto: </InfoTitle>
                    <InfoText numberOfLines={1}>{item.nome || item.name || item.produto || 'Produto'}</InfoText>
                  </InfoView>
                  <InfoView>
                    <InfoTitle>Quantidade: </InfoTitle>
                    <InfoText numberOfLines={1}>{item.quantidade ?? item.quantity ?? 1}</InfoText>
                  </InfoView>
                  <InfoView>
                    <GreenTitle>Valor: </GreenTitle>
                    <GreenInfo>{priceFormat(Number(item.valor_total ?? item.total ?? item.valor ?? 0))}</GreenInfo>
                  </InfoView>
                </React.Fragment>
              ))}
            </>
          </TouchableWithoutFeedback>
        </ScrollView>
      </Container>
    </Modal>
  );
};

export default ExtractModal;
