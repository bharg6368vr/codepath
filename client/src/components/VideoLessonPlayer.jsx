import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { getVideoForModule, VIDEO_VOICE_MODES } from '../data/videoLessons'

export default function VideoLessonPlayer({ languageId, moduleOrder, moduleTitle }) {
  const [voiceMode, setVoiceMode] = useState('kannada')
  const videoData = getVideoForModule(languageId, moduleOrder, voiceMode, moduleTitle)

  const embedUrl = `https://www.youtube.com/embed/${videoData.videoId}?start=${videoData.start}&rel=0&modestbranding=1&enablejsapi=1`
  const directYoutubeUrl = `https://www.youtube.com/watch?v=${videoData.videoId}${videoData.start > 0 ? `&t=${videoData.start}s` : ''}`

  return (
    <div className="card overflow-hidden animate-fade-in-up">
      <div className="bg-[#FAF5EC] px-5 py-4 border-b border-[#E6DAC6] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl" aria-hidden="true">{videoData.icon}</span>
          <div>
            <div className="flex items-center flex-wrap gap-2">
              <h2 className="font-display text-sm sm:text-base font-extrabold text-[#181C24]">
                Visual Video Lesson: {videoData.title}
              </h2>
              <span className="text-[11px] bg-[#FEF3C7] text-[#B45309] border border-[#D97706]/30 px-2.5 py-0.5 rounded-full font-bold">
                ⚡ {videoData.duration} Microlesson
              </span>
              <Link
                to={`/videos?lang=${languageId}&module=${moduleOrder}&voice=${voiceMode}`}
                className="text-[11px] bg-[#FFF1E6] hover:bg-[#FFE6D1] text-[#B8470B] border border-[#F47C2C]/35 px-2.5 py-0.5 rounded-full font-bold transition"
              >
                📺 Video Hub ↗
              </Link>
              <a
                href={directYoutubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full font-bold transition"
              >
                ▶️ YouTube ↗
              </a>
            </div>
            <p className="text-xs text-[#6A7385] mt-0.5">
              Instructor / Track: <span className="text-[#D95B16] font-semibold">{videoData.instructor}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-full border border-[#E6DAC6] self-start sm:self-auto">
          {VIDEO_VOICE_MODES.map((mode) => (
            <button
              type="button"
              key={mode.id}
              onClick={() => setVoiceMode(mode.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                voiceMode === mode.id
                  ? 'bg-[#D95B16] text-white shadow-xs'
                  : 'text-[#4A5262] hover:text-[#181C24]'
              }`}
            >
              {mode.shortLabel || mode.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {voiceMode === 'kannada' && (
        <div className="bg-[#FEF3C7]/60 border-b border-[#D97706]/25 px-5 py-2 flex items-center justify-between text-xs text-[#92400E]">
          <div className="flex items-center gap-2 font-semibold">
            <span>🟡🔴</span>
            <span>ಕನ್ನಡದಲ್ಲಿ ಕಲಿಯಿರಿ: 10–20 ನಿಮಿಷಗಳ ಬೈಟ್-ಸೈಜ್ಡ್ ಮೈಕ್ರೋಲೆಸನ್ (Kannada Microlesson Mode Active)</span>
          </div>
          <span className="hidden sm:inline-block text-[11px] bg-white px-2.5 py-0.5 rounded-full border border-[#D97706]/30 font-bold">
            MicroDegree &amp; Kaliyona
          </span>
        </div>
      )}

      <div className="relative w-full pb-[56.25%] bg-black">
        <iframe
          key={`${languageId}-${moduleOrder}-${voiceMode}-${videoData.videoId}`}
          src={embedUrl}
          title={videoData.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute top-0 left-0 w-full h-full border-0"
        />
      </div>

      <div className="p-5 bg-white flex flex-col sm:flex-row items-start justify-between gap-4 border-t border-[#E6DAC6]">
        <div className="flex items-start gap-3">
          <span className="text-2xl mt-0.5" aria-hidden="true">💡</span>
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-[#D95B16]">
              Visual Concept Summary
            </p>
            <p className="text-sm text-[#181C24] leading-relaxed">{videoData.summary}</p>
            <p className="text-xs text-[#6A7385] pt-0.5">
              Tip: Switch between Kannada, Simple &amp; Friendly, Ultra-Visual, and Global modes above anytime.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <div className="text-xs font-mono font-bold text-[#B45309] bg-[#FEF3C7] border border-[#D97706]/30 px-3 py-1 rounded-full">
            ⚡ {videoData.duration} Microlesson
          </div>
          <div className="text-xs font-mono font-semibold text-[#15803D] bg-[#ECFDF3] border border-[#15803D]/25 px-3 py-1 rounded-full">
            ⏱️ Starts at {Math.floor(videoData.start / 60)}:{(videoData.start % 60).toString().padStart(2, '0')}
          </div>
          <a
            href={directYoutubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-[#2563EB] hover:underline mt-0.5"
          >
            Watch on YouTube ↗
          </a>
        </div>
      </div>
    </div>
  )
}
