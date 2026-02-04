import { ObjectId } from "mongodb"
import { getDB } from "../config/mongoDB.js"


export default class Post {
    static getCollection() {
        const db = getDB()
        const collection = db.collection("posts")

        return collection
    }

    static async addPost() {
        const collection = this.getCollection()
    }

    static async getPost() {
        const collection = this.getCollection()
    }

}