import { Link } from 'react-router-dom'
import InteractiveGreetingHero from '../components/InteractiveGreetingHero'

const LANGUAGES = [
  { id: 'python', icon: '🐍', name: 'Python', tag: 'AI & Automation', modules: '10 Modules' },
  { id: 'java', icon: '☕', name: 'Java', tag: 'Enterprise & OOP', modules: '10 Modules' },
  { id: 'cpp', icon: '⚙️', name: 'C++', tag: 'Systems & STL', modules: '10 Modules' },
  { id: 'c', icon: '🔧', name: 'C', tag: 'Memory & Pointers', modules: '10 Modules' },
]

const FEATURES = [
  {
    icon: '📘',
    accent: 'bg-[#FFF1E6] text-[#C24D0E]',
    title: 'Structured Curriculum Tracks',
    body: 'Ten progressive modules per language — from syntax foundations through OOP, error handling, and memory architecture.',
  },
  {
    icon: '💻',
    accent: 'bg-[#EEF4FF] text-[#2563EB]',
    title: 'Live Monaco Code Editor',
    body: 'VS Code’s Monaco engine embedded directly inside every lesson and in a standalone multi-language compiler workspace.',
  },
  {
    icon: '🤖',
    accent: 'bg-[#ECFDF3] text-[#15803D]',
    title: 'RAG-Grounded AI Quizzes',
    body: 'Dynamic certification exams generated on the fly from verified course notes so every attempt tests real understanding.',
  },
  {
    icon: '🎓',
    accent: 'bg-[#FEF3C7] text-[#B45309]',
    title: 'Verifiable PDF Certificates',
    body: 'Pass your track assessment to receive an official downloadable diploma with a unique public verification link.',
  },
]

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-10 pb-16 space-y-12">
      {/* Official Hero Banner matching 3D Bento Visual Identity */}
      <section
        aria-labelledby="home-hero-title"
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#FA9A3E] via-[#F27927] to-[#D95510] text-white shadow-[0_24px_54px_-18px_rgba(217,85,16,0.45)] border border-[#FFBE7B]/40"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 p-7 sm:p-10 lg:p-12">
          <div className="lg:col-span-7 space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold bg-white/18 backdrop-blur-md border border-white/30 text-white rounded-full px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
              <span>Official Coding Academy · Self-Paced · Free to Start</span>
            </div>

            <h1
              id="home-hero-title"
              className="font-display font-extrabold tracking-tight leading-[1.08] text-white"
              style={{ fontSize: 'clamp(2.15rem, 1.5rem + 2.4vw, 3.35rem)' }}
            >
              Explore &amp; Master Coding Skills
            </h1>

            <p className="text-sm sm:text-base text-white/92 max-w-xl leading-relaxed">
              Learn Python, Java, C++, and C through guided modules, 10–20 minute video lessons, a live Monaco IDE, and AI-powered assessments with verifiable certificates.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/languages"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white text-[#B8470B] hover:bg-[#FFF6EB] font-bold text-sm px-6 py-3 shadow-lg transition-all hover:-translate-y-0.5"
              >
                <span>Start Learning</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                to="/workspace"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#181C24]/20 hover:bg-[#181C24]/30 border border-white/35 text-white font-semibold text-sm px-6 py-3 backdrop-blur-sm transition-all"
              >
                <span>Open Compiler Workspace</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-white/90">
              <span>✓ 4 Core Languages</span>
              <span>✓ 40 Interactive Modules</span>
              <span>✓ Live AI Study Buddy</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[380px] aspect-[4/3] rounded-[1.75rem] overflow-hidden shadow-2xl border-2 border-white/35 bg-[#F58A2C]">
              <img
                src={`${import.meta.env.BASE_URL}illustrations/hero-explore.jpg`}
                alt="Learners exploring programming tracks with a friendly coding robot"
                width="760"
                height="570"
                fetchPriority="high"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bento Hub Grid (Inspired directly by Daily Challenge / Topic Categories / Community) */}
      <section aria-label="Learning hubs" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Daily Challenge Card */}
        <Link
          to="/arcade"
          className="lg:col-span-5 group relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#3B7AF5] to-[#1D4ED8] text-white p-7 flex flex-col justify-between shadow-[0_20px_44px_-16px_rgba(37,99,235,0.42)] hover:-translate-y-1 transition-all"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider bg-white/18 border border-white/25 rounded-full px-3 py-1 mb-3">
                Daily Practice
              </span>
              <h2 className="font-display text-2xl font-extrabold text-white">Daily Challenge</h2>
              <p className="text-sm text-white/88 mt-1.5 leading-relaxed max-w-xs">
                Sharpen debugging reflexes with Speed Bug Hunt, Output Oracle &amp; Code Assembler.
              </p>
            </div>
            <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg group-hover:translate-x-1 transition-transform shrink-0" aria-hidden="true">
              ›
            </span>
          </div>

          <div className="mt-6 rounded-2xl overflow-hidden border border-white/25 aspect-[16/10] bg-[#2563EB]">
            <img
              src={`${import.meta.env.BASE_URL}illustrations/daily-challenge.jpg`}
              alt="Daily coding challenge notebook and checklist"
              width="640"
              height="400"
              className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
            />
          </div>
        </Link>

        {/* Right Stack: Topic Categories + Community */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="card p-6 sm:p-7 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#181C24]">Topic Categories</h2>
                <p className="text-xs text-[#6A7385] mt-0.5">Select a programming language track to begin</p>
              </div>
              <Link
                to="/languages"
                className="text-xs font-bold text-[#D95B16] hover:text-[#B8470B] inline-flex items-center gap-1"
              >
                <span>All Tracks</span>
                <span aria-hidden="true">›</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {LANGUAGES.map((lang) => (
                <Link
                  key={lang.id}
                  to={`/course/${lang.id}`}
                  className="group rounded-2xl bg-[#FAF5EC] hover:bg-[#FFF1E6] border border-[#E6DAC6] hover:border-[#F47C2C]/60 p-4 transition-all flex flex-col justify-between"
                >
                  <div className="text-3xl mb-2.5 group-hover:scale-110 transition-transform" aria-hidden="true">
                    {lang.icon}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-sm text-[#181C24] group-hover:text-[#B8470B]">
                      {lang.name}
                    </h3>
                    <p className="text-[11px] text-[#6A7385] mt-0.5">{lang.tag}</p>
                    <p className="text-[10px] font-semibold text-[#D95B16] mt-2">{lang.modules}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Link
              to="/leaderboard"
              className="card-warm p-6 hover:border-[#F47C2C]/60 hover:shadow-md transition-all flex items-center justify-between gap-4 group"
            >
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#B8470B] bg-[#FFF1E6] border border-[#F47C2C]/30 rounded-full px-2.5 py-0.5 mb-2">
                  Rankings &amp; Peers
                </span>
                <h2 className="font-display text-lg font-extrabold text-[#181C24]">Community</h2>
                <p className="text-xs text-[#4A5262] mt-1">
                  Compare XP, quiz averages, and earned certificates on the global board.
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-white border border-[#E6DAC6] flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform" aria-hidden="true">
                🏆
              </div>
            </Link>

            <Link
              to="/videos"
              className="card-warm p-6 hover:border-[#2563EB]/50 hover:shadow-md transition-all flex items-center justify-between gap-4 group"
            >
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#2563EB] bg-[#EEF4FF] border border-[#2563EB]/25 rounded-full px-2.5 py-0.5 mb-2">
                  10–20 Min Chapters
                </span>
                <h2 className="font-display text-lg font-extrabold text-[#181C24]">Video Microlessons</h2>
                <p className="text-xs text-[#4A5262] mt-1">
                  Watch concise visual walkthroughs in Kannada, Simple English, or Global styles.
                </p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-white border border-[#E6DAC6] flex items-center justify-center text-2xl shrink-0 group-hover:scale-105 transition-transform" aria-hidden="true">
                📺
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Personalized Learning Companion */}
      <InteractiveGreetingHero />

      {/* Platform Features Overview */}
      <section aria-labelledby="features-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#D95B16]">Why CodePath</p>
            <h2 id="features-heading" className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24] mt-1">
              Everything you need in one structured platform
            </h2>
          </div>
          <Link to="/dashboard" className="text-xs font-bold text-[#2563EB] hover:underline">
            View Progress Dashboard →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f) => (
            <div key={f.title} className="card p-6 hover:-translate-y-0.5 transition-transform">
              <div className={`w-11 h-11 rounded-2xl ${f.accent} flex items-center justify-center text-xl mb-4`} aria-hidden="true">
                {f.icon}
              </div>
              <h3 className="font-display text-[#181C24] font-bold text-base">{f.title}</h3>
              <p className="text-[#4A5262] text-xs sm:text-sm mt-2 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
