import { ObjectId } from "mongodb"
import { getDB } from "../config/mongoDB.js"


export default class Post {
    static getCollection() {
        const db = getDB()
        const collection = db.collection("posts")

        return collection
    }

    static async addPost({ content, tags, imgUrl, authorId }) {
        const collection = this.getCollection()

        if (!content) throw new Error("Content is required")

        if (!authorId) {
            throw new Error('AuthorId is required');
        }

        const newPost = {
            content,
            tags: tags,
            imgUrl: imgUrl,
            authorId: new ObjectId(authorId),
            comments: [],
            likes: [],
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        const result = await collection.insertOne(newPost);
        return result;
    }

    static async getAllPost() {
        const collection = this.getCollection()
        const posts = await collection.aggregate([
            {
                $lookup: {
                    from: 'users',
                    localField: 'authorId',
                    foreignField: '_id',
                    as: 'author'
                }
            }, {
                $unwind: {
                    path: '$author',
                    preserveNullAndEmptyArrays: true
                }
            }, {
                $sort: {
                    createdAt: -1
                }
            }
        ]).toArray()

        return posts

    }

    static async getPostById(id) {
        const collection = this.getCollection()



        const post = await collection.findOne({ _id: new ObjectId(id) })
        return post
    }

    static async addLike(id, username) {
        const collection = this.getCollection()

        const like = await collection.updateOne(
            { _id: new ObjectId(id) },
            {
                $push:
                {
                    likes:
                    {
                        username,
                        createdAt: new Date(),
                        updatedAt: new Date()
                    }
                }
            }
        )

        return `You liked this post`
    }

    static async addComment(id, comment, username) {
        const collection = this.getCollection();
        const { content: commentContent } = comment;

        if (!commentContent) {
            throw new Error('Comment content is required');
        }

        if (!username) {
            throw new Error('Username is required');
        }

        const newComment = {
            content: commentContent,
            username,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        await collection.updateOne(
            { _id: new ObjectId(id) },
            {
                $push: { comments: newComment },
                $set: { updatedAt: new Date() },
            }
        );

        return `You added a comment`;
    }


}