import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const dbName = process.env.MONGODB_NAME || "HCK091";
const uri = process.env.MONGODB_URI 
const client = new MongoClient(uri);

let db = null

function connect() {
    db = client.db(dbName);
    return db
}

export function getDB() {
    if (!db) {
        return connect()
    }
    return db
}