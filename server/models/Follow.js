import { ObjectId } from "mongodb"
import { getDB } from "../config/mongoDB.js"

export default class Follow {
  static getCollection() {
    const db = getDB()
    const collection = db.collection("follows")

    return collection
  }

  static async followUser(followerId, followingId) {
    const collection = this.getCollection();

    if (followerId === followingId) {
      throw new Error('You cannot follow yourself');
    }

    const follow = await collection.insertOne({
      followerId: new ObjectId(followerId),
      followingId: new ObjectId(followingId),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return follow;
  }

  static async getFollowers(userId) {
    const collection = this.getCollection();
    const followers = await collection.find({ followingId: new ObjectId(userId) }).toArray();
    return followers;
  }

  static async getFollowing(userId) {
    const collection = this.getCollection();
    const following = await collection.find({ followerId: new ObjectId(userId) }).toArray();
    return following;
  }
}