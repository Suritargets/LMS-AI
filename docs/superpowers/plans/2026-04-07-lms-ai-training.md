# ST-EDU-APP LMS AI Training — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a fully functional Dutch LMS demo for "Professioneel gebruik van AI" with login, lessons, flashcards, AI quiz, exam, and printable certificate.

**Architecture:** Next.js 15 App Router with two route groups — `(auth)` for public pages and `(dashboard)` for protected content. Drizzle ORM connects to Neon Postgres. NextAuth v5 with JWT strategy handles auth. Remotion player is embedded client-side and synchronized with Web Speech API (nl-NL) for Dutch voice-over.

**Tech Stack:** Next.js 15, Drizzle ORM, Neon Postgres, NextAuth.js v5, shadcn/ui, Tailwind CSS, Remotion `@remotion/player`, Web Speech API, Anthropic Claude via Vercel AI Gateway, Vercel

**Spec:** `C:\Users\USER\.claude\plans\sharded-seeking-flamingo.md`

---

## File Map

```
D:/apps lab/LMS AI TRAINING/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx              ← login form
│   │   │   └── signup/page.tsx             ← signup form (+ bedrijfsnaam)
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx                  ← sidebar + topbar shell
│   │   │   ├── dashboard/page.tsx          ← voortgang overzicht
│   │   │   ├── les/[id]/page.tsx           ← video + docs tab
│   │   │   ├── flashcard/[id]/page.tsx     ← flip kaart sessie
│   │   │   ├── quiz/[id]/page.tsx          ← AI quiz spel
│   │   │   ├── examen/[id]/page.tsx        ← mock + officieel examen
│   │   │   └── resultaat/[id]/page.tsx     ← score + certificaat
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts ← NextAuth handler
│   │   │   ├── progress/route.ts           ← POST voltooiing
│   │   │   ├── quiz/genereer/route.ts      ← Claude AI generatie
│   │   │   └── examen/submit/route.ts      ← score + certificaat aanmaken
│   │   ├── globals.css
│   │   └── layout.tsx                      ← root layout
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppSidebar.tsx              ← shadcn sidebar-03
│   │   │   └── TopBar.tsx                  ← bedrijfsnaam + user menu
│   │   ├── les/
│   │   │   ├── RemotionPlayer.tsx          ← @remotion/player wrapper
│   │   │   └── DocumentatieTab.tsx         ← markdown renderer
│   │   ├── flashcard/
│   │   │   └── FlashcardDeck.tsx           ← flip + navigatie
│   │   ├── quiz/
│   │   │   └── QuizSpel.tsx                ← mc vragen + timer + score
│   │   ├── examen/
│   │   │   └── ExamenScherm.tsx            ← tijdslimiet + submit
│   │   └── resultaat/
│   │       └── Certificaat.tsx             ← printbaar certificaat
│   ├── db/
│   │   ├── schema.ts                       ← alle Drizzle tabellen
│   │   ├── index.ts                        ← Neon connection
│   │   └── seed.ts                         ← demo cursus + vragen
│   ├── lib/
│   │   ├── auth.ts                         ← NextAuth config (JWT, bcrypt)
│   │   ├── ai-quiz.ts                      ← Claude prompt + JSON parser
│   │   └── utils.ts                        ← cn(), score helpers
│   ├── types/
│   │   └── next-auth.d.ts                  ← NextAuth type extensions (bedrijfNaam)
│   └── remotion/
│       ├── Root.tsx                        ← Remotion registratie
│       └── compositions/
│           └── LesAnimatie.tsx             ← generieke NL animatie
├── middleware.ts                           ← JWT route guard /dashboard/*
├── drizzle.config.ts
├── next.config.ts
├── tailwind.config.ts
└── .env.local                             ← DATABASE_URL, NEXTAUTH_SECRET, etc.
```

---

## Task 1: Project Scaffold

**Files:**
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `src/app/globals.css`
- Create: `src/app/layout.tsx`
- Create: `src/lib/utils.ts`
- Create: `drizzle.config.ts`
- Create: `.env.local`

- [ ] **Step 1.1: Scaffold Next.js 15 project**

```bash
cd "D:/apps lab/LMS AI TRAINING"
npx create-next-app@latest . --typescript --tailwind --app --src-dir --no-git --import-alias "@/*"
```

