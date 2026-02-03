import User from "../models/user.js";

export const userTypeDefs = `#graphql
type User {
    _id: ID
    name: String
    username: String
    email: String
    password: String
}

type Post {
    _id: ID
    content: String
    tags: [String]
    imgUrl: String
    authorId: ID
    comments: [Comment]
    likes: [Like]
    createdAt: String
    updatedAt: String
}

type Comment {
    content : String
    username: String
    createdAt: String
    updatedAt: String
    }


type Like {
    username: String
    createdAt: String
    updatedAt: String
    }

type Follow {
    _id: ID
    followerId: ID
    followingId: ID
    createdAt: String
    updatedAt: String
}

# read opration (GET)
  type Query {
    getUserById(id: ID!): User
}

  # write opration (POST, PUT, DELETE, PATCH)
  type Mutation {
    registerUser(username: String, email: String, password: String): String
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