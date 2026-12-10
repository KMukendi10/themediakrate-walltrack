'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Upload } from 'lucide-react'

export default function ImportTmkInventoryButton() {
  const router = useRouter()
  const [importing, setImporting] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function importInventory() {
    setImporting(true)
    setMessage('')
    setError('')

    try {
      const response = await fetch('/api/walls/import-inventory', {
        method: 'POST',
      })
      const result = await response.json()

      if (!response.ok) {
        setError(result.error ?? 'Unable to import the inventory.')
        return
      }

      setMessage(
        `Imported ${result.imported} walls; ${result.skipped} already existed.`
      )
      router.refresh()
    } catch (requestError) {
      console.error('TMK inventory import request failed:', requestError)
      setError('The inventory import request failed. Please try again.')
    } finally {
      setImporting(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={importInventory}
        disabled={importing}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#E7FF3C] hover:text-[#E7FF3C] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Upload size={17} />
        {importing ? 'Importing inventory...' : 'Import TMK inventory'}
      </button>
      {message && <p role="status" className="text-xs text-green-400">{message}</p>}
      {error && <p role="alert" className="text-xs text-red-400">{error}</p>}
    </div>
  )
}
