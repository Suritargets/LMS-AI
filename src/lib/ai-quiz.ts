import { generateText } from 'ai'
import { gateway } from '@ai-sdk/gateway'

interface GenereerResult {
  vragen: { vraag: string; antwoorden: { tekst: string; correct: boolean }[] }[]
}

export async function genereerQuizVragen(
  lesMateriaal: string,
  branche: string,
  aantalVragen = 10
): Promise<GenereerResult> {
  const { text } = await generateText({
    model: gateway('anthropic/claude-haiku-4.5'),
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
    const cleaned = text.trim().replace(/^```json\n?/, '').replace(/\n?```$/, '')
    const parsed = JSON.parse(cleaned)
    return { vragen: parsed }
  } catch {
    throw new Error('AI response kon niet geparsed worden')
  }
}
