import { gql } from "@apollo/client";

export const ACCEPT_SHARE = gql`
  mutation AcceptShare($sessionId: String!, $userId: String!) {
    acceptShare(sessionId: $sessionId, userId: $userId) {
      userId
      acceptanceStatus
    }
  }
`;
