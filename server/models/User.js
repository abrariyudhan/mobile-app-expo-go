import { ObjectId } from "mongodb"
import { getDB } from "../config/mongoDB.js"
import { hashPassword, comparePassword } from "../helpers/bcrypt.js"
import { signToken } from "../helpers/jwt.js"
import validator from 'email-validator'

export default class User {
    static getCollection() {
        const db = getDB()
        const collection = db.collection("users")

        return collection
    }

    static async registerUser(name, username, email, password) {
        const collection = this.getCollection()

        if (!validator.validate(email)) {
            throw new Error("Invalid email format")
        }

        if (password.length < 5) {
            throw new Error("Password must be at least 5 characters long")
        }
        const emailFound = await collection.findOne({ email })
        if (emailFound) {
            throw new Error("Email already registered")
        }

        const hashedPassword = hashPassword(password)

        await collection.insertOne({name, username, email, password: hashedPassword })

        return `User ${username} created successfully`
    }

    static async loginUser(email, password) {
        const collection = this.getCollection()

        const user = await collection.findOne({ email })
        if (!user) throw new Error("invalid email or password")

        const isValidPassword = comparePassword(password, user.password)
        if (!isValidPassword) throw new Error("invalid email or password")

        const token = signToken({
            _id: user._id,
            email: user.email,
            username: user.username
        })

        return {
            message: "Login successful",
            token
        }

    }

    // findUserById untuk keperluan authN
    static async findUserById(id) {
        const collection = this.getCollection()
        const _id = new ObjectId(id)
        const user = await collection.findOne({ _id: _id })
        return user
    }

    static async getUserById(id) {
        const collection = this.getCollection()
        console.log(id, "<<<<")

        const users = await collection.aggregate([
            {
                $match: {
                    "_id": new ObjectId(id)
                }
            },
            {
                $lookup: {
                    'from': 'follows',
                    'localField': '_id',
                    'foreignField': 'followingId',
                    'as': 'followers'
                }
            }, {
                $lookup: {
                    'from': 'follows',
                    'localField': '_id',
                    'foreignField': 'followerId',
                    'as': 'followings'
                }
            }, {
                $lookup: {
                    'from': 'users',
                    'localField': 'followers.followerId',
                    'foreignField': '_id',
                    'as': 'followersDetail'
                }
            }, {
                $lookup: {
                    'from': 'users',
                    'localField': 'followings.followingId',
                    'foreignField': '_id',
                    'as': 'followingsDetail'
                }
            }, {
                $project: {
                    'password': 0,
                    'followings': 0,
                    'followers': 0,
                    'followingsDetail.password': 0,
                    'followersDetail.password': 0
                }
            }
        ]).toArray();
        const user = users[0];

        if (!user) {
            throw new Error('User not found');
        }
        return user;
    }

    static async searchUsers(search) {
        const collection = this.getCollection();
        const users = await collection
            .find({
                $or: [{ username: { $regex: search, $options: 'i' } }],
            })
            .toArray();
        return users;
    }



}