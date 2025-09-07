import { gql } from '@apollo/client';
export const FINALIZE_PAYMENT = gql`
  mutation FinalizePayment($sessionId: String!, $amount: Float!) {
    finalizePayment(sessionId: $sessionId, amount: $amount) {
      success
    }
  }
`;
