import { ObjectId } from "mongodb"
import { getDB } from "../config/mongoDB.js"
import { hashPassword, comparePassword } from "../helpers/bcrypt.js"
import { signToken } from "../helpers/jwt.js"

export default class User {
    static getCollection() {
        const db = getDB()
        const collection = db.collection("users")

        return collection
    }

    static async registerUser(username, email, password) {
        const collection = this.getCollection()
        if (password.length < 5) {
            throw new Error("Password must be at least 5 characters long")
        }
        const emailFound = await collection.findOne({ email })
        if (emailFound) {
            throw new Error("Email already registered")
        }

        const hashedPassword = hashPassword(password)

        await collection.insertOne({ username, email, password: hashedPassword })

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
            username: user.username })

        return token

    }

    // findUserById untuk keperluan authN
    static async findUserById(id) {
        const collection = this.getCollection()
        const _id = new ObjectId(id)
        const user = await collection.findOne({ _id: _id })
        return user
    }



}