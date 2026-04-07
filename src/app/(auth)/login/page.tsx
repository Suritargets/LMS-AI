'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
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
    try {
      const result = await signIn('credentials', {
        email, password, redirect: false,
      })
      if (result?.error) {
        setError('Onjuist e-mailadres of wachtwoord.')
      } else {
        router.push('/dashboard')
      }
    } catch {
      setError('Er is een fout opgetreden. Probeer opnieuw.')
    } finally {
      setLoading(false)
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
            Nog geen account? <Link href="/signup" className="text-blue-400 hover:underline">Registreren</Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
