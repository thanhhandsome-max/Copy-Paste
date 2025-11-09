import { NextResponse } from 'next/server'
import { getCollection } from '@/lib/mongodb'

function isPlainObject(v: any) {
    return v && typeof v === 'object' && !Array.isArray(v)
}

export async function POST(req: Request) {
    try {
        const body = await req.json()

        if (!body || !isPlainObject(body)) {
            return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
        }

        const { weights, styles, raw_data, userId } = body as any

        // Basic validation
        if (!isPlainObject(weights) || !isPlainObject(styles)) {
            return NextResponse.json({ error: 'Invalid payload shape' }, { status: 400 })
        }

        // normalize weights values
        for (const k of Object.keys(weights)) {
            const v = Number(weights[k])
            if (Number.isNaN(v) || v < 0 || v > 5) {
                return NextResponse.json({ error: `Invalid weight for ${k}` }, { status: 400 })
            }
            weights[k] = v
        }

        // normalize styles booleans
        for (const k of Object.keys(styles)) {
            styles[k] = Boolean(styles[k])
        }

        const doc = {
            weights,
            styles,
            raw_data: raw_data ?? {},
            last_updated: new Date(),
        }

        // If client provided a userId, upsert into users collection (attach preferences to user)
        if (userId) {
            const usersCol = await getCollection('users')
            // cast filter to any to avoid strict _id type issues (project stores string ids in users)
            const res = await usersCol.updateOne(
                { _id: userId as any },
                { $set: { preferences: doc, 'metadata.updated_at': new Date() } },
                { upsert: true }
            )

            return NextResponse.json({ ok: true, upsertedId: (res as any).upsertedId?.toString() ?? null })
        }

        // otherwise insert into standalone preferences collection
        const col = await getCollection('preferences')
        const result = await col.insertOne(doc)

        return NextResponse.json({ ok: true, insertedId: result.insertedId.toString() })
    } catch (err: any) {
        console.error('Error saving preferences:', err)
        return NextResponse.json({ error: String(err?.message ?? err) }, { status: 500 })
    }
}
