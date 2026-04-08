import { db } from './index'
import { users } from './schema'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'

async function createAdmin() {
  const email = 'admin@admin.com'
  const wachtwoord = 'admin123'

  const [bestaand] = await db.select().from(users).where(eq(users.email, email)).limit(1)
  if (bestaand) {
    console.log('Admin bestaat al:', email)
    process.exit(0)
  }

  const hash = await bcrypt.hash(wachtwoord, 12)
  await db.insert(users).values({
    naam: 'Admin',
    email,
    wachtwoordHash: hash,
    bedrijfNaam: 'ST-EDU-APP',
    rol: 'admin',
  })

  console.log('Admin aangemaakt:', email)
  process.exit(0)
}

createAdmin().catch(console.error)
