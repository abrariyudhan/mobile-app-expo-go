import User from "../models/user.js";

export const userTypeDefs = `#graphql

type UserDetail {
    _id: ID
    name: String
    username: String
    email: String
  }

type User {
    _id: ID
    name: String
    username: String
    email: String
    password: String
    followersDetail: [UserDetail]
    followingsDetail: [UserDetail]
}

input UserInput {
    name: String
    username: String
    email: String
    password: String
}

# read opration (GET)
  type Query {
    getUserById(_id: ID!): User
}

  # write opration (POST, PUT, DELETE, PATCH)
  type Mutation {
    registerUser(newUser: UserInput): String
    loginUser(email: String, password: String): String}
`;

export const userResolvers = {
    Query: {
        getUserById : async (_, args) => {
            const { id } = args;
            const user = await User.findUserById(id)
            return user
        }
    },

    Mutation: {
        registerUser: async (_, args) => {
            const { username, email, password } = args;

            if (!username) throw new Error("Username is required")


            if (!email) throw new Error("Email is required")


            if (!password) throw new Error("Password is required")

            const result = await User.registerUser(username, email, password)
            return result
        },
        loginUser: async (_, args) => {
            const { email, password } = args

            const token = await User.loginUser(email, password)

            return token
        }

    }

}