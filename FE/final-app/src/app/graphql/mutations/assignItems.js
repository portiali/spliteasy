import { gql } from '@apollo/client';

export const ASSIGN_ITEMS = gql`
  mutation AssignItems($sessionId: String!, $memberId: String!, $assignedItems: [String!]!) {
    assignItems(sessionId: $sessionId, memberId: $memberId, assignedItems: $assignedItems) {
      userId
      allocatedAmount
      acceptanceStatus
    }
  }
`;
