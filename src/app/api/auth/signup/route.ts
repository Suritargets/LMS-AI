import { db } from '@/db'
import { users } from '@/db/schema'
import bcrypt from 'bcryptjs'
import { eq } from 'drizzle-orm'

export async function POST(req: Request) {
  const { naam, email, wachtwoord, bedrijfNaam } = await req.json()
  if (!naam || !email || !wachtwoord || !bedrijfNaam) {
    return Response.json({ error: 'Alle velden verplicht' }, { status: 400 })
  }
  const [bestaand] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (bestaand) {
    return Response.json({ error: 'E-mail al in gebruik' }, { status: 409 })
  }
  const hash = await bcrypt.hash(wachtwoord, 12)
  await db.insert(users).values({ naam, email, wachtwoordHash: hash, bedrijfNaam })
  return Response.json({ ok: true }, { status: 201 })
}