Beantwoord alle prompts: TypeScript=yes, ESLint=yes, Tailwind=yes, src/=yes, App Router=yes, **Turbopack=NO** (Remotion is incompatibel met Turbopack), alias=@/*.

- [ ] **Step 1.2: Installeer core dependencies**

```bash
npm install drizzle-orm @neondatabase/serverless
npm install next-auth@beta
npm install bcryptjs
npm install @types/bcryptjs -D
npm install drizzle-kit -D
npm install @remotion/player remotion @remotion/bundler
npm install ai @ai-sdk/react @ai-sdk/gateway
npm install lucide-react
npm install nanoid
```

- [ ] **Step 1.2b: Update `next.config.ts` voor Remotion compatibiliteit**

Remotion vereist Webpack transpile config (niet Turbopack). Maak/vervang `next.config.ts`:

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  transpilePackages: ['remotion', '@remotion/player', '@remotion/bundler'],
}

export default nextConfig
```

- [ ] **Step 1.3: Installeer shadcn/ui**

```bash
npx shadcn@latest init
```

Kies: style=default, base color=slate, CSS variables=yes.

- [ ] **Step 1.4: Voeg shadcn componenten toe**

```bash
npx shadcn@latest add sidebar button card badge progress input label form tabs sheet avatar dropdown-menu separator scroll-area
```

- [ ] **Step 1.5: Controleer Tailwind versie en update kleuren**

`create-next-app` kan Tailwind v4 installeren. Controleer:
```bash
cat node_modules/tailwindcss/package.json | grep '"version"'
```

**Als Tailwind v3:** voeg toe aan `tailwind.config.ts` onder `theme.extend`:
```typescript
colors: {
  brand: { blue: '#60a5fa', green: '#4ade80', gray: '#6b7280' }
}
```

**Als Tailwind v4:** voeg toe aan `src/app/globals.css` (CSS-first config):
```css
@theme {
  --color-brand-blue: #60a5fa;
  --color-brand-green: #4ade80;
  --color-brand-gray: #6b7280;
}
```
Gebruik dan `text-[#60a5fa]` of CSS variabelen direct in components. Shadcn v4-stijlen zijn al geladen via `globals.css`.

- [ ] **Step 1.6: Update `src/app/globals.css` voor dark theme**

Vervang de `:root` CSS variabelen met dark slate theme (achtergrond `#0f172a`, card `#1e293b`).

- [ ] **Step 1.7: Maak `drizzle.config.ts`**

```typescript
import type { Config } from 'drizzle-kit'

export default {
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} satisfies Config
```

- [ ] **Step 1.8: Installeer dotenv-cli (nodig voor drizzle-kit)**

```bash
npm install dotenv-cli -D
```

Voeg toe aan `package.json` scripts:
```json
"db:push": "dotenv -e .env.local -- npx drizzle-kit push",
"db:studio": "dotenv -e .env.local -- npx drizzle-kit studio"
```

- [ ] **Step 1.9b: Maak `.env.local`**

```env
DATABASE_URL=
AUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
```

**Let op:** NextAuth v5 gebruikt `AUTH_SECRET` (niet `NEXTAUTH_SECRET`).
(DATABASE_URL wordt ingevuld na Neon setup in Task 2)

- [ ] **Step 1.9: Maak `src/lib/utils.ts`**

```typescript
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function berekenScorePct(correct: number, totaal: number): number {
  if (totaal === 0) return 0
  return Math.round((correct / totaal) * 100)
}

export function isGeslaagd(scorePct: number, drempel = 70): boolean {
  return scorePct >= drempel
}
```

- [ ] **Step 1.10: Test dat de dev server opstart**

```bash
npm run dev
```

Verwacht: server draait op http://localhost:3000, geen build errors.

- [ ] **Step 1.11: Commit**

```bash
git init
git add .
git commit -m "feat: project scaffold — Next.js 15, shadcn, Drizzle, deps"
```

---

## Task 2: Database Schema + Neon Connectie

**Files:**
- Create: `src/db/schema.ts`
- Create: `src/db/index.ts`

- [ ] **Step 2.1: Maak Neon project aan**

Ga naar https://neon.tech → nieuw project → kopieer de `postgresql://` connection string naar `.env.local` als `DATABASE_URL`.

- [ ] **Step 2.2: Maak `src/db/index.ts`**

```typescript
import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import * as schema from './schema'

const sql = neon(process.env.DATABASE_URL!)
export const db = drizzle(sql, { schema })
```

- [ ] **Step 2.3: Maak `src/db/schema.ts` — users + courses + modules**

```typescript
import { pgTable, text, integer, boolean, timestamp, pgEnum, uuid } from 'drizzle-orm/pg-core'

export const rolEnum = pgEnum('rol', ['student', 'admin'])
export const brancheEnum = pgEnum('branche', ['zorg', 'retail', 'logistiek', 'finance', 'hr'])
export const moduleTypeEnum = pgEnum('module_type', ['les', 'flashcard', 'quiz', 'mock_examen', 'examen'])
export const generatieStatusEnum = pgEnum('generatie_status', ['pending', 'voltooid', 'fout'])

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  naam: text('naam').notNull(),
  email: text('email').notNull().unique(),
  wachtwoordHash: text('wachtwoord_hash').notNull(),
  bedrijfNaam: text('bedrijf_naam').notNull(),
  rol: rolEnum('rol').default('student').notNull(),
  aangemaaktOp: timestamp('aangemaakt_op').defaultNow().notNull(),
})

export const courses = pgTable('courses', {
  id: uuid('id').defaultRandom().primaryKey(),
  titel: text('titel').notNull(),
  beschrijving: text('beschrijving').notNull(),
  branche: brancheEnum('branche').notNull(),
  gepubliceerd: boolean('gepubliceerd').default(true).notNull(),
})

export const modules = pgTable('modules', {
  id: uuid('id').defaultRandom().primaryKey(),
  courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  volgorde: integer('volgorde').notNull(),
  titel: text('titel').notNull(),
  type: moduleTypeEnum('type').notNull(),
  maxPogingen: integer('max_pogingen'),
})
```

- [ ] **Step 2.4: Voeg lessons, flashcards, questions, antwoorden toe aan `schema.ts`**

```typescript
export const lessons = pgTable('lessons', {
  id: uuid('id').defaultRandom().primaryKey(),
  moduleId: uuid('module_id').notNull().references(() => modules.id, { onDelete: 'cascade' }),
  videoScript: text('video_script').notNull(), // JSON: [{tekst, startFrame, duurFrames}]
  documentatieMd: text('documentatie_md').notNull(),
  duurSec: integer('duur_sec').notNull(),
})

export const flashcards = pgTable('flashcards', {
  id: uuid('id').defaultRandom().primaryKey(),
  moduleId: uuid('module_id').notNull().references(() => modules.id, { onDelete: 'cascade' }),
  voorkant: text('voorkant').notNull(),
  achterkant: text('achterkant').notNull(),
  volgorde: integer('volgorde').notNull(),
})

export const questions = pgTable('questions', {
  id: uuid('id').defaultRandom().primaryKey(),
  moduleId: uuid('module_id').notNull().references(() => modules.id, { onDelete: 'cascade' }),
  vraagTekst: text('vraag_tekst').notNull(),
  type: text('type').notNull().default('mc'), // 'mc' | 'waar_onwaar'
  aiGegenereerd: boolean('ai_gegenereerd').default(false).notNull(),
  generatieStatus: generatieStatusEnum('generatie_status').default('voltooid').notNull(),
})

export const antwoorden = pgTable('antwoorden', {
  id: uuid('id').defaultRandom().primaryKey(),
  questionId: uuid('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  tekst: text('tekst').notNull(),
  isCorrect: boolean('is_correct').default(false).notNull(),
})
```

- [ ] **Step 2.5: Voeg progress en certificaten toe aan `schema.ts`**

```typescript
export const progress = pgTable('progress', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  moduleId: uuid('module_id').notNull().references(() => modules.id, { onDelete: 'cascade' }),
  voltooid: boolean('voltooid').default(false).notNull(),
  score: integer('score').default(0).notNull(),
  pogingen: integer('pogingen').default(0).notNull(),
  bijgewerktOp: timestamp('bijgewerkt_op').defaultNow().notNull(),
})

export const certificaten = pgTable('certificaten', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  courseId: uuid('course_id').notNull().references(() => courses.id, { onDelete: 'cascade' }),
  behaaldOp: timestamp('behaald_op').defaultNow().notNull(),
  scorePct: integer('score_pct').notNull(),
  uniekeCode: text('unieke_code').notNull().unique(),
})
```

- [ ] **Step 2.6: Push schema naar Neon**

```bash
npm run db:push
```

(`db:push` = `dotenv -e .env.local -- npx drizzle-kit push` — laadt automatisch `.env.local`)
Verwacht: alle tabellen aangemaakt in Neon, geen errors.

- [ ] **Step 2.7: Test connectie**

Maak tijdelijk `src/app/api/test-db/route.ts`:
```typescript
import { db } from '@/db'
import { courses } from '@/db/schema'

export async function GET() {
  const result = await db.select().from(courses)
  return Response.json({ ok: true, count: result.length })
}
```

Bezoek http://localhost:3000/api/test-db → verwacht `{"ok":true,"count":0}`. Verwijder daarna de test route.

- [ ] **Step 2.8: Commit**

```bash
git add .
git commit -m "feat: database schema + Neon connection"
```

---

## Task 3: Auth — Login, Signup, Middleware

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/signup/page.tsx`
- Create: `middleware.ts`
- Create: `src/app/(auth)/layout.tsx`

- [ ] **Step 3.1: Genereer AUTH_SECRET**

```bash
openssl rand -base64 32
```

Kopieer de uitvoer naar `.env.local` als `AUTH_SECRET` (NextAuth v5 leest `AUTH_SECRET`, niet `NEXTAUTH_SECRET`).

- [ ] **Step 3.2: Maak `src/lib/auth.ts`**

```typescript
import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email: { label: 'E-mail', type: 'email' },
        password: { label: 'Wachtwoord', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, credentials.email as string))
          .limit(1)
        if (!user) return null
        const geldig = await bcrypt.compare(
          credentials.password as string,
          user.wachtwoordHash
        )
        if (!geldig) return null
        return {
          id: user.id,
          name: user.naam,
          email: user.email,
          bedrijfNaam: user.bedrijfNaam,
        }
      },
    }),
  ],
  session: { strategy: 'jwt' },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.bedrijfNaam = (user as any).bedrijfNaam
      }
      return token
    },
    session({ session, token }) {
      session.user.id = token.id as string
      session.user.bedrijfNaam = token.bedrijfNaam as string
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
```

- [ ] **Step 3.3: Extend NextAuth types in `src/types/next-auth.d.ts`**

```typescript
import 'next-auth'

declare module 'next-auth' {
  interface User {
    bedrijfNaam?: string
  }
  interface Session {
    user: {
      id: string
      bedrijfNaam: string
    } & DefaultSession['user']
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id?: string
    bedrijfNaam?: string
  }
}
```

- [ ] **Step 3.4: Maak `src/app/api/auth/[...nextauth]/route.ts`**

```typescript
import { handlers } from '@/lib/auth'
export const { GET, POST } = handlers
```

- [ ] **Step 3.5: Maak signup API route `src/app/api/auth/signup/route.ts`**

```typescript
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
```

- [ ] **Step 3.6: Maak `middleware.ts`**

```typescript
import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const isDashboard = req.nextUrl.pathname.startsWith('/dashboard')
  const isLearn = ['/les/', '/flashcard/', '/quiz/', '/examen/', '/resultaat/'].some(
    (p) => req.nextUrl.pathname.startsWith(p)
  )
  if ((isDashboard || isLearn) && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
  return NextResponse.next()
})

export const config = {
  matcher: ['/dashboard/:path*', '/les/:path*', '/flashcard/:path*', '/quiz/:path*', '/examen/:path*', '/resultaat/:path*'],
}
```

- [ ] **Step 3.7: Maak `src/app/(auth)/layout.tsx`**

```typescript
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="w-full max-w-md">{children}</div>
    </div>
  )
}
```

- [ ] **Step 3.8: Maak `src/app/(auth)/login/page.tsx`**

```typescript
'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const result = await signIn('credentials', {
      email, password, redirect: false,
    })
    setLoading(false)
    if (result?.error) {
      setError('Onjuist e-mailadres of wachtwoord.')
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader>
        <div className="text-blue-400 text-2xl font-bold text-center mb-2">ST-EDU-APP</div>
        <CardTitle className="text-white text-center">Inloggen</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email" className="text-gray-300">E-mailadres</Label>
            <Input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white" required />
          </div>
          <div>
            <Label htmlFor="password" className="text-gray-300">Wachtwoord</Label>
            <Input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)}
              className="bg-slate-800 border-slate-600 text-white" required />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500">
            {loading ? 'Bezig...' : 'Inloggen'}
          </Button>
          <p className="text-gray-400 text-sm text-center">
            Nog geen account? <a href="/signup" className="text-blue-400 hover:underline">Registreren</a>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 3.9: Maak `src/app/(auth)/signup/page.tsx`**

```typescript
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export default function SignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({ naam: '', email: '', wachtwoord: '', bedrijfNaam: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.naam || !form.email || !form.wachtwoord || !form.bedrijfNaam) {
      setError('Alle velden zijn verplicht.')
      return
    }
    setLoading(true)
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setLoading(false)
    if (!res.ok) {
      const data = await res.json()
      setError(data.error || 'Registratie mislukt.')
    } else {
      router.push('/login?registered=1')
    }
  }

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader>
        <div className="text-blue-400 text-2xl font-bold text-center mb-2">ST-EDU-APP</div>
        <CardTitle className="text-white text-center">Account aanmaken</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {(['naam', 'email', 'bedrijfNaam', 'wachtwoord'] as const).map((field) => (
            <div key={field}>
              <Label htmlFor={field} className="text-gray-300 capitalize">
                {field === 'bedrijfNaam' ? 'Bedrijfsnaam' : field === 'naam' ? 'Volledige naam' : field}
              </Label>
              <Input id={field} type={field === 'wachtwoord' ? 'password' : field === 'email' ? 'email' : 'text'}
                value={form[field]} onChange={update(field)}
                className="bg-slate-800 border-slate-600 text-white" required />
            </div>
          ))}
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500">
            {loading ? 'Bezig...' : 'Registreren'}
          </Button>
          <p className="text-gray-400 text-sm text-center">
            Al een account? <a href="/login" className="text-blue-400 hover:underline">Inloggen</a>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 3.10: Test auth flow**

1. Ga naar http://localhost:3000/dashboard → verwacht redirect naar /login
2. Maak account aan via /signup
3. Log in via /login → verwacht redirect naar /dashboard (404 OK want pagina bestaat nog niet)

- [ ] **Step 3.11: Commit**

```bash
git add .
git commit -m "feat: auth — NextAuth v5 JWT, login, signup, middleware"
```

---

## Task 4: Dashboard Layout — Sidebar + TopBar

**Files:**
- Create: `src/components/layout/AppSidebar.tsx`
- Create: `src/components/layout/TopBar.tsx`
- Create: `src/app/(dashboard)/layout.tsx`
- Create: `src/app/(dashboard)/dashboard/page.tsx`

- [ ] **Step 4.1: Maak `src/components/layout/AppSidebar.tsx`**

Gebruik shadcn `Sidebar`, `SidebarContent`, `SidebarGroup`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`. Structuur:

```
ST-EDU-APP (logo tekst, brand-blue)
──────────────────────────────────
▼ AI Training NL
   Modules (dynamisch vanuit props)
──────────────────────────────────
Voortgang: X% (Progress bar, brand-green)
──────────────────────────────────
[gebruiker avatar + naam + uitloggen]
```

Props: `modules: { id: string, titel: string, type: string, voltooid: boolean }[]`, `voortgangPct: number`

Voltooide modules tonen met groen vinkje. Active module gehighlight in brand-blue.

- [ ] **Step 4.2: Maak `src/components/layout/TopBar.tsx`**

TopBar met:
- Links: hamburger menu (toggle sidebar op mobiel via `useSidebar()`)
- Midden: paginatitel (via props)
- Rechts: bedrijfsnaam badge + gebruikersnaam dropdown (Uitloggen knop → `signOut()`)

```typescript
'use client'
import { signOut } from 'next-auth/react'
// ... shadcn DropdownMenu
```

- [ ] **Step 4.3: Maak `src/app/(dashboard)/layout.tsx`**

```typescript
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/db'
import { modules, progress } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/components/layout/AppSidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect('/login')

  // Haal modules + progress op voor de eerste course (demo: 1 course)
  const alleModules = await db.select().from(modules).orderBy(modules.volgorde)
  const alleProgress = await db.select().from(progress).where(eq(progress.userId, session.user.id))

  const modulesMetStatus = alleModules.map(m => ({
    ...m,
    voltooid: alleProgress.find(p => p.moduleId === m.id)?.voltooid ?? false,
  }))
  const voortgangPct = alleModules.length
    ? Math.round((modulesMetStatus.filter(m => m.voltooid).length / alleModules.length) * 100)
    : 0

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-950">
        <AppSidebar modules={modulesMetStatus} voortgangPct={voortgangPct} session={session} />
        <main className="flex-1 flex flex-col">
          {children}
        </main>
      </div>
    </SidebarProvider>
  )
}
```

- [ ] **Step 4.4: Maak `src/app/(dashboard)/dashboard/page.tsx`**

Dashboard overzichtspagina:
- Welkomstbericht: "Welkom terug, [naam]!"
- Card per module met status (niet gestart grijs, bezig blauw, voltooid groen)
- Klikbaar → navigeert naar juiste route (`/les/[id]`, `/flashcard/[id]`, etc.)
- Voortgangsbalk bovenaan

- [ ] **Step 4.5: Test dashboard layout**

Log in → verwacht: sidebar zichtbaar, collapsible werkt, dark theme correct, ST-EDU-APP kleuren aanwezig.

- [ ] **Step 4.6: Commit**

```bash
git add .
git commit -m "feat: dashboard layout — collapsible sidebar, topbar, voortgang"
```

---

## Task 5: Seed Data

**Files:**
- Create: `src/db/seed.ts`
- Create: `src/db/seed-questions.ts`

- [ ] **Step 5.1: Maak `src/db/seed-questions.ts` — fallback vragen**

10 hardcoded multiple-choice vragen over AI in Nederlandse context. Elke vraag heeft 4 antwoorden waarvan 1 correct.

```typescript
export const seedVragen = [
  {
    vraagTekst: 'Wat is de afkorting LLM in de context van AI?',
    antwoorden: [
      { tekst: 'Large Language Model', isCorrect: true },
      { tekst: 'Limited Learning Machine', isCorrect: false },
      { tekst: 'Logical Logic Module', isCorrect: false },
      { tekst: 'Linear Learning Method', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Wat is "prompt engineering"?',
    antwoorden: [
      { tekst: 'Het ontwerpen van instructies om gewenste uitvoer van een AI te krijgen', isCorrect: true },
      { tekst: 'Het programmeren van een AI-model van nul af aan', isCorrect: false },
      { tekst: 'Het repareren van fouten in AI-code', isCorrect: false },
      { tekst: 'Het optimaliseren van serverinfrastructuur voor AI', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Wat betekent "hallucination" bij AI-taalmodellen?',
    antwoorden: [
      { tekst: 'Het model genereert zelfverzekerd onjuiste informatie', isCorrect: true },
      { tekst: 'Het model weigert een vraag te beantwoorden', isCorrect: false },
      { tekst: 'Het model produceert visuele afbeeldingen', isCorrect: false },
      { tekst: 'Het model herhaalt dezelfde zin meerdere keren', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Wat staat RAG voor in AI-context?',
    antwoorden: [
      { tekst: 'Retrieval-Augmented Generation', isCorrect: true },
      { tekst: 'Recursive Algorithm Generation', isCorrect: false },
      { tekst: 'Real-time Automated Guidance', isCorrect: false },
      { tekst: 'Ranked Answer Grouping', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Welke Nederlandse branche gebruikt AI het meest voor fraudedetectie?',
    antwoorden: [
      { tekst: 'Finance en bankwezen', isCorrect: true },
      { tekst: 'Horeca', isCorrect: false },
      { tekst: 'Landbouw', isCorrect: false },
      { tekst: 'Bouw', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Wat is een "token" in de context van taalmodellen?',
    antwoorden: [
      { tekst: 'Een eenheid van tekst die het model verwerkt (gemiddeld ~4 tekens)', isCorrect: true },
      { tekst: 'Een inlogcode voor een AI-platform', isCorrect: false },
      { tekst: 'Een betaalmiddel voor AI-diensten', isCorrect: false },
      { tekst: 'Een type neurale netwerklaag', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Wat is het verschil tussen "fine-tuning" en "prompt engineering"?',
    antwoorden: [
      { tekst: 'Fine-tuning past het model aan op nieuwe data; prompt engineering stuurt het gedrag via instructies', isCorrect: true },
      { tekst: 'Ze zijn hetzelfde, alleen anders gespeld', isCorrect: false },
      { tekst: 'Fine-tuning is sneller dan prompt engineering', isCorrect: false },
      { tekst: 'Prompt engineering vereist meer rekenkracht', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Welke AI-toepassing wordt het meest gebruikt in Nederlandse ziekenhuizen?',
    antwoorden: [
      { tekst: 'Medische beeldanalyse en diagnostische ondersteuning', isCorrect: true },
      { tekst: 'Automatische chirurgie', isCorrect: false },
      { tekst: 'Receptie en ontvangst van patiënten', isCorrect: false },
      { tekst: 'Schoonmaakrobots', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Wat is een "zero-shot" aanpak bij AI?',
    antwoorden: [
      { tekst: 'Een taak uitvoeren zonder voorbeelden in de prompt', isCorrect: true },
      { tekst: 'Een model trainen zonder enige data', isCorrect: false },
      { tekst: 'Een AI die nooit fouten maakt', isCorrect: false },
      { tekst: 'Een model met nul parameters', isCorrect: false },
    ],
  },
  {
    vraagTekst: 'Wat is de AVG en waarom is het relevant voor AI in Nederland?',
    antwoorden: [
      { tekst: 'Algemene Verordening Gegevensbescherming — regelt hoe persoonsdata verwerkt mag worden, ook door AI', isCorrect: true },
      { tekst: 'Automatische Verificatie van Gegevens — een AI-keurmerk', isCorrect: false },
      { tekst: 'Algemene Veiligheidsgids — een handleiding voor AI-gebruik', isCorrect: false },
      { tekst: 'Advies voor Gevorderde Gebruikers — een certificaat voor AI-specialisten', isCorrect: false },
    ],
  },
]
```

- [ ] **Step 5.2: Maak `src/db/seed.ts` — demo cursus**

```typescript
import { db } from './index'
import { courses, modules, lessons, flashcards, questions, antwoorden } from './schema'
import { seedVragen } from './seed-questions'

async function seed() {
  // 1. Cursus
  const [course] = await db.insert(courses).values({
    titel: 'AI in de Praktijk voor Nederlandse Bedrijven',
    beschrijving: 'Leer hoe AI ingezet wordt in de Nederlandse zakelijke markt.',
    branche: 'finance',
    gepubliceerd: true,
  }).returning()

  // 2. Module: Les
  const [lesModule] = await db.insert(modules).values({
    courseId: course.id, volgorde: 1, titel: 'Wat is AI?', type: 'les',
  }).returning()

  // Video script segments (fps=30, totaal ~90sec = 2700 frames)
  const segmenten = [
    { tekst: 'Welkom bij deze les over Artificial Intelligence.', startFrame: 0, duurFrames: 90 },
    { tekst: 'AI staat voor Artificial Intelligence, ofwel kunstmatige intelligentie.', startFrame: 90, duurFrames: 120 },
    { tekst: 'In deze les leer je hoe bedrijven AI inzetten voor betere resultaten.', startFrame: 210, duurFrames: 120 },
    { tekst: 'We behandelen de basisconcepten: Machine Learning, LLMs en Prompt Engineering.', startFrame: 330, duurFrames: 150 },
    { tekst: 'Aan het einde van deze module kun je een quiz maken om je kennis te testen.', startFrame: 480, duurFrames: 120 },
  ]
  const totalFrames = 600
  const duurSec = Math.ceil(totalFrames / 30)

  await db.insert(lessons).values({
    moduleId: lesModule.id,
    videoScript: JSON.stringify(segmenten),
    documentatieMd: `# Wat is AI?\n\n## Inleiding\nArtificial Intelligence (AI) is...\n\n## Kernconcepten\n- **Machine Learning**: ...\n- **LLM**: Large Language Model\n- **Prompt Engineering**: ...`,
    duurSec,
  })

  // 3. Module: Flashcards
  const [fcModule] = await db.insert(modules).values({
    courseId: course.id, volgorde: 2, titel: 'Flashcards: AI Begrippen', type: 'flashcard',
  }).returning()

  const kaarten = [
    { voorkant: 'LLM', achterkant: 'Large Language Model — een AI-model getraind op grote hoeveelheden tekst.' },
    { voorkant: 'Prompt Engineering', achterkant: 'Het ontwerpen van instructies voor AI-modellen om gewenste uitvoer te krijgen.' },
    { voorkant: 'RAG', achterkant: 'Retrieval-Augmented Generation — AI gecombineerd met externe kennisbases.' },
    { voorkant: 'Fine-tuning', achterkant: 'Het aanpassen van een AI-model op domeinspecifieke data.' },
    { voorkant: 'Token', achterkant: 'Eenheid van tekst die AI-modellen verwerken (±4 tekens).' },
    { voorkant: 'Hallucination', achterkant: 'Wanneer een AI-model zelfverzekerd onjuiste informatie genereert.' },
    { voorkant: 'Zero-shot', achterkant: 'AI-taak uitvoeren zonder voorbeelden in de prompt.' },
    { voorkant: 'Embeddings', achterkant: 'Numerieke representaties van tekst voor semantisch zoeken.' },
    { voorkant: 'Inferentie', achterkant: 'Het uitvoeren van een AI-model om voorspellingen te genereren.' },
    { voorkant: 'Copilot', achterkant: 'AI-assistent geïntegreerd in een werkstroom of applicatie.' },
  ]
  for (let i = 0; i < kaarten.length; i++) {
    await db.insert(flashcards).values({ moduleId: fcModule.id, ...kaarten[i], volgorde: i + 1 })
  }

  // 4. Module: Quiz
  const [quizModule] = await db.insert(modules).values({
    courseId: course.id, volgorde: 3, titel: 'Quiz: AI Kennis', type: 'quiz',
  }).returning()

  // Seed fallback vragen
  for (const vr of seedVragen) {
    const [q] = await db.insert(questions).values({
      moduleId: quizModule.id,
      vraagTekst: vr.vraagTekst,
      type: 'mc',
      aiGegenereerd: false,
      generatieStatus: 'voltooid',
    }).returning()
    for (const ant of vr.antwoorden) {
      await db.insert(antwoorden).values({ questionId: q.id, ...ant })
    }
  }

  // 5. Module: Mock Examen
  const [mockModule] = await db.insert(modules).values({
    courseId: course.id, volgorde: 4, titel: 'Mock Examen', type: 'mock_examen',
  }).returning()

  // 6. Module: Officieel Examen
  const [examModule] = await db.insert(modules).values({
    courseId: course.id, volgorde: 5, titel: 'Officieel Examen', type: 'examen', maxPogingen: 3,
  }).returning()

  // Mock + Examen delen dezelfde vragenset als quiz (kopieer vragen)
  // Dit zorgt dat de examen submit route vragen kan ophalen voor deze modules
  for (const vr of seedVragen) {
    for (const targetModuleId of [mockModule.id, examModule.id]) {
      const [q] = await db.insert(questions).values({
        moduleId: targetModuleId,
        vraagTekst: vr.vraagTekst,
        type: 'mc',
        aiGegenereerd: false,
        generatieStatus: 'voltooid',
      }).returning()
      for (const ant of vr.antwoorden) {
        await db.insert(antwoorden).values({ questionId: q.id, ...ant })
      }
    }
  }

  console.log('Seed voltooid!')
  process.exit(0)
}

seed().catch(console.error)
```

- [ ] **Step 5.3: Voeg seed script toe aan `package.json`**

```json
"scripts": {
  "seed": "tsx src/db/seed.ts"
}
```

Installeer tsx: `npm install tsx -D`

- [ ] **Step 5.4: Voer seed uit**

```bash
npm run seed
```

Verwacht: "Seed voltooid!" in terminal, tabellen gevuld in Neon.

- [ ] **Step 5.5: Verifieer seed in dashboard**

Herstart dev server → open dashboard → module cards zichtbaar met correcte titels en statussen.

- [ ] **Step 5.6: Commit**

```bash
git add .
git commit -m "feat: seed data — demo cursus AI in de Praktijk"
```

---

## Task 6: Les Pagina — Remotion + Web Speech API

**Files:**
- Create: `src/remotion/Root.tsx`
- Create: `src/remotion/compositions/LesAnimatie.tsx`
- Create: `src/components/les/RemotionPlayer.tsx`
- Create: `src/components/les/DocumentatieTab.tsx`
- Create: `src/app/(dashboard)/les/[id]/page.tsx`
- Create: `src/app/api/progress/route.ts`

- [ ] **Step 6.1: Maak Remotion compositie `src/remotion/compositions/LesAnimatie.tsx`**

```typescript
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion'

interface Segment { tekst: string; startFrame: number; duurFrames: number }

interface Props {
  segmenten: Segment[]
  titel: string
}

export const LesAnimatie: React.FC<Props> = ({ segmenten, titel }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const actiefSegment = segmenten.findLast(s => frame >= s.startFrame)

  // Animeer tekst opacity per segment
  const opacity = actiefSegment
    ? interpolate(
        frame - actiefSegment.startFrame,
        [0, 15, actiefSegment.duurFrames - 15, actiefSegment.duurFrames],
        [0, 1, 1, 0],
        { extrapolateRight: 'clamp' }
      )
    : 0

  return (
    <AbsoluteFill className="bg-slate-900 flex flex-col items-center justify-center p-16">
      {/* Achtergrond decoratie */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-green-900/10" />

      {/* Titel */}
      <div className="text-blue-400 text-2xl font-bold mb-8 z-10">{titel}</div>

      {/* Actieve tekst */}
      {actiefSegment && (
        <div
          className="text-white text-4xl font-semibold text-center max-w-3xl z-10 leading-relaxed"
          style={{ opacity }}
        >
          {actiefSegment.tekst}
        </div>
      )}

      {/* Frame indicator (debug) */}
      <div className="absolute bottom-8 right-8 text-gray-600 text-sm">
        {Math.floor(frame / fps)}s
      </div>
    </AbsoluteFill>
  )
}
```

- [ ] **Step 6.2: Maak `src/remotion/Root.tsx`**

```typescript
import { Composition } from 'remotion'
import { LesAnimatie } from './compositions/LesAnimatie'

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="LesAnimatie"
      component={LesAnimatie}
      durationInFrames={600}
      fps={30}
      width={1280}
      height={720}
      defaultProps={{ segmenten: [], titel: 'Les' }}
    />
  </>
)
```

- [ ] **Step 6.3: Maak `src/components/les/RemotionPlayer.tsx` (client component)**

```typescript
'use client'
import { Player, type PlayerRef } from '@remotion/player'
import { LesAnimatie } from '@/remotion/compositions/LesAnimatie'
import { useEffect, useRef, useCallback } from 'react'

