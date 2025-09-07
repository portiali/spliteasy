import { gql } from "@apollo/client";

export const GET_SESSION = gql`
  query GetSession($sessionId: String!) {
    getSession(sessionId: $sessionId) {
      id
      sessionName
      sessionCode
      leaderUserId
      receiptId
      splitCompleted
      items {
        itemId
        itemName
        itemPrice
      }
      members {
        userId
        acceptanceStatus
        allocatedAmount
      }
    }
  }
`;
