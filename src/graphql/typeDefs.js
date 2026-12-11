import { gql } from "graphql-tag";

export const typeDefs = gql`
  type Profile {
    firstName: String
    lastName: String
    phone: String
  }

  type User {
    id: ID!
    username: String!
    email: String!
    role: String!
    isActive: Boolean!
    deletedAt: String
    profile: Profile
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    me: User
    users: [User!]!
  }

  type Mutation {
    register(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    updateMyProfile(firstName: String, lastName: String, phone: String): Profile!
    deactivateUser(userId: ID!): User!
  }
`;
