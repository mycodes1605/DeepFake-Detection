import { Shield, Github, Mail } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-navy-900 border-t border-navy-700 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Shield size={18} className="text-copper-500" />
              <span className="font-heading text-lg font-bold">
                <span className="copper-text">Deep</span>
                <span className="text-cream-100">Guard</span>
              </span>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              Robust deepfake detection in facial videos under compression
              using transfer learning. Final-year AI project.
            </p>
          </div>

          {/* Nav */}
          <div>
            <h4 className="text-cream-100 font-semibold mb-3 text-sm uppercase tracking-widest">Pages</h4>
            <ul className="space-y-2">
              {[
                { to: '/',               label: 'Home' },
                { to: '/detect',         label: 'Detect' },
                { to: '/robustness-lab', label: 'Robustness Lab' },
                { to: '/models',         label: 'Models' },
                { to: '/about',          label: 'About' },
              ].map(l => (
                <li key={l.to}>
                  <NavLink
                    to={l.to}
                    end={l.to === '/'}
                    className="text-slate-300 hover:text-copper-400 text-sm transition-colors"
                  >
                    {l.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Team */}
          <div>
            <h4 className="text-cream-100 font-semibold mb-3 text-sm uppercase tracking-widest">Team</h4>
            <ul className="space-y-1 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-copper-500 inline-block" />
                Anand Yadav
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-copper-500 inline-block" />
                Aman Tiwari
              </li>
            </ul>
            <p className="mt-3 text-sm text-slate-300">
              <span className="text-copper-300">Guide:</span> Mr. K. Rajkannan
            </p>
            <p className="mt-1 text-sm text-slate-300">Galgotias University</p>
            <div className="mt-4 flex gap-3">
              <a href="mailto:" aria-label="Email" className="p-2 rounded-lg bg-navy-800 border border-navy-700 text-slate-300 hover:text-copper-400 hover:border-copper-500 transition-colors">
                <Mail size={15} />
              </a>
              <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub" className="p-2 rounded-lg bg-navy-800 border border-navy-700 text-slate-300 hover:text-copper-400 hover:border-copper-500 transition-colors">
                <Github size={15} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-navy-700 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300">
          <p>© 2025 DeepGuard · Galgotias University · All rights reserved.</p>
          <p>Built with React · Vite · TypeScript · Tailwind CSS</p>
        </div>
      </div>
    </footer>
  )
}
