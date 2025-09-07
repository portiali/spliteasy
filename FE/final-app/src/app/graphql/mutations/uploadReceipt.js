import { gql } from "@apollo/client";

export const UPLOAD_RECEIPT = gql`
  mutation UploadReceipt($sessionId: String!, $imageBase64: String!, $imageUrl: String!) {
    uploadReceipt(sessionId: $sessionId, imageBase64: $imageBase64, imageUrl: $imageUrl) {
      receiptId
      sessionId
      imageUrl
      uploadedAt
      totalAmount
      items {
        itemId
        itemName
        itemPrice
      }
    }
  }
`;

