import { useNavigate } from 'react-router-dom'
import { Upload, Scan, Cpu, ShieldCheck } from 'lucide-react'

// ── Data ─────────────────────────────────────────────────────────────────────

const stats = [
  { value: '3', label: 'Models' },
  { value: '5', label: 'Compression Levels' },
  { value: '2', label: 'Datasets' },
  { value: '5', label: 'Metrics' },
]

const steps = [
  {
    num: '01',
    icon: Upload,
    title: 'Upload Video',
    desc: 'Drop an MP4, AVI, or MOV file. The system validates format and size automatically.',
  },
  {
    num: '02',
    icon: Scan,
    title: 'Extract Faces',
    desc: 'Uniform frame sampling then MTCNN locates and crops every face in each frame.',
  },
  {
    num: '03',
    icon: Cpu,
    title: 'Fine-tuned CNN',
    desc: 'Xception / EfficientNet-B0 / ResNet50, fine-tuned on FaceForensics++ with compression augmentation.',
  },
  {
    num: '04',
    icon: ShieldCheck,
    title: 'Real / Fake Result',
    desc: 'Per-frame scores are aggregated into a final verdict with a Grad-CAM heatmap explanation.',
  },
]

// ── Component ─────────────────────────────────────────────────────────────────

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="page-bg">

      {/* ── 1. HERO ────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* faint radial glow behind text */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 70% 60% at 30% 50%, rgba(217,121,47,0.09) 0%, transparent 65%)',
          }}
        />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center">

          {/* eyebrow pill */}
          <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-copper-400 bg-copper-500/10 border border-copper-500/20 rounded-full px-4 py-1.5 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-copper-400 animate-pulse" />
            Final Year AI Project · Galgotias University
          </span>

          {/* headline */}
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] text-cream-100 max-w-3xl mx-auto">
            Detect deepfakes, even when
            <br />
            video quality drops
          </h1>

          {/* subtext */}
          <p className="mt-6 text-slate-300 text-base sm:text-lg leading-relaxed max-w-xl mx-auto">
            We study how video compression affects transfer-learning deepfake detectors.
          </p>

          {/* CTA buttons */}
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/detect')}
              className="btn-copper inline-flex items-center gap-2 px-7 py-3 rounded-xl text-sm"
            >
              Try the Detector
            </button>
            <button
              onClick={() => navigate('/robustness-lab')}
              className="btn-outline inline-flex items-center gap-2 px-7 py-3 rounded-xl text-sm"
            >
              View Results
            </button>
          </div>
        </div>
      </section>

      {/* ── 2. STATS ROW ───────────────────────────────────────────────────── */}
      <section className="section-bg border-y border-navy-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map(({ value, label }) => (
              <div
                key={label}
                className="card p-6 text-center hover:border-copper-500/40 transition-colors duration-200"
              >
                <div className="font-heading text-5xl font-bold copper-text leading-none mb-2">
                  {value}
                </div>
                <div className="text-slate-300 text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. HOW IT WORKS ────────────────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14">

        {/* heading */}
        <div className="text-center mb-10">
          <span className="text-xs font-semibold tracking-[0.18em] uppercase text-copper-400">
            Pipeline
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-cream-100 mt-2">
            How it works
          </h2>
          <p className="text-slate-300 mt-3 text-base max-w-lg mx-auto">
            Four stages from raw video upload to an interpretable deepfake verdict.
          </p>
        </div>

        {/* step cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map(({ num, icon: Icon, title, desc }) => (
            <div
              key={num}
              className="card p-6 flex flex-col hover:border-copper-500/40 transition-colors duration-200"
            >
              {/* icon + step number */}
              <div className="flex items-start justify-between mb-5">
                <div className="w-11 h-11 rounded-xl bg-copper-500/10 border border-copper-500/20 flex items-center justify-center flex-shrink-0">
                  <Icon size={20} className="text-copper-400" />
                </div>
                <span className="font-heading text-3xl font-bold text-navy-700 leading-none">
                  {num}
                </span>
              </div>

              <h3 className="font-heading text-base font-semibold text-cream-100 mb-2">
                {title}
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed flex-1">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 4. FOOTER CREDIT ───────────────────────────────────────────────── */}
      <footer className="border-t border-navy-700 bg-navy-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="font-heading text-sm font-semibold text-cream-100 text-center">
            Robust Deepfake Detection in Facial Videos under Compression using Transfer Learning
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm text-slate-300">
            <span>Anand Yadav</span>
            <span>Aman Tiwari</span>
            <span>Guide: <span className="text-copper-300">Mr. K. Rajkannan</span></span>
            <span>Galgotias University</span>
          </div>
          <p className="mt-5 text-center text-xs text-slate-300/50">
            © 2026 DeepGuard · Final Year B.Tech Project
          </p>
        </div>
      </footer>

    </div>
  )
}
