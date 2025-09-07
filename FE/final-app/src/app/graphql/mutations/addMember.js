import { gql } from '@apollo/client';
export const ADD_MEMBER = gql`
  mutation AddMember($sessionId: String!, $memberId: String!) {
    addMember(sessionId: $sessionId, memberId: $memberId) {
      userId
      acceptanceStatus
      allocatedAmount
      assignedItems
    }
  }
`;