interface Segment { tekst: string; startFrame: number; duurFrames: number }

interface Props {
  segmenten: Segment[]
  titel: string
  duurSec: number
  onEinde: () => void
}

export function RemotionPlayer({ segmenten, titel, duurSec, onEinde }: Props) {
  const playerRef = useRef<PlayerRef>(null)
  const spraakRef = useRef<SpeechSynthesisUtterance | null>(null)
  const actiefSegmentRef = useRef<number>(-1)

  const spreekSegment = useCallback((segment: Segment) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return
    window.speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(segment.tekst)
    utt.lang = 'nl-NL'
    utt.rate = 0.95
    window.speechSynthesis.speak(utt)
    spraakRef.current = utt
  }, [])

  useEffect(() => {
    const player = playerRef.current
    if (!player) return

    const onTimeUpdate = () => {
      const frame = player.getCurrentFrame()
      const segmentIndex = segmenten.findLastIndex(s => frame >= s.startFrame)
      if (segmentIndex !== actiefSegmentRef.current && segmentIndex >= 0) {
        actiefSegmentRef.current = segmentIndex
        spreekSegment(segmenten[segmentIndex])
      }
    }

    const onEnded = () => {
      window.speechSynthesis?.cancel()
      onEinde()
    }

    player.addEventListener('timeupdate', onTimeUpdate)
    player.addEventListener('ended', onEnded)

    return () => {
      player.removeEventListener('timeupdate', onTimeUpdate)
      player.removeEventListener('ended', onEnded)
      window.speechSynthesis?.cancel()
    }
  }, [segmenten, spreekSegment, onEinde])

  return (
    <div className="rounded-xl overflow-hidden border border-slate-700">
      <Player
        ref={playerRef}
        component={LesAnimatie}
        inputProps={{ segmenten, titel }}
        durationInFrames={duurSec * 30}
        fps={30}
        style={{ width: '100%', aspectRatio: '16/9' }}
        controls
      />
    </div>
  )
}
```

- [ ] **Step 6.4: Installeer AI Elements en maak `src/components/les/DocumentatieTab.tsx`**

Installeer AI Elements voor veilige markdown rendering van AI-inhoud:
```bash
npx ai-elements@latest
```

```typescript
import { MessageResponse } from '@/components/ai-elements/message'

