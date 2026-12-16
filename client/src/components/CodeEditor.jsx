import { useState } from 'react'
import Editor from '@monaco-editor/react'
import client from '../api/client'

const MONACO_LANG = {
  python: 'python',
  java: 'java',
  cpp: 'cpp',
  c: 'c',
}

export default function CodeEditor({ language, starterCode = '', height = '320px', showStdin = true }) {
  const [code, setCode] = useState(starterCode)
  const [stdin, setStdin] = useState('')
  const [output, setOutput] = useState(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')

  const runCode = async () => {
    setRunning(true)
    setError('')
    setOutput(null)
    try {
      const { data } = await client.post('/compiler/run', { language, code, stdin })
      setOutput(data)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to run code')
    } finally {
      setRunning(false)
    }
  }

  return (
    <div className="border border-[#E6DAC6] rounded-2xl overflow-hidden bg-white shadow-sm">
      <div className="flex items-center justify-between bg-[#FAF5EC] border-b border-[#E6DAC6] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F47C2C]" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#181C24] font-mono">
            {language} editor
          </span>
        </div>
        <button type="button" onClick={runCode} disabled={running} className="btn-primary py-1.5 px-4 text-xs">
          {running && <span className="spinner" />}
          {running ? 'Running...' : 'Run ▶'}
        </button>
      </div>

      <Editor
        height={height}
        language={MONACO_LANG[language] || 'plaintext'}
        theme="vs-dark"
        value={code}
        onChange={(v) => setCode(v ?? '')}
        options={{ fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false }}
      />

      {showStdin && (
        <div className="border-t border-[#E6DAC6] bg-[#FAF5EC] p-3.5">
          <label className="text-xs font-semibold text-[#4A5262] block mb-1.5">
            Standard Input (stdin, optional)
          </label>
          <textarea
            className="field-input font-mono text-xs py-2"
            rows={2}
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            placeholder="Enter program input here..."
          />
        </div>
      )}

      {(output || error) && (
        <div className="border-t border-[#E6DAC6] p-4 bg-[#181C24] text-slate-100 font-mono text-sm">
          {error && <div className="text-red-400">{error}</div>}
          {output && (
            <>
              {output.stdout && <pre className="text-emerald-300 whitespace-pre-wrap">{output.stdout}</pre>}
              {output.stderr && <pre className="text-red-400 whitespace-pre-wrap">{output.stderr}</pre>}
              {!output.stdout && !output.stderr && (
                <div className="text-slate-400 italic">(no output)</div>
              )}
              {output.time != null && (
                <div className="text-slate-400 text-xs mt-1.5">Executed in {output.time}ms</div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  )
}
