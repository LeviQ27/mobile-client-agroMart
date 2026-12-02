import React from 'react';

import { priceFormat } from '../../utils';

import {
  Container,
  ProductInfo,
  ProductImage,
  ProductDesc,
  InfoView,
  ProductPrice,
  InfoContainer,
} from './styles';

type ProductViewCardProps = {
  description: string;
  value: number;
  image: string;
};

const ProductViewCard: React.FC<ProductViewCardProps> = ({
  description,
  value,
  image,
}) => {
  return (
    <Container>
      {/* <ProductImage source={{ uri: `${baseURL}${image}` }} /> */}
      {!!image?.trim() && <ProductImage source={{ uri: image.trim() }} />}
      <InfoContainer>
        <ProductInfo>
          <ProductDesc>{description}</ProductDesc>
          <InfoView>
            <ProductPrice>{priceFormat(value)}</ProductPrice>
          </InfoView>
        </ProductInfo>
      </InfoContainer>
    </Container>
  );
};

export default ProductViewCard;