export function DocumentatieTab({ markdown }: { markdown: string }) {
  return (
    <div className="p-6">
      <MessageResponse>{markdown}</MessageResponse>
    </div>
  )
}
```

- [ ] **Step 6.5: Maak progress API `src/app/api/progress/route.ts`**

```typescript
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { progress } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return Response.json({ error: 'Niet ingelogd' }, { status: 401 })

  const { moduleId, voltooid, score } = await req.json()

  // Upsert: update als bestaat, anders insert
  const [bestaand] = await db
    .select()
    .from(progress)
    .where(and(eq(progress.userId, session.user.id), eq(progress.moduleId, moduleId)))
    .limit(1)

  if (bestaand) {
    await db
      .update(progress)
      .set({ voltooid: voltooid ?? bestaand.voltooid, score: score ?? bestaand.score, bijgewerktOp: new Date() })
      .where(eq(progress.id, bestaand.id))
  } else {
    await db.insert(progress).values({
      userId: session.user.id,
      moduleId,
      voltooid: voltooid ?? false,
      score: score ?? 0,
      pogingen: 0,
    })
  }

  return Response.json({ ok: true })
}
```

- [ ] **Step 6.6: Maak `src/app/(dashboard)/les/[id]/page.tsx`**

Server component dat `lesson` + `module` ophaalt uit DB op basis van `moduleId` (params.id is module id). Geeft `RemotionPlayer` + Tabs (Video / Documentatie). Na video einde → POST `/api/progress` met `voltooid: true` → knop "Volgende →".

- [ ] **Step 6.7: Test les pagina**

Navigeer via dashboard naar les → video speelt → NL spraak hoorbaar → documentatie tab werkt → voltooiing werkt.

- [ ] **Step 6.8: Commit**

```bash
git add .
git commit -m "feat: les pagina — Remotion player + Web Speech API NL sync"
```

---

## Task 7: Flashcard Pagina

**Files:**
- Create: `src/components/flashcard/FlashcardDeck.tsx`
- Create: `src/app/(dashboard)/flashcard/[id]/page.tsx`

- [ ] **Step 7.1: Maak `src/components/flashcard/FlashcardDeck.tsx` (client)**

```typescript
'use client'
import { useState, useCallback } from 'react'

