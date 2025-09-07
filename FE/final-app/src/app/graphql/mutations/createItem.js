import { gql } from "@apollo/client";

export const CREATE_ITEM = gql`
  mutation CreateItem($sessionId: String!, $itemName: String!, $itemPrice: Float!) {
    createItem(sessionId: $sessionId, itemName: $itemName, itemPrice: $itemPrice) {
      itemId
      itemName
      itemPrice
      sessionId
    }
  }
`;
