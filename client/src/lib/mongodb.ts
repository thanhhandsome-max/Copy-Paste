import { MongoClient, Db, Document } from 'mongodb'

// URI can be provided via environment variable, fallback to localhost
const MONGODB_URI = process.env.MONGODB_URI ?? 'mongodb://127.0.0.1:27017'
const MONGODB_DB = process.env.MONGODB_DB ?? 'hkt'

type MongoCache = {
    client?: MongoClient
    db?: Db
}

// Access a typed-unsafe global cache to survive Next.js hot reloads
const g: any = global as any
const cache: MongoCache = g._mongo_cache ?? {}

export async function connectToDatabase() {
    if (cache.client && cache.db) {
        return { client: cache.client, db: cache.db }
    }

    const client = new MongoClient(MONGODB_URI)

    await client.connect()
    const db = client.db(MONGODB_DB)

    cache.client = client
    cache.db = db
    g._mongo_cache = cache

    return { client, db }
}

export async function getDb() {
    const { db } = await connectToDatabase()
    return db
}

export async function getCollection<T extends Document = Document>(name: string) {
    const db = await getDb()
    return db.collection<T>(name)
}

// Simple helper to close connection (useful in scripts/tests)
export async function closeConnection() {
    if (cache.client) {
        await cache.client.close()
        cache.client = undefined
        cache.db = undefined
        g._mongo_cache = cache
    }
}