interface Kaart { id: string; voorkant: string; achterkant: string }

interface Props {
  kaarten: Kaart[]
  moduleId: string
  onVoltooid: () => void
}

export function FlashcardDeck({ kaarten, moduleId, onVoltooid }: Props) {
  const [index, setIndex] = useState(0)
  const [omgedraaid, setOmgedraaid] = useState(false)
  const [gezien, setGezien] = useState<Set<string>>(new Set())

  const huidigeKaart = kaarten[index]

  const draaiOm = () => setOmgedraaid(v => !v)

  const volgende = useCallback(() => {
    const nieuweGezien = new Set(gezien).add(huidigeKaart.id)
    setGezien(nieuweGezien)
    setOmgedraaid(false)
    if (index < kaarten.length - 1) {
      setIndex(i => i + 1)
    } else if (nieuweGezien.size === kaarten.length) {
      onVoltooid()
    }
  }, [gezien, huidigeKaart, index, kaarten.length, onVoltooid])

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Voortgang */}
      <div className="text-gray-400">{index + 1} / {kaarten.length}</div>

      {/* Kaart met flip animatie */}
      <div
        className="w-full max-w-xl h-64 cursor-pointer"
        onClick={draaiOm}
        style={{ perspective: '1000px' }}
      >
        <div
          className="relative w-full h-full transition-transform duration-500"
          style={{ transformStyle: 'preserve-3d', transform: omgedraaid ? 'rotateY(180deg)' : '' }}
        >
          {/* Voorkant */}
          <div className="absolute inset-0 bg-slate-800 border border-slate-700 rounded-2xl flex items-center justify-center p-8 backface-hidden">
            <p className="text-2xl font-bold text-blue-400 text-center">{huidigeKaart.voorkant}</p>
          </div>
          {/* Achterkant */}
          <div
            className="absolute inset-0 bg-slate-800 border border-green-400/30 rounded-2xl flex items-center justify-center p-8"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <p className="text-lg text-white text-center">{huidigeKaart.achterkant}</p>
          </div>
        </div>
      </div>

      <p className="text-gray-500 text-sm">Klik op de kaart om te draaien</p>

      {/* Navigatie */}
      <div className="flex gap-4">
        <button onClick={() => { setIndex(i => Math.max(0, i - 1)); setOmgedraaid(false) }}
          className="px-4 py-2 bg-slate-800 rounded-lg text-gray-300 hover:bg-slate-700">
          ← Vorige
        </button>
        <button onClick={volgende}
          className="px-6 py-2 bg-blue-600 rounded-lg text-white hover:bg-blue-500">
          {index < kaarten.length - 1 ? 'Volgende →' : 'Afronden ✓'}
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 7.2: Maak `src/app/(dashboard)/flashcard/[id]/page.tsx`**

