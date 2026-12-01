import { useRef, useState, DragEvent, ChangeEvent } from 'react'
import { UploadCloud, FileVideo, X, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'

const ACCEPT = ['video/mp4', 'video/x-msvideo', 'video/quicktime']
const MAX_MB  = 100

interface Props {
  onFile: (f: File) => void
  file: File | null
  onClear: () => void
  disabled?: boolean
}

export default function UploadDropzone({ onFile, file, onClear, disabled }: Props) {
  const inputRef  = useRef<HTMLInputElement>(null)
  const [drag,    setDrag]    = useState(false)
  const [error,   setError]   = useState<string | null>(null)
  const [vidUrl,  setVidUrl]  = useState<string | null>(null)

  function validate(f: File): string | null {
    if (!ACCEPT.includes(f.type)) return 'Only MP4, AVI, or MOV files are supported.'
    if (f.size > MAX_MB * 1024 * 1024) return `File must be under ${MAX_MB} MB.`
    return null
  }

  function accept(f: File) {
    const err = validate(f)
    if (err) { setError(err); return }
    setError(null)
    setVidUrl(URL.createObjectURL(f))
    onFile(f)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault(); setDrag(false)
    const f = e.dataTransfer.files[0]
    if (f) accept(f)
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) accept(f)
  }

  function clear() {
    setVidUrl(null); setError(null)
    onClear()
    if (inputRef.current) inputRef.current.value = ''
  }

  if (file && vidUrl) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative rounded-2xl overflow-hidden border border-navy-700 bg-navy-800"
      >
        <video
          src={vidUrl}
          controls
          className="w-full max-h-56 object-contain bg-navy-950"
          aria-label="Uploaded video preview"
        />
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-navy-700">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <FileVideo size={15} className="text-copper-400" />
            <span className="max-w-[200px] truncate">{file.name}</span>
            <span className="text-xs opacity-60">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
          </div>
          {!disabled && (
            <button onClick={clear} className="p-1 rounded-lg hover:bg-navy-700 text-slate-300 hover:text-danger transition-colors" aria-label="Remove video">
              <X size={16} />
            </button>
          )}
        </div>
      </motion.div>
    )
  }

  return (
    <div className="space-y-2">
      <motion.div
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); !disabled && setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={!disabled ? onDrop : undefined}
        animate={{ borderColor: drag ? '#D9792F' : '#1C3466' }}
        className={`flex flex-col items-center justify-center gap-4 p-10 rounded-2xl border-2 border-dashed transition-colors duration-200 cursor-pointer
          ${drag ? 'bg-copper-500/8' : 'bg-navy-800/60 hover:bg-navy-800'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
        role="button"
        tabIndex={0}
        aria-label="Upload video file"
        onKeyDown={e => e.key === 'Enter' && !disabled && inputRef.current?.click()}
      >
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${drag ? 'bg-copper-500/20' : 'bg-navy-700'}`}>
          <UploadCloud size={28} className={drag ? 'text-copper-400' : 'text-slate-300'} />
        </div>
        <div className="text-center">
          <p className="text-cream-100 font-medium">
            Drag & drop your video here
          </p>
          <p className="text-slate-300 text-sm mt-1">
            or <span className="text-copper-400 underline">browse file</span>
          </p>
          <p className="text-xs text-slate-300 mt-2">MP4 · AVI · MOV — max {MAX_MB} MB</p>
        </div>
      </motion.div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT.join(',')}
        onChange={onChange}
        className="sr-only"
        aria-hidden="true"
        disabled={disabled}
      />

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 text-sm text-danger"
        >
          <AlertCircle size={14} />
          {error}
        </motion.p>
      )}
    </div>
  )
}
