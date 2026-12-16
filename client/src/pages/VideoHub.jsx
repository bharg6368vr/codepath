import React, { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LANGUAGE_VIDEO_COURSES, VIDEO_VOICE_MODES } from '../data/videoLessons'

export default function VideoHub() {
  const [searchParams, setSearchParams] = useSearchParams()
  const urlLang = searchParams.get('lang')
  const urlMod = searchParams.get('module')
  const urlVoice = searchParams.get('voice')

  const [selectedLang, setSelectedLang] = useState(() => {
    if (urlLang && LANGUAGE_VIDEO_COURSES[urlLang]) return urlLang
    if (urlLang === 'c++') return 'cpp'
    return 'python'
  })
  const [activeModuleOrder, setActiveModuleOrder] = useState(() => urlMod || '1')
  const [voiceMode, setVoiceMode] = useState(() => urlVoice || 'kannada')

  useEffect(() => {
    const l = searchParams.get('lang')
    const m = searchParams.get('module')
    const v = searchParams.get('voice')
    if (l) {
      const normalized = l === 'c++' ? 'cpp' : l
      if (LANGUAGE_VIDEO_COURSES[normalized]) setSelectedLang(normalized)
    }
    if (m) setActiveModuleOrder(m)
    if (v) setVoiceMode(v)
  }, [searchParams])

  const handleSelectLang = (langKey) => {
    setSelectedLang(langKey)
    setActiveModuleOrder('1')
    setSearchParams({ lang: langKey, module: '1', voice: voiceMode }, { replace: true })
  }

  const handleSelectModule = (modOrder) => {
    setActiveModuleOrder(modOrder)
    setSearchParams({ lang: selectedLang, module: modOrder, voice: voiceMode }, { replace: true })
  }

  const handleSelectVoice = (modeId) => {
    setVoiceMode(modeId)
    setSearchParams({ lang: selectedLang, module: activeModuleOrder, voice: modeId }, { replace: true })
  }

  const currentCourse = LANGUAGE_VIDEO_COURSES[selectedLang] || LANGUAGE_VIDEO_COURSES.python
  const currentSource =
    currentCourse.sources[voiceMode] ||
    currentCourse.sources.kannada ||
    currentCourse.sources.simple_friendly ||
    Object.values(currentCourse.sources)[0]
  const currentModuleVideo = currentSource.modules?.[activeModuleOrder] ||
    currentSource.modules?.['1'] || {
      videoId: currentSource.mainVideoId,
      start: 0,
      duration: '15 mins',
      title: `${currentCourse.languageName} Overview`,
      summary: currentCourse.overview,
    }

  const embedUrl = `https://www.youtube.com/embed/${currentModuleVideo.videoId}?rel=0&modestbranding=1&enablejsapi=1`
  const directYoutubeUrl = `https://www.youtube.com/watch?v=${currentModuleVideo.videoId}`

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 animate-fade-in-up">
      <div className="card p-6 sm:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-[#FFF1E6] border border-[#F47C2C]/35 text-[#B8470B] text-xs font-bold uppercase rounded-full">
              ⚡ 10–20 Min Microlessons Hub
            </span>
            <span className="px-3 py-1 bg-[#FEF3C7] border border-[#D97706]/30 text-[#92400E] text-xs font-bold uppercase rounded-full">
              🟡🔴 ಕನ್ನಡ Included
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#181C24]">
            Visual Programming Microlessons
          </h1>
          <p className="text-[#4A5262] text-sm mt-1">
            Bite-sized 10 to 20-minute chapters designed for clarity and zero burnout.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF5EC] p-1.5 rounded-2xl border border-[#E6DAC6] self-start md:self-auto">
          {Object.keys(LANGUAGE_VIDEO_COURSES).map((langKey) => {
            const course = LANGUAGE_VIDEO_COURSES[langKey]
            const isSelected = selectedLang === langKey
            return (
              <button
                type="button"
                key={langKey}
                onClick={() => handleSelectLang(langKey)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isSelected ? 'bg-[#D95B16] text-white shadow-xs' : 'text-[#4A5262] hover:text-[#181C24]'
                }`}
              >
                <span>{course.icon}</span>
                <span>{course.languageName}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="card-warm p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="text-2xl" aria-hidden="true">🎯</span>
          <div className="text-[#4A5262]">
            <strong className="text-[#B8470B]">Why Microlessons? </strong>
            Focused 10–20 minute chapters help you grasp one core concept, practice it immediately, and retain it permanently.
          </div>
        </div>
        <span className="shrink-0 bg-white text-[#B8470B] px-3 py-1 rounded-full font-bold border border-[#E6DAC6]">
          ⏱️ 10–20 Mins Only
        </span>
      </div>

      <div className="card p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#181C24] font-semibold">
          <span aria-hidden="true">🎙️</span>
          <span>Choose Explainer Language &amp; Style:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {VIDEO_VOICE_MODES.map((mode) => (
            <button
              type="button"
              key={mode.id}
              onClick={() => handleSelectVoice(mode.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                voiceMode === mode.id
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'bg-[#FAF5EC] text-[#4A5262] hover:text-[#181C24] border border-[#E6DAC6]'
              }`}
            >
              <span>{mode.label}</span>
              {mode.badge && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
                    voiceMode === mode.id ? 'bg-white/20 text-white' : 'bg-white text-[#6A7385]'
                  }`}
                >
                  {mode.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="card overflow-hidden">
          <div className="bg-[#FAF5EC] px-6 py-4 border-b border-[#E6DAC6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#181C24] flex items-center gap-2">
                <span>{currentCourse.icon}</span>
                <span>{currentCourse.languageName}: {currentModuleVideo.title}</span>
              </h2>
              <p className="text-xs text-[#6A7385] mt-0.5">
                Instructor / Channel: <span className="text-[#D95B16] font-semibold">{currentSource.instructor}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#B45309] bg-[#FEF3C7] border border-[#D97706]/30 px-3 py-1 rounded-full">
                ⚡ {currentModuleVideo.duration || '16 mins'}
              </span>
              <a
                href={directYoutubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1 rounded-full transition"
              >
                ▶️ Open on YouTube ↗
              </a>
            </div>
          </div>

          {voiceMode === 'kannada' && (
            <div className="bg-[#FEF3C7]/60 border-b border-[#D97706]/25 px-6 py-2.5 flex items-center justify-between text-xs text-[#92400E] font-semibold">
              <span>🟡🔴 ಕನ್ನಡದಲ್ಲಿ ಕಲಿಯಿರಿ • 15–20 ನಿಮಿಷಗಳ ಪ್ರತ್ಯೇಕ ಮೈಕ್ರೋಲೆಸನ್ ({currentCourse.languageName} Kannada Track)</span>
            </div>
          )}

          <div className="relative w-full pb-[56.25%] bg-black">
            <iframe
              key={`${selectedLang}-${activeModuleOrder}-${voiceMode}-${currentModuleVideo.videoId}`}
              src={embedUrl}
              title={currentModuleVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute top-0 left-0 w-full h-full border-0"
            />
          </div>

          <div className="p-6 bg-white border-t border-[#E6DAC6] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#D95B16]">
              💡 Visual Concept Summary
            </h3>
            <p className="text-sm text-[#181C24] leading-relaxed">{currentModuleVideo.summary}</p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={directYoutubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition"
              >
                ▶️ Watch on YouTube ↗
              </a>
              <Link to={`/course/${selectedLang}`} className="btn-primary py-2 px-5 text-xs">
                Practice in Course →
              </Link>
              <Link to={`/quiz/${selectedLang}`} className="btn-secondary py-2 px-5 text-xs">
                Test Yourself in Quiz
              </Link>
            </div>
          </div>
        </div>

        <aside className="card p-5 space-y-4">
          <div className="border-b border-[#EFE5D5] pb-3">
            <h3 className="font-display text-sm font-extrabold text-[#181C24] flex items-center justify-between">
              <span>📚 {currentCourse.languageName} Chapters</span>
              <span className="text-xs bg-[#FFF1E6] text-[#B8470B] px-2.5 py-0.5 rounded-full font-bold">
                10 Lessons
              </span>
            </h3>
            <p className="text-xs text-[#6A7385] mt-1">Click any topic to switch chapters.</p>
          </div>

          <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            {Object.entries(currentSource.modules || {}).map(([orderKey, mod]) => {
              const isActive = activeModuleOrder === orderKey
              const mins = Math.floor(mod.start / 60)
              const secs = (mod.start % 60).toString().padStart(2, '0')

              return (
                <button
                  type="button"
                  key={orderKey}
                  onClick={() => handleSelectModule(orderKey)}
                  className={`w-full text-left p-3.5 rounded-2xl transition flex items-start justify-between gap-3 cursor-pointer border ${
                    isActive
                      ? 'bg-[#FFF1E6] border-[#F47C2C] text-[#181C24]'
                      : 'bg-[#FAF5EC]/60 border-[#E6DAC6] text-[#4A5262] hover:bg-[#FAF5EC]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                          isActive ? 'bg-[#D95B16] text-white' : 'bg-white border border-[#E6DAC6] text-[#4A5262]'
                        }`}
                      >
                        #{orderKey}
                      </span>
                      <p className="text-xs font-bold text-[#181C24] leading-tight">{mod.title}</p>
                    </div>
                    <p className="text-[11px] text-[#6A7385] line-clamp-1">{mod.summary}</p>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] font-bold text-[#B45309] bg-[#FEF3C7] px-2 py-0.5 rounded-full">
                      {mod.duration || '16 mins'}
                    </span>
                    <span className="text-[10px] font-mono text-[#6A7385]">
                      {mod.start > 0 ? `${mins}:${secs}` : 'Video'}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        </aside>
      </div>
    </div>
  )
}