Server component: haal flashcards op voor module id. Render `FlashcardDeck` met `onVoltooid` die POST naar `/api/progress` stuurt + redirect naar `/dashboard`.

- [ ] **Step 7.3: Test flashcard sessie**

Navigeer → kaarten zichtbaar → flip werkt → na laatste kaart → progress gemarkeerd als voltooid.

- [ ] **Step 7.4: Commit**

```bash
git add .
git commit -m "feat: flashcard pagina — flip animatie + sessie voltooiing"
```

---

## Task 8: Quiz Pagina — AI Generatie + Spel UI

**Files:**
- Create: `src/lib/ai-quiz.ts`
- Create: `src/app/api/quiz/genereer/route.ts`
- Create: `src/components/quiz/QuizSpel.tsx`
- Create: `src/app/(dashboard)/quiz/[id]/page.tsx`

- [ ] **Step 8.1: Configureer AI Gateway authenticatie (OIDC aanbevolen)**

**OIDC (aanbevolen, geen handmatige keys)**
```bash
vercel link       # koppel aan Vercel project
vercel env pull   # provisioned automatisch VERCEL_OIDC_TOKEN in .env.local
```
`@ai-sdk/gateway` leest `VERCEL_OIDC_TOKEN` automatisch. Geen handmatige sleutels nodig.

- [ ] **Step 8.2: Maak `src/lib/ai-quiz.ts`**

```typescript
import { generateText } from 'ai'

interface GenereerResult {
  vragen: { vraag: string; antwoorden: { tekst: string; correct: boolean }[] }[]
}

export async function genereerQuizVragen(
  lesMateriaal: string,
  branche: string,
  aantalVragen = 10
): Promise<GenereerResult> {
  const { text } = await generateText({
    model: 'anthropic/claude-haiku-4.5',
    prompt: `Je bent een Nederlandse onderwijsexpert in de ${branche} branche.
Genereer ${aantalVragen} multiple-choice vragen over het volgende lesmateriaal.
Elke vraag heeft 4 antwoorden, waarvan precies 1 correct is.
Schrijf alle vragen en antwoorden in het Nederlands.

Lesmateriaal:
${lesMateriaal}

