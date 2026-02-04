import Post from "../models/Post.js";

export const postTypeDefs = `#graphql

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
    content: String
    username: String
    cretedAt: String
    updatedAt: String
}

type Like {
    username: String
    createdAt: String
    updatedAt: String
}

input PostInput {
    content: String
    tags: [String]
    imgUrl: String
    authorId: ID  
}


# read opration (GET)
  type Query {
    getPost(id: ID!): Post
}

  # write opration (POST, PUT, DELETE, PATCH)
  type Mutation {
    addPost(content: String, tags: [String], imgUrl: String): String
}
`;

export const postResolvers = {
    Query: {
        getPost : async (_, args, context) => {
            const user = await context.authN()
    }
},

    Mutation: {
        addPost: async (_, args, context) => {
            const user = await context.authN()

    }
}

}

