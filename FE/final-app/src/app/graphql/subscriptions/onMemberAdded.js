import { gql } from "@apollo/client";

export const ON_MEMBER_ADDED = gql`
  subscription OnMemberAdded($sessionId: String!) {
    onMemberAdded(sessionId: $sessionId) {
      userId
      acceptanceStatus
      allocatedAmount
      assignedItems
    }
  }
`;