Geef ALLEEN een geldig JSON array terug, geen uitleg:
[
  {
    "vraag": "...",
    "antwoorden": [
      {"tekst": "...", "correct": true},
      {"tekst": "...", "correct": false},
      {"tekst": "...", "correct": false},
      {"tekst": "...", "correct": false}
    ]
  }
]`,
  })

  try {
    const parsed = JSON.parse(text.trim().replace(/^```json\n?/, '').replace(/\n?```$/, ''))
    return { vragen: parsed }
  } catch {
    throw new Error('AI response kon niet geparsed worden')
  }
}
```

- [ ] **Step 8.3: Maak `src/app/api/quiz/genereer/route.ts`**

```typescript
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { questions, antwoorden, lessons, modules } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { genereerQuizVragen } from '@/lib/ai-quiz'
import { seedVragen } from '@/db/seed-questions'

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return Response.json({ error: 'Niet ingelogd' }, { status: 401 })

  const { moduleId } = await req.json()

  // Check of vragen al bestaan
  const bestaandeVragen = await db.select().from(questions).where(eq(questions.moduleId, moduleId))
  if (bestaandeVragen.length > 0) {
    return Response.json({ ok: true, aangemaakt: false })
  }

  // Haal lesmateriaal op (eerste les van dezelfde course)
  const [module] = await db.select().from(modules).where(eq(modules.id, moduleId)).limit(1)
  const lesModules = await db.select().from(modules)
    .where(eq(modules.courseId, module.courseId))
  const lesModule = lesModules.find(m => m.type === 'les')

  let documentatieMd = ''
  if (lesModule) {
    const [les] = await db.select().from(lessons).where(eq(lessons.moduleId, lesModule.id)).limit(1)
    if (les) documentatieMd = les.documentatieMd
  }

  try {
    // Maak pending placeholder aan
    const [pendingQ] = await db.insert(questions).values({
      moduleId,
      vraagTekst: '__pending__',
      type: 'mc',
      aiGegenereerd: true,
      generatieStatus: 'pending',
    }).returning()

    const result = await genereerQuizVragen(documentatieMd || 'AI basiskennis voor Nederlandse bedrijven', 'finance')

    // Verwijder placeholder
    await db.delete(questions).where(eq(questions.id, pendingQ.id))

    // Sla gegenereerde vragen op
    for (const vr of result.vragen) {
      const [q] = await db.insert(questions).values({
        moduleId,
        vraagTekst: vr.vraag,
        type: 'mc',
        aiGegenereerd: true,
        generatieStatus: 'voltooid',
      }).returning()
      for (const ant of vr.antwoorden) {
        await db.insert(antwoorden).values({ questionId: q.id, tekst: ant.tekst, isCorrect: ant.correct })
      }
    }

    return Response.json({ ok: true, aangemaakt: true, aantalVragen: result.vragen.length })
  } catch (error) {
    // Fallback naar seed vragen
    for (const vr of seedVragen.slice(0, 10)) {
      const [q] = await db.insert(questions).values({
        moduleId,
        vraagTekst: vr.vraagTekst,
        type: 'mc',
        aiGegenereerd: false,
        generatieStatus: 'voltooid',
      }).returning()
      for (const ant of vr.antwoorden) {
        await db.insert(antwoorden).values({ questionId: q.id, ...ant })
      }
    }
    return Response.json({ ok: true, aangemaakt: true, fallback: true })
  }
}
```

- [ ] **Step 8.4: Maak `src/components/quiz/QuizSpel.tsx` (client)**

Multiple-choice quiz component met:
- Vraag tonen (één tegelijk)
- 4 antwoorden als klikbare cards (gescrambled volgorde)
- Geselecteerd antwoord highlighten
- Feedback na submit (groen = correct, rood = fout)
- Voortgangsbalk bovenaan
- Score tonen na laatste vraag
- "Opnieuw" + "Terug naar dashboard" knoppen

Scramble antwoorden met Fisher-Yates shuffle bij elke nieuwe vraag.

- [ ] **Step 8.5: Maak `src/app/(dashboard)/quiz/[id]/page.tsx`**

Server component — gebruik directe DB-calls en een Server Action (geen `fetch` naar eigen API route, want relative URLs werken niet in server context):

```typescript
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { db } from '@/db'
import { questions, antwoorden, modules, lessons } from '@/db/schema'
import { eq } from 'drizzle-orm'
import { genereerQuizVragen } from '@/lib/ai-quiz'
import { seedVragen } from '@/db/seed-questions'
import { QuizSpel } from '@/components/quiz/QuizSpel'

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) redirect('/login')
  const { id: moduleId } = await params

  // Check of vragen bestaan; zo niet, genereer ze direct (Server-side, geen fetch naar eigen route)
  const bestaandeVragen = await db.select().from(questions).where(eq(questions.moduleId, moduleId))

  if (bestaandeVragen.length === 0) {
    const [module] = await db.select().from(modules).where(eq(modules.id, moduleId)).limit(1)
    const alleModules = await db.select().from(modules).where(eq(modules.courseId, module.courseId))
    const lesModule = alleModules.find(m => m.type === 'les')
    let documentatieMd = ''
    if (lesModule) {
      const [les] = await db.select().from(lessons).where(eq(lessons.moduleId, lesModule.id)).limit(1)
      if (les) documentatieMd = les.documentatieMd
    }
    try {
      const result = await genereerQuizVragen(documentatieMd || 'AI basiskennis', 'finance')
      for (const vr of result.vragen) {
        const [q] = await db.insert(questions).values({
          moduleId, vraagTekst: vr.vraag, type: 'mc', aiGegenereerd: true, generatieStatus: 'voltooid',
        }).returning()
        for (const ant of vr.antwoorden) {
          await db.insert(antwoorden).values({ questionId: q.id, tekst: ant.tekst, isCorrect: ant.correct })
        }
      }
    } catch {
      for (const vr of seedVragen.slice(0, 10)) {
        const [q] = await db.insert(questions).values({
          moduleId, vraagTekst: vr.vraagTekst, type: 'mc', aiGegenereerd: false, generatieStatus: 'voltooid',
        }).returning()
        for (const ant of vr.antwoorden) {
          await db.insert(antwoorden).values({ questionId: q.id, ...ant })
        }
      }
    }
  }

  const vragenMetAntwoorden = await db.query.questions.findMany({
    where: eq(questions.moduleId, moduleId),
    with: { antwoorden: true },
  })

  return (
    <div className="p-8">
      <QuizSpel vragen={vragenMetAntwoorden} moduleId={moduleId} />
    </div>
  )
}
```

- [ ] **Step 8.6: Test quiz flow**

Navigeer naar quiz → vragen laden (of worden gegenereerd) → antwoorden gescrambled → score zichtbaar → progress opgeslagen.

- [ ] **Step 8.7: Commit**

```bash
git add .
git commit -m "feat: quiz pagina — AI generatie via Claude + gescrambled MC spel"
```

---

## Task 9: Mock Examen + Officieel Examen

**Files:**
- Create: `src/components/examen/ExamenScherm.tsx`
- Create: `src/app/(dashboard)/examen/[id]/page.tsx`
- Create: `src/app/api/examen/submit/route.ts`

- [ ] **Step 9.1: Maak `src/app/api/examen/submit/route.ts`**

```typescript
import { auth } from '@/lib/auth'
import { db } from '@/db'
import { progress, certificaten, questions, antwoorden, modules } from '@/db/schema'
import { eq, and } from 'drizzle-orm'
import { berekenScorePct, isGeslaagd } from '@/lib/utils'

export async function POST(req: Request) {
  const session = await auth()
  if (!session) return Response.json({ error: 'Niet ingelogd' }, { status: 401 })

  const { moduleId, antwoordenMap } = await req.json()
  // antwoordenMap: { [questionId]: antwoordId }

  const [module] = await db.select().from(modules).where(eq(modules.id, moduleId)).limit(1)

  // Check max pogingen
  const [bestaandProgress] = await db.select().from(progress)
    .where(and(eq(progress.userId, session.user.id), eq(progress.moduleId, moduleId)))
    .limit(1)

  if (module.maxPogingen && bestaandProgress && bestaandProgress.pogingen >= module.maxPogingen) {
    return Response.json({ error: 'Maximum aantal pogingen bereikt' }, { status: 403 })
  }

  // Bereken score server-side
  const alleVragen = await db.select().from(questions).where(eq(questions.moduleId, moduleId))
  let correct = 0
  for (const vraag of alleVragen) {
    const gekozenAntwoordId = antwoordenMap[vraag.id]
    if (!gekozenAntwoordId) continue
    const [antw] = await db.select().from(antwoorden)
      .where(and(eq(antwoorden.id, gekozenAntwoordId), eq(antwoorden.isCorrect, true)))
      .limit(1)
    if (antw) correct++
  }

  const scorePct = berekenScorePct(correct, alleVragen.length)
  const geslaagd = isGeslaagd(scorePct)
  const nieuwePoging = (bestaandProgress?.pogingen ?? 0) + 1

  // Upsert progress
  if (bestaandProgress) {
    await db.update(progress).set({
      score: correct,
      pogingen: nieuwePoging,
      voltooid: geslaagd,
      bijgewerktOp: new Date(),
    }).where(eq(progress.id, bestaandProgress.id))
  } else {
    await db.insert(progress).values({
      userId: session.user.id,
      moduleId,
      voltooid: geslaagd,
      score: correct,
      pogingen: 1,
    })
  }

  // Certificaat aanmaken bij slagen (alleen examen type, niet mock)
  let certificaatId: string | null = null
  if (geslaagd && module.type === 'examen') {
    const uniekeCode = crypto.randomUUID()
    const [cert] = await db.insert(certificaten).values({
      userId: session.user.id,
      courseId: module.courseId,
      scorePct,
      uniekeCode,
    }).returning()
    certificaatId = cert.id
  }

  return Response.json({
    ok: true,
    scorePct,
    correct,
    totaal: alleVragen.length,
    geslaagd,
    certificaatId,
  })
}
```

- [ ] **Step 9.2: Maak `src/components/examen/ExamenScherm.tsx` (client)**

Examen component met:
- Countdown timer (bijv. `maxMinuten * 60` seconden, aftellend)
- Alle vragen zichtbaar als scroll-lijst (niet één voor één)
- Geen feedback tijdens examen
- "Inleveren" knop (met bevestiging AlertDialog)
- Bij timer = 0: automatisch inleveren
- Bij `isMock = true`: meerdere pogingen toegestaan, feedback na submit
- Bij `isMock = false`: officieel examen, redirect naar `/resultaat/[id]` na submit

- [ ] **Step 9.3: Maak `src/app/(dashboard)/examen/[id]/page.tsx`**

Server component: haal module type op (mock_examen vs examen), haal vragen + antwoorden op, geef door aan `ExamenScherm`. Check pogingen limit.

- [ ] **Step 9.4: Test examen flow**

Mock examen → meerdere pogingen werken → officieel examen → bij ≥70% → redirect naar resultaat.

- [ ] **Step 9.5: Commit**

```bash
git add .
git commit -m "feat: examen — tijdslimiet, server-side score, certificaat aanmaken"
```

---

## Task 10: Resultaat + Printbaar Certificaat

**Files:**
- Create: `src/components/resultaat/Certificaat.tsx`
- Create: `src/app/(dashboard)/resultaat/[id]/page.tsx`

- [ ] **Step 10.1: Maak `src/components/resultaat/Certificaat.tsx` (client)**

```typescript
'use client'

interface Props {
  naam: string
  bedrijfNaam: string
  coursTitel: string
  scorePct: number
  behaaldOp: Date
  uniekeCode: string
}

export function Certificaat({ naam, bedrijfNaam, coursTitel, scorePct, behaaldOp, uniekeCode }: Props) {
  return (
    <>
      {/* Print stijlen */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .certificaat { background: white !important; color: black !important; border: 2px solid #1e40af !important; }
        }
      `}</style>

      <div className="certificaat bg-slate-800 border-2 border-blue-400 rounded-2xl p-12 max-w-2xl mx-auto text-center">
        {/* Header */}
        <div className="text-blue-400 text-xl font-bold mb-2">ST-EDU-APP</div>
        <div className="text-gray-400 text-sm mb-8">Certificaat van Voltooiing</div>

        {/* Decoratieve lijn */}
        <div className="border-t border-blue-400/30 mb-8" />

        {/* Content */}
        <p className="text-gray-300 mb-4">Hierbij verklaren wij dat</p>
        <p className="text-3xl font-bold text-white mb-2">{naam}</p>
        <p className="text-gray-400 mb-6">namens <span className="text-blue-400">{bedrijfNaam}</span></p>
        <p className="text-gray-300 mb-2">de cursus</p>
        <p className="text-2xl font-semibold text-white mb-6">"{coursTitel}"</p>
        <p className="text-gray-300">
          succesvol heeft afgerond met een score van{' '}
          <span className="text-green-400 font-bold text-xl">{scorePct}%</span>
        </p>

        {/* Decoratieve lijn */}
        <div className="border-t border-blue-400/30 my-8" />

        {/* Footer */}
        <div className="flex justify-between text-sm text-gray-500">
          <span>Datum: {new Date(behaaldOp).toLocaleDateString('nl-NL')}</span>
          <span>Code: {uniekeCode.slice(0, 8).toUpperCase()}</span>
        </div>
      </div>

      {/* Print knop */}
      <div className="no-print mt-6 flex justify-center">
        <button
          onClick={() => window.print()}
          className="px-8 py-3 bg-green-500 hover:bg-green-400 text-white font-semibold rounded-xl"
        >
          Certificaat Printen / Opslaan als PDF
        </button>
      </div>
    </>
  )
}
```

- [ ] **Step 10.2: Maak `src/app/(dashboard)/resultaat/[id]/page.tsx`**

Server component: haal certificaat op via `params.id` (certificaat id). Haal user, course info op. Toon score indicator (groen badge ≥70, rood <70) + `Certificaat` component als geslaagd. "Terug naar dashboard" knop.

- [ ] **Step 10.3: Test certificaat**

Na geslaagd examen → redirect naar `/resultaat/[certificaatId]` → certificaat zichtbaar → print knop opent print dialoog.

- [ ] **Step 10.4: Commit**

```bash
git add .
git commit -m "feat: resultaat pagina + printbaar certificaat"
```

---

## Task 11: Voortgang Tracking Integratie

**Files:**
- Modify: `src/app/(dashboard)/les/[id]/page.tsx`
- Modify: `src/app/(dashboard)/flashcard/[id]/page.tsx`
- Modify: `src/app/(dashboard)/quiz/[id]/page.tsx`
- Modify: `src/app/(dashboard)/dashboard/page.tsx`

- [ ] **Step 11.1: Verifieer alle progress calls**

Controleer dat elke module type correct POST naar `/api/progress` bij voltooiing:
- Les: na Remotion `onEnded` event
- Flashcard: na laatste kaart gezien
- Quiz: bij score submit
- Mock/Examen: via `/api/examen/submit`

- [ ] **Step 11.2: Verifieer dashboard voortgangsbalk**

Open dashboard → voltooi een module → refresh → voortgangsbalk bijgewerkt → module toont groen vinkje.

- [ ] **Step 11.3: Verifieer sidebar unlock**

Modules zijn klikbaar zodra de vorige module voltooid is. Implementeer een `isUnlocked` check in de sidebar gebaseerd op volgorde + progress.

- [ ] **Step 11.4: Eindtest volledige flow**

Doorloop de complete flow: signup → login → dashboard → les → flashcard → quiz → mock examen → examen → resultaat + certificaat print. Alle voortgangsstappen worden correct opgeslagen.

- [ ] **Step 11.5: Commit**

```bash
git add .
git commit -m "feat: complete leercyclus — voortgang tracking end-to-end"
```

---

## Task 12: Vercel Deploy + Neon Marketplace

**Files:**
- Create: `vercel.json` (optioneel)

- [ ] **Step 12.1: Installeer Vercel CLI (eenmalig)**

```bash
npm i -g vercel
```

- [ ] **Step 12.2: Vercel project aanmaken**

```bash
vercel link
```

Volg de prompts om een nieuw Vercel project te koppelen.

- [ ] **Step 12.3: Neon Postgres toevoegen via Vercel Dashboard**

`vercel integration add` bestaat niet meer. Gebruik de dashboard:

1. Ga naar https://vercel.com/dashboard → jouw project → **Storage**
2. Klik **Connect Database** → selecteer **Neon**
3. Maak een nieuw Neon project aan of koppel een bestaand project
4. Vercel auto-provisiont `DATABASE_URL`, `PGHOST`, `PGUSER`, etc. als project env vars

- [ ] **Step 12.4: Stel overige env vars in**

```bash
vercel env add AUTH_SECRET production
# AUTH_SECRET = zelfde waarde als lokaal (openssl rand -base64 32)
```

`NEXTAUTH_URL` is niet nodig op Vercel — NextAuth v5 gebruikt automatisch `VERCEL_URL`.

Na eerste deploy (Step 12.8) ken je de productie URL. Als je `NEXTAUTH_URL` toch wilt fixen:
```bash
vercel env add NEXTAUTH_URL production
# waarde: https://jouw-project.vercel.app
```

- [ ] **Step 12.5: Pull env vars lokaal**

```bash
vercel env pull .env.local
```

- [ ] **Step 12.6: Migreer schema naar productie Neon**

Na `vercel env pull` staan de productie vars in `.env.local`:
```bash
npm run db:push
```

- [ ] **Step 12.7: Voer seed uit op productie DB**

```bash
npm run seed
```

- [ ] **Step 12.8: Deploy**

```bash
vercel --prod
```

Verwacht: build succesvol, URL geprint (bijv. `https://st-edu-app.vercel.app`).

