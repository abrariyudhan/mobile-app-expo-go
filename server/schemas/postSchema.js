import Post from "../models/Post.js";
import { redis } from "../config/redis.js"

export const postTypeDefs = `#graphql
type Author {
  username: String
  }

type Post {
  _id: ID
  content: String
  tags: [String]
  imgUrl: String
  authorId: ID
  author: Author
  comments: [Comment]
  likes: [Like]
  createdAt: String
  updatedAt: String
  }

type Comment {
  content: String
  username: String
  createdAt: String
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
  }

input CommentInput {
  content: String
  }

# read opration (GET)
type Query {
  getAllPost: [Post]
  getPostById(_id: ID!): Post
  }

  # write opration (POST, PUT, DELETE, PATCH)
type Mutation {
  addPost(newPost: PostInput): String
  addLike(postId: ID): String
  addComment(postId: ID, newComment: CommentInput): String
   }
`;

export const postResolvers = {
  Query: {
    getAllPost: async (_, args, contextValue) => {
      const user = await contextValue.authN()
      const cachePosts = await redis.get('posts');
      if (cachePosts) return JSON.parse(cachePosts);

      const posts = await Post.getAllPost();
      await redis.set('posts', JSON.stringify(posts));
      return posts;
    },
    getPostById: async (_, args, contextValue) => {
      const user = await contextValue.authN()
      const post = await Post.getPostById(args._id);
      return post;
    }

  },

  Mutation: {
    addPost: async (_, args, contextValue) => {
      const user = await contextValue.authN()
      const { content, tags, imgUrl } = args.newPost
      const post = await Post.addPost({ content, tags, imgUrl, authorId: user._id });

      await redis.del('posts');
      return `Successfully added post`
    },

    addLike: async (_, args, contextValue) => {
      const user = await contextValue.authN();
      const like = await Post.addLike(args.postId, user.username);
      return like;
    },

    addComment: async (_, args, contextValue) => {
      const user = await contextValue.authN();
      const { content } = args.newComment;
      const newComment = await Post.addComment(args.postId, { content }, user.username);
      return newComment;
    }
  }

}

