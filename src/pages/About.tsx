import { motion } from 'framer-motion'
import { Target, Database, BarChart2, Users, BookOpen, CheckCircle2 } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import Card from '../components/Card'

const FadeUp = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-40px' }}
    transition={{ duration: 0.5, delay, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
)

const objectives = [
  'Evaluate Xception, EfficientNet-B0, and ResNet50 as deepfake detectors via transfer learning.',
  'Assess performance degradation under H.264 compression at CRF 18, 23, 28, 35, and 40.',
  'Develop compression-aware training using CRF-level augmentation to improve generalisation.',
  'Evaluate cross-dataset generalisation from FaceForensics++ to Celeb-DF.',
  'Generate Grad-CAM saliency maps for interpretable predictions on face crops.',
]

const metrics = [
  { name: 'Accuracy',       desc: 'Overall fraction of correctly classified frames.' },
  { name: 'F1 Score',       desc: 'Harmonic mean of precision and recall on FAKE class.' },
  { name: 'ROC-AUC',        desc: 'Area under the receiver-operating-characteristic curve.' },
  { name: 'Inference Time', desc: 'Per-frame latency (ms) on a single GPU.' },
  { name: 'EER',            desc: 'Equal error rate — equal false-accept and false-reject.' },
]

const timeline = [
  { period: 'Week 1–2',   milestone: 'Literature review, dataset collection (FF++, Celeb-DF)', done: true },
  { period: 'Week 3–4',   milestone: 'Dataset preprocessing, face extraction pipeline (MTCNN)', done: true },
  { period: 'Week 5–6',   milestone: 'Baseline transfer-learning models, initial evaluation', done: true },
  { period: 'Week 7–8',   milestone: 'Compression augmentation, compression-aware training', done: true },
  { period: 'Week 9–10',  milestone: 'Grad-CAM integration, cross-dataset experiments', done: true },
  { period: 'Week 11–12', milestone: 'Frontend (DeepGuard), FastAPI backend integration', done: false },
  { period: 'Week 13',    milestone: 'Final report, presentation preparation', done: false },
]

const datasets = [
  {
    name: 'FaceForensics++',
    abbr: 'FF++',
    description:
      'Large-scale forgery detection benchmark with 1 000 real YouTube videos and 4 manipulation methods ' +
      '(DeepFakes, Face2Face, FaceSwap, NeuralTextures) at three compression levels (RAW, c23, c40).',
    videos: '5 000',
    manipulations: 4,
    compressions: 3,
    color: 'border-copper-500/30 bg-copper-500/5',
  },
  {
    name: 'Celeb-DF v2',
    abbr: 'CelebDF',
    description:
      'High-quality deepfakes of celebrities synthesised with an improved deepfake pipeline. ' +
      'Used as an unseen test domain to measure cross-dataset generalisation.',
    videos: '6 229',
    manipulations: 1,
    compressions: 1,
    color: 'border-navy-700 bg-navy-800/40',
  },
]

export default function About() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-20">

      {/* ── Problem Statement ──────────────────────────────────────────── */}
      <section>
        <SectionHeading
          eyebrow="Motivation"
          title={<>The <span className="copper-text">Problem</span></>}
        />
        <FadeUp>
          <Card className="p-7">
            <div className="flex gap-4">
              <div className="w-10 h-10 flex-shrink-0 rounded-xl bg-danger/10 border border-danger/20 flex items-center justify-center">
                <Target size={18} className="text-danger" />
              </div>
              <div className="text-slate-300 leading-relaxed space-y-3 text-sm sm:text-base">
                <p>
                  AI-generated face manipulations — commonly called deepfakes — are increasingly
                  indistinguishable from authentic video and pose serious risks to public trust,
                  election integrity, and personal reputation.
                </p>
                <p>
                  Existing detection models achieve near-perfect accuracy on pristine lab data
                  but collapse under real-world distribution shifts, the most damaging of which
                  is <strong className="text-cream-100">lossy video compression</strong>.
                  Every video shared on WhatsApp, Twitter/X, or Instagram is re-encoded by the
                  platform at high H.264 CRF values, destroying the subtle pixel artefacts that
                  most detectors depend on.
                </p>
                <p>
                  This project addresses the gap by training and evaluating compression-robust
                  deepfake detectors and quantifying their degradation curve across a controlled
                  range of CRF levels.
                </p>
              </div>
            </div>
          </Card>
        </FadeUp>
      </section>

      {/* ── Objectives ─────────────────────────────────────────────────── */}
      <section>
        <SectionHeading eyebrow="Scope" title="Objectives" />
        <div className="space-y-3">
          {objectives.map((obj, i) => (
            <FadeUp key={i} delay={i * 0.06}>
              <div className="flex items-start gap-3 p-4 rounded-xl bg-navy-800/60 border border-navy-700">
                <span className="mt-0.5 w-6 h-6 flex-shrink-0 rounded-full bg-copper-500/15 border border-copper-500/30 flex items-center justify-center text-xs text-copper-400 font-bold">
                  {i + 1}
                </span>
                <p className="text-slate-300 text-sm leading-relaxed">{obj}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ── Datasets ───────────────────────────────────────────────────── */}
      <section>
        <SectionHeading eyebrow="Data" title={<>Datasets</>} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {datasets.map((d, i) => (
            <FadeUp key={d.abbr} delay={i * 0.1}>
              <Card className={`p-6 h-full border ${d.color}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-navy-700 flex items-center justify-center">
                    <Database size={18} className="text-copper-400" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-cream-100">{d.name}</h3>
                    <span className="text-xs text-copper-400 font-mono">{d.abbr}</span>
                  </div>
                </div>
                <p className="text-slate-300 text-sm leading-relaxed mb-4">{d.description}</p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'Videos',         val: d.videos },
                    { label: 'Manipulations',  val: d.manipulations },
                    { label: 'Compressions',   val: d.compressions },
                  ].map(({ label, val }) => (
                    <div key={label} className="bg-navy-800/80 rounded-xl p-2.5 text-center">
                      <div className="font-heading text-lg font-bold copper-text">{val}</div>
                      <div className="text-[10px] text-slate-300">{label}</div>
                    </div>
                  ))}
                </div>
              </Card>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ── Metrics ────────────────────────────────────────────────────── */}
      <section>
        <SectionHeading eyebrow="Evaluation" title={<>Metrics</>} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map((m, i) => (
            <FadeUp key={m.name} delay={i * 0.07}>
              <Card hover className="p-5">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart2 size={15} className="text-copper-400" />
                  <h4 className="font-heading text-sm font-bold text-cream-100">{m.name}</h4>
                </div>
                <p className="text-slate-300 text-xs leading-relaxed">{m.desc}</p>
              </Card>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ── Timeline ───────────────────────────────────────────────────── */}
      <section>
        <SectionHeading eyebrow="Schedule" title="Project Timeline" />
        <div className="relative pl-8 border-l border-navy-700 space-y-6">
          {timeline.map((item, i) => (
            <FadeUp key={i} delay={i * 0.06}>
              <div className="relative">
                {/* dot */}
                <div className={`absolute -left-[2.1rem] w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  item.done
                    ? 'bg-success border-success'
                    : 'bg-navy-800 border-navy-700'
                }`}>
                  {item.done && <CheckCircle2 size={11} className="text-navy-950" />}
                </div>
                <div className="bg-navy-800/60 border border-navy-700 rounded-xl px-5 py-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs font-mono text-copper-400">{item.period}</span>
                    {item.done && (
                      <span className="text-[10px] bg-success/15 text-success rounded-full px-2 py-0.5">Done</span>
                    )}
                  </div>
                  <p className="text-sm text-cream-100 mt-1">{item.milestone}</p>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ── Team ───────────────────────────────────────────────────────── */}
      <section>
        <SectionHeading eyebrow="People" title="Team & Guide" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { name: 'Anand Yadav',      role: 'Student · Co-author',   initials: 'AY', color: 'bg-copper-500' },
            { name: 'Aman Tiwari',      role: 'Student · Co-author',   initials: 'AT', color: 'bg-copper-400' },
            { name: 'Mr. K. Rajkannan', role: 'Project Guide',          initials: 'KR', color: 'bg-navy-700' },
          ].map((p, i) => (
            <FadeUp key={p.name} delay={i * 0.1}>
              <Card hover className="p-6 flex flex-col items-center text-center gap-3">
                <div className={`w-14 h-14 rounded-2xl ${p.color} flex items-center justify-center`}>
                  <span className="font-heading text-lg font-bold text-navy-950">{p.initials}</span>
                </div>
                <div>
                  <h4 className="font-heading text-base font-bold text-cream-100">{p.name}</h4>
                  <p className="text-xs text-slate-300 mt-0.5">{p.role}</p>
                </div>
              </Card>
            </FadeUp>
          ))}
        </div>

        <FadeUp delay={0.3}>
          <div className="mt-6 p-5 rounded-2xl border border-navy-700 bg-navy-800/40 flex items-center gap-3">
            <BookOpen size={18} className="text-copper-400 flex-shrink-0" />
            <p className="text-slate-300 text-sm">
              <strong className="text-cream-100">Institution:</strong> Galgotias University, Greater Noida, UP, India.
              Department of Computer Science & Engineering (AI/ML).
            </p>
          </div>
        </FadeUp>
      </section>

      {/* ── Users icon section (bottom) ────────────────────────────────── */}
      <FadeUp>
        <div
          className="rounded-3xl border border-navy-700 p-10 text-center"
          style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(217,121,47,0.10) 0%, transparent 60%), #0B1733' }}
        >
          <Users size={32} className="text-copper-400 mx-auto mb-4" />
          <h3 className="font-heading text-2xl font-bold text-cream-100 mb-2">
            Robust Deepfake Detection in Facial Videos<br />
            <span className="copper-text">under Compression using Transfer Learning</span>
          </h3>
          <p className="text-slate-300 text-sm max-w-xl mx-auto">
            Final-year B.Tech project · 2024–25 · Galgotias University
          </p>
        </div>
      </FadeUp>
    </div>
  )
}
