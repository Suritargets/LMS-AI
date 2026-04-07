'use client'

interface Props {
  naam: string
  bedrijfNaam: string
  coursTitel: string
  scorePct: number
  behaaldOp: string  // ISO date string (not Date object — server components can't pass Date to client)
  uniekeCode: string
}

export function Certificaat({ naam, bedrijfNaam, coursTitel, scorePct, behaaldOp, uniekeCode }: Props) {
  function handlePrint() { window.print() }

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .certificaat { background: white !important; color: black !important; border: 2px solid #1e40af !important; border-radius: 1rem !important; }
          .certificaat * { color: black !important; }
          .cert-accent { color: #1e40af !important; }
          .cert-green { color: #15803d !important; }
        }
      `}</style>

      <div className="certificaat bg-slate-800 border-2 border-blue-400 rounded-2xl p-12 max-w-2xl mx-auto text-center shadow-2xl">
        {/* Header */}
        <p className="cert-accent text-blue-400 text-2xl font-bold mb-1">ST-EDU-APP</p>
        <p className="text-gray-400 text-sm mb-8 tracking-widest uppercase">Certificaat van Voltooiing</p>

        <div className="border-t border-blue-400/30 mb-8" />

        {/* Body */}
        <p className="text-gray-300 mb-4">Hierbij verklaren wij dat</p>
        <p className="text-4xl font-bold text-white mb-2">{naam}</p>
        <p className="text-gray-400 mb-8">
          namens <span className="cert-accent text-blue-400 font-semibold">{bedrijfNaam}</span>
        </p>
        <p className="text-gray-300 mb-2">de cursus</p>
        <p className="text-2xl font-semibold text-white mb-8">&ldquo;{coursTitel}&rdquo;</p>
        <p className="text-gray-300 mb-2">
          succesvol heeft afgerond met een score van
        </p>
        <p className="cert-green text-green-400 font-bold text-5xl mb-2">{scorePct}%</p>

        <div className="border-t border-blue-400/30 my-8" />

        {/* Footer */}
        <div className="flex justify-between text-sm text-gray-500">
          <span>Datum: {new Date(behaaldOp).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <span>Code: {uniekeCode.slice(0, 8).toUpperCase()}</span>
        </div>
      </div>

      {/* Print knop */}
      <div className="no-print mt-6 flex justify-center">
        <button
          type="button"
          onClick={handlePrint}
          className="px-8 py-3 bg-green-500 hover:bg-green-400 text-white font-semibold rounded-xl transition-colors"
        >
          Certificaat Printen / Opslaan als PDF
        </button>
      </div>
    </>
  )
}
