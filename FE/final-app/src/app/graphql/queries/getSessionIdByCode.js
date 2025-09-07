import { gql } from '@apollo/client';

export const GET_SESSION_ID_BY_CODE = gql`
  query GetSessionIdByCode($sessionCode: String!) {
    getSessionIdByCode(sessionCode: $sessionCode)
  }
`;