- [ ] **Step 12.9: Verifieer deploy**

Bezoek de live URL → login werkt → alle pagina's laden → AI quiz generatie werkt → certificaat printbaar.

- [ ] **Step 12.10: Final commit**

```bash
git add .
git commit -m "feat: Vercel deploy gereed — ST-EDU-APP LMS demo live"
```

---

## Verificatie Checklist

Na volledige implementatie:

- [ ] Auth: signup met bedrijfsnaam → login → redirect dashboard
- [ ] Sidebar: collapsible, active states, voortgangsbalk, kleurenthema
- [ ] Les: Remotion player, NL spraak, documentatie tab, voltooiing
- [ ] Flashcards: flip animatie, navigatie, sessie voltooiing
- [ ] Quiz: AI generatie, gescrambled antwoorden, score, fallback
- [ ] Mock examen: timer, geen feedback, meerdere pogingen
- [ ] Officieel examen: 70% drempel, server-side score, certificaat
- [ ] Certificaat: printbaar, unieke code, stijl correct
- [ ] Voortgang: alle modules tracked, sidebar updated
- [ ] Vercel deploy: live URL, alle features werken

---

*Plan gegenereerd: 2026-04-07 | Spec: `C:\Users\USER\.claude\plans\sharded-seeking-flamingo.md`*
