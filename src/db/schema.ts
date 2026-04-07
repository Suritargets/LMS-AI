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
