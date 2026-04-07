import ReactMarkdown from 'react-markdown'

export function DocumentatieTab({ markdown }: { markdown: string }) {
  return (
    <div className="p-6 prose prose-invert prose-blue max-w-none">
      <ReactMarkdown>{markdown}</ReactMarkdown>
    </div>
  )
}
