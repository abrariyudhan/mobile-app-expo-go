import 'dotenv/config';
import { startStandaloneServer } from '@apollo/server/standalone';
import { ApolloServer } from '@apollo/server';
import { userResolvers, userTypeDefs } from './schemas/userSchema.js';
import { postResolvers, postTypeDefs } from './schemas/postSchema.js';
import { followResolvers, followTypeDefs } from './schemas/followSchema.js';
import User from './models/user.js';
import { verifyToken } from './helpers/jwt.js';

const server = new ApolloServer({
    typeDefs: [userTypeDefs, postTypeDefs, followTypeDefs],
    resolvers: [userResolvers, postResolvers, followResolvers],
    introspection: true,
})


const { url } = await startStandaloneServer(server, {
    listen: { port: 3000 },

    context: async ({ req, res }) => {

        console.log("AUTH HEADER:", req.headers.authorization);

        async function authN() {
            const auth = req.headers.authorization
            if (!auth) throw new Error("Unauthorized")

            const token = auth.split(" ")[1]
            if (!token) throw new Error("Unauthorized")

            const payload = verifyToken(token)

            const user = await User.findUserById(payload._id)
            if (!user) throw new Error("Unauthorized")

            return user
        }

        return {
            authN: authN
        }
    },
})

console.log(`Server ready at: ${url}`);