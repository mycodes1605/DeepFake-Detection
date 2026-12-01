import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import Footer from './components/Footer'

const Home          = lazy(() => import('./pages/Home'))
const Detect        = lazy(() => import('./pages/Detect'))
const RobustnessLab = lazy(() => import('./pages/RobustnessLab'))
const Models        = lazy(() => import('./pages/Models'))
const About         = lazy(() => import('./pages/About'))

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -10, transition: { duration: 0.2 } },
}

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 rounded-full border-2 border-navy-700 border-t-copper-500 animate-spin" />
    </div>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit">
        <Suspense fallback={<PageLoader />}>
          <Routes location={location}>
            <Route path="/"               element={<Home />} />
            <Route path="/detect"         element={<Detect />} />
            <Route path="/robustness-lab" element={<RobustnessLab />} />
            <Route path="/models"         element={<Models />} />
            <Route path="/about"          element={<About />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="page-bg min-h-screen flex flex-col font-body">
        <Navbar />
        <main className="flex-1">
          <AnimatedRoutes />
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
