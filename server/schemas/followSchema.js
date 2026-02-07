import Follow from "../models/Follow.js";

export const followTypeDefs = `#graphql
    type Follow {
        _id: ID! 
        followingId: ID!
        followerId: ID!
        createdAt: String
        updatedAt: String
    }   

    type Query {
        getFollowers(userId: ID!): [Follow]
        getFollowings(userId: ID!): [Follow]
    }

    type Mutation {
        followUser(followingId: ID!): String
    }
`;

export const followResolvers = {
  Query: {
    getFollowers: async (_, args) => {
      const followers = await Follow.getFollowers(args.userId);
      return followers;
    },
    getFollowings: async (_, args) => {
      const following = await Follow.getFollowing(args.userId);
      return following;
    },
  },

  Mutation: {
    followUser: async (_, args, contextValue) => {
      const user = await contextValue.authN();
      const follow = await Follow.followUser(user._id, args.followingId);
      console.log(follow)
      return "Followed successfully";

    },
  }
}