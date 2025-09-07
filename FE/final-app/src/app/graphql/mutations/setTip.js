// src/graphql/mutations/setTip.js
import { gql } from "@apollo/client";

export const SET_TIP = gql`
  mutation SetTip($sessionId: String!, $amount: Float!) {
    setTip(sessionId: $sessionId, amount: $amount) {
      success
      message
    }
  }
`;
