'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export default function SignupPage() {
  const router = useRouter()
  const [form, setForm] = useState({ naam: '', email: '', wachtwoord: '', bedrijfNaam: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.naam || !form.email || !form.wachtwoord || !form.bedrijfNaam) {
      setError('Alle velden zijn verplicht.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || 'Registratie mislukt.')
      } else {
        router.push('/login')
      }
    } catch {
      setError('Er is een fout opgetreden. Probeer opnieuw.')
    } finally {
      setLoading(false)
    }
  }

  const fields: { key: keyof typeof form; label: string; type: string }[] = [
    { key: 'naam', label: 'Volledige naam', type: 'text' },
    { key: 'email', label: 'E-mailadres', type: 'email' },
    { key: 'bedrijfNaam', label: 'Bedrijfsnaam', type: 'text' },
    { key: 'wachtwoord', label: 'Wachtwoord', type: 'password' },
  ]

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader>
        <div className="text-blue-400 text-2xl font-bold text-center mb-2">ST-EDU-APP</div>
        <CardTitle className="text-white text-center">Account aanmaken</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(({ key, label, type }) => (
            <div key={key}>
              <Label htmlFor={key} className="text-gray-300">{label}</Label>
              <Input id={key} type={type} value={form[key]} onChange={update(key)}
                className="bg-slate-800 border-slate-600 text-white" required />
            </div>
          ))}
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-500">
            {loading ? 'Bezig...' : 'Registreren'}
          </Button>
          <p className="text-gray-400 text-sm text-center">
            Al een account? <Link href="/login" className="text-blue-400 hover:underline">Inloggen</Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
