import { gql } from '@apollo/client';
export const CREATE_SESSION = gql`
  mutation CreateSession($leaderUserId: String!, $sessionName: String!) {
    createSession(leaderUserId: $leaderUserId, sessionName: $sessionName) {
      id
      sessionCode
    }
  }
`;
