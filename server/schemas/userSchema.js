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

type Login{
    message: String
    token: String
}

input UserInput {
    name: String
    username: String
    email: String
    password: String
}

input LoginInput {
    email: String
    password: String
}

# read opration (GET)
  type Query {
    searchUsers(search: String): [User]
    getUserById(_id: ID!): User
}

  # write opration (POST, PUT, DELETE, PATCH)
  type Mutation {
    registerUser(newUser: UserInput): String
    loginUser(userLogin: LoginInput): Login
}
`;

export const userResolvers = {
    Query: {
        getUserById: async (_, args) => {
            const { _id } = args;
            const user = await User.getUserById(_id);

            return user;
        },
        searchUsers: async (_, args) => {
            const { search } = args;
            const users = await User.searchUsers(search);
            return users;
        }
    },

    Mutation: {
        registerUser: async (_, args) => {
            const {name, username, email, password } = args.newUser;

            console.log(username);
            
            if (!username) throw new Error("Username is required")


            if (!email) throw new Error("Email is required")


            if (!password) throw new Error("Password is required")

            const result = await User.registerUser(name, username, email, password)
            return result
        },
        loginUser: async (_, args) => {
            const email = args.userLogin.email
            const password = args.userLogin.password
            const result = await User.loginUser(email, password)

            return result
        }

    }

}