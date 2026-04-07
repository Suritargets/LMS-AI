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
    documentatieMd: `# Wat is AI?\n\n## Inleiding\nArtificial Intelligence (AI) is de simulatie van menselijke intelligentie door computersystemen.\n\n## Kernconcepten\n- **Machine Learning**: Algoritmen die leren van data zonder expliciete programmering\n- **LLM**: Large Language Model — AI getraind op grote tekstcorpora\n- **Prompt Engineering**: Het formuleren van effectieve instructies voor AI-modellen\n- **RAG**: Retrieval-Augmented Generation — AI gecombineerd met externe kennisbases\n\n## AI in de Nederlandse Praktijk\nNederlandse bedrijven gebruiken AI voor klantservice, fraudedetectie, medische diagnostiek en logistieke optimalisatie.\n\n## AVG en AI\nDe Algemene Verordening Gegevensbescherming (AVG) regelt hoe persoonsdata door AI verwerkt mag worden.`,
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

  // Mock + Examen: kopieer vragenset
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
