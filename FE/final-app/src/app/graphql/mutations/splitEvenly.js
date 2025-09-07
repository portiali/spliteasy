import { gql } from '@apollo/client';
export const SPLIT_EVENLY = gql`
  mutation SplitEvenly($sessionId: String!) {
    splitEvenly(sessionId: $sessionId) {
      totalPerUser
    }
  }
`;
