import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import {
  UploadCloud, FileVideo, X, ChevronDown,
  ShieldCheck, ShieldX, Clock, AlertCircle, Loader2,
} from 'lucide-react'
import { analyzeVideo, type AnalyzeResult, type ModelKey } from '../api'

// ── Types ─────────────────────────────────────────────────────────────────────

type UIState = 'idle' | 'loading' | 'done' | 'error'

// ── Constants ─────────────────────────────────────────────────────────────────

const ACCEPTED_TYPES = ['video/mp4', 'video/quicktime', 'video/x-msvideo']
const MAX_MB         = 100

const MODELS: { key: ModelKey; label: string; note: string }[] = [
  { key: 'xception',         label: 'Xception',         note: '22.9 M params · 299×299' },
  { key: 'efficientnet_b0',  label: 'EfficientNet-B0',  note: '5.3 M params · 224×224'  },
  { key: 'resnet50',         label: 'ResNet50',          note: '25.6 M params · 224×224' },
]

// ── Sub-components ────────────────────────────────────────────────────────────

/** Drag-and-drop upload box with video preview */
function DropZone({
  file,
  onFile,
  onClear,
  disabled,
}: {
  file: File | null
  onFile: (f: File) => void
  onClear: () => void
  disabled: boolean
}) {
  const inputRef              = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  function validate(f: File): string | null {
    if (!ACCEPTED_TYPES.includes(f.type))
      return 'Only MP4, MOV, or AVI files are accepted.'
    if (f.size > MAX_MB * 1024 * 1024)
      return `File must be under ${MAX_MB} MB.`
    return null
  }

  function accept(f: File) {
    const err = validate(f)
    if (err) { setFileError(err); return }
    setFileError(null)
    setPreviewUrl(URL.createObjectURL(f))
    onFile(f)
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(false)
    if (disabled) return
    const f = e.dataTransfer.files[0]
    if (f) accept(f)
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    if (f) accept(f)
  }

  function handleClear() {
    setPreviewUrl(null)
    setFileError(null)
    if (inputRef.current) inputRef.current.value = ''
    onClear()
  }

  // ── Preview state ──────────────────────────────────────────────────────────
  if (file && previewUrl) {
    return (
      <div className="rounded-2xl overflow-hidden border border-navy-700 bg-navy-800">
        <video
          src={previewUrl}
          controls
          className="w-full max-h-52 bg-navy-950 object-contain"
          aria-label="Uploaded video preview"
        />
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-navy-700">
          <div className="flex items-center gap-2 min-w-0">
            <FileVideo size={14} className="text-copper-400 flex-shrink-0" />
            <span className="text-sm text-cream-100 truncate max-w-[200px]">{file.name}</span>
            <span className="text-xs text-slate-300 flex-shrink-0">
              ({(file.size / 1024 / 1024).toFixed(1)} MB)
            </span>
          </div>
          {!disabled && (
            <button
              onClick={handleClear}
              aria-label="Remove file"
              className="ml-3 p-1.5 rounded-lg text-slate-300 hover:text-danger hover:bg-navy-700 transition-colors"
            >
              <X size={15} />
            </button>
          )}
        </div>
      </div>
    )
  }

  // ── Drop target state ──────────────────────────────────────────────────────
  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload video — click or drag and drop"
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={e => e.key === 'Enter' && !disabled && inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); !disabled && setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={[
          'flex flex-col items-center gap-4 p-10 rounded-2xl border-2 border-dashed transition-colors duration-200',
          disabled
            ? 'opacity-50 cursor-not-allowed border-navy-700 bg-navy-800/40'
            : dragging
            ? 'border-copper-500 bg-copper-500/8 cursor-copy'
            : 'border-navy-700 bg-navy-800/60 hover:border-navy-600 hover:bg-navy-800 cursor-pointer',
        ].join(' ')}
      >
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
          dragging ? 'bg-copper-500/20' : 'bg-navy-700'
        }`}>
          <UploadCloud size={28} className={dragging ? 'text-copper-400' : 'text-slate-300'} />
        </div>

        <div className="text-center">
          <p className="text-cream-100 font-medium">Drag & drop your video here</p>
          <p className="text-slate-300 text-sm mt-1">
            or <span className="text-copper-400 underline underline-offset-2">browse file</span>
          </p>
          <p className="text-xs text-slate-300 mt-2">MP4 · MOV · AVI — max {MAX_MB} MB</p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleChange}
        className="sr-only"
        aria-hidden
        disabled={disabled}
      />

      {fileError && (
        <p className="flex items-center gap-2 text-sm text-danger" role="alert">
          <AlertCircle size={14} />
          {fileError}
        </p>
      )}
    </div>
  )
}

/** Circular confidence arc (pure SVG, no chart library) */
function ConfidenceArc({ value }: { value: number }) {
  const r      = 52
  const circ   = Math.PI * r          // half-circle circumference
  const offset = circ - (value / 100) * circ
  const color  = value >= 65 ? '#E5584F' : value >= 45 ? '#D9792F' : '#4FB286'

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-32 h-16 overflow-hidden">
        <svg viewBox="0 0 120 64" className="w-full">
          {/* track */}
          <path
            d="M 8 60 A 52 52 0 0 1 112 60"
            fill="none" stroke="#1C3466" strokeWidth="10" strokeLinecap="round"
          />
          {/* fill */}
          <path
            d="M 8 60 A 52 52 0 0 1 112 60"
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-end justify-center pb-1">
          <span className="font-heading text-2xl font-bold text-cream-100">
            {value.toFixed(1)}%
          </span>
        </div>
      </div>
      <span className="text-xs text-slate-300 uppercase tracking-widest">Confidence</span>
    </div>
  )
}

/** Result card shown after a successful analysis */
function ResultCard({ result, onReset }: { result: AnalyzeResult; onReset: () => void }) {
  const fake = result.label === 'FAKE'

  return (
    <div className="space-y-4">
      <div className="bg-navy-800 border border-navy-700 rounded-2xl p-6 flex flex-col items-center gap-5 shadow-card">

        {/* Verdict badge */}
        <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl border-2 w-full justify-center ${
          fake
            ? 'bg-danger/10 border-danger text-danger'
            : 'bg-success/10 border-success text-success'
        }`}>
          {fake
            ? <ShieldX  size={30} />
            : <ShieldCheck size={30} />}
          <div className="text-center">
            <div className="font-heading text-3xl font-bold">{result.label}</div>
            <div className="text-xs opacity-70 mt-0.5">
              {fake ? 'Manipulated content detected' : 'Authentic content'}
            </div>
          </div>
        </div>

        {/* Confidence arc */}
        <ConfidenceArc value={result.confidence} />

        {/* Stats row */}
        <div className="w-full grid grid-cols-2 gap-3">
          <div className="bg-navy-900 rounded-xl p-3 text-center border border-navy-700">
            <Clock size={14} className="text-copper-400 mx-auto mb-1" />
            <p className="text-xs text-slate-300">Inference time</p>
            <p className="text-sm font-semibold text-cream-100 mt-0.5">{result.inferenceMs} ms</p>
          </div>
          <div className="bg-navy-900 rounded-xl p-3 text-center border border-navy-700">
            <FileVideo size={14} className="text-copper-400 mx-auto mb-1" />
            <p className="text-xs text-slate-300">Model used</p>
            <p className="text-sm font-semibold text-cream-100 mt-0.5">
              {/* shown by parent — just a placeholder label */}
              Selected
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={onReset}
        className="w-full text-center text-sm text-copper-400 hover:text-copper-300 transition-colors py-1"
      >
        ← Analyze another video
      </button>
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function Detect() {
  const [file,    setFile]    = useState<File | null>(null)
  const [model,   setModel]   = useState<ModelKey>('xception')
  const [uiState, setUiState] = useState<UIState>('idle')
  const [result,  setResult]  = useState<AnalyzeResult | null>(null)
  const [errMsg,  setErrMsg]  = useState('')

  async function handleAnalyze() {
    if (!file) return
    setUiState('loading')
    setResult(null)
    setErrMsg('')
    try {
      const res = await analyzeVideo(file, model)
      setResult(res)
      setUiState('done')
    } catch (e: unknown) {
      setErrMsg(e instanceof Error ? e.message : 'Something went wrong.')
      setUiState('error')
    }
  }

  function handleReset() {
    setFile(null)
    setResult(null)
    setUiState('idle')
    setErrMsg('')
  }

  const isAnalyzing = uiState === 'loading'
  const selectedModel = MODELS.find(m => m.key === model)!

  return (
    <div className="page-bg min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">

        {/* ── Page heading ──────────────────────────────────────────────── */}
        <div className="mb-10">
          <span className="text-xs font-semibold tracking-[0.18em] uppercase text-copper-400">
            Core Feature
          </span>
          <h1 className="font-heading text-4xl font-bold text-cream-100 mt-2">
            Deepfake <span className="copper-text">Detector</span>
          </h1>
          <p className="text-slate-300 mt-3 max-w-xl">
            Upload a facial video, pick a model, and get an instant Real / Fake verdict.
          </p>
        </div>

        {/* ── Two-column layout ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Left — upload + config */}
          <div className="lg:col-span-3 space-y-5">

            {/* Upload card */}
            <div className="card p-5">
              <h2 className="font-heading text-base font-semibold text-cream-100 mb-4">
                Video File
              </h2>
              <DropZone
                file={file}
                onFile={setFile}
                onClear={handleReset}
                disabled={isAnalyzing}
              />
            </div>

            {/* Config card */}
            <div className="card p-5">
              <h2 className="font-heading text-base font-semibold text-cream-100 mb-4">
                Model
              </h2>

              {/* Dropdown */}
              <div className="relative">
                <label htmlFor="model-select" className="block text-xs text-slate-300 uppercase tracking-widest mb-2">
                  Backbone
                </label>
                <div className="relative">
                  <select
                    id="model-select"
                    value={model}
                    onChange={e => setModel(e.target.value as ModelKey)}
                    disabled={isAnalyzing}
                    className="w-full appearance-none bg-navy-800 border border-navy-700 rounded-xl px-4 py-3 text-cream-100 text-sm pr-10
                               hover:border-navy-600 focus:outline-none focus:border-copper-500 transition-colors
                               disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {MODELS.map(m => (
                      <option key={m.key} value={m.key}>
                        {m.label} — {m.note}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-300"
                  />
                </div>
                {/* Selected model pill */}
                <p className="mt-2 text-xs text-slate-300">
                  Selected:&nbsp;
                  <span className="text-copper-300 font-medium">{selectedModel.label}</span>
                  &nbsp;·&nbsp;{selectedModel.note}
                </p>
              </div>

              {/* Analyze button */}
              <button
                onClick={handleAnalyze}
                disabled={!file || isAnalyzing}
                className="btn-copper mt-5 w-full py-3 rounded-xl text-sm flex items-center justify-center gap-2
                           disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Analyzing…
                  </>
                ) : (
                  'Analyze Video'
                )}
              </button>
            </div>
          </div>

          {/* Right — status panel */}
          <div className="lg:col-span-2">

            {/* Idle */}
            {uiState === 'idle' && (
              <div className="card p-6 flex flex-col items-center justify-center text-center min-h-[220px] gap-4">
                <div className="w-14 h-14 rounded-2xl bg-navy-700 flex items-center justify-center">
                  <UploadCloud size={24} className="text-slate-300" />
                </div>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Upload a video and click{' '}
                  <strong className="text-cream-100">Analyze Video</strong>{' '}
                  to get a verdict.
                </p>
              </div>
            )}

            {/* Loading */}
            {uiState === 'loading' && (
              <div className="card p-6 flex flex-col items-center justify-center text-center min-h-[220px] gap-5">
                {/* Spinner ring */}
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 rounded-full border-4 border-navy-700" />
                  <div className="absolute inset-0 rounded-full border-4 border-t-copper-500 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                </div>
                <div>
                  <p className="text-cream-100 font-medium">Analyzing video…</p>
                  <p className="text-slate-300 text-xs mt-1">
                    Extracting frames · Running {selectedModel.label}
                  </p>
                </div>
              </div>
            )}

            {/* Error */}
            {uiState === 'error' && (
              <div className="card p-6 border-danger/30" style={{ background: 'rgba(229,88,79,0.04)' }}>
                <div className="flex items-start gap-3">
                  <AlertCircle size={20} className="text-danger mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-cream-100 font-semibold">Analysis failed</p>
                    <p className="text-slate-300 text-sm mt-1">{errMsg}</p>
                    <button
                      onClick={handleReset}
                      className="mt-3 text-sm text-copper-400 hover:text-copper-300 underline underline-offset-2 transition-colors"
                    >
                      Try again
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Result */}
            {uiState === 'done' && result && (
              <ResultCard result={result} onReset={handleReset} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
