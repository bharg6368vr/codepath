import React, { useState } from 'react';
import client from '../api/client';

export default function CodeReviewPanel({ isOpen, onClose }) {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [activeTab, setActiveTab] = useState('explain'); // explain, review, debug
  const [error, setError] = useState('');
  const [debugError, setDebugError] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const languages = ['python', 'java', 'cpp', 'c', 'javascript'];

  const handleExplainCode = async () => {
    if (!code.trim()) {
      setError('Please paste some code first!');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await client.post('/code-review/explain-code', {
        code,
        language
      });

      setResult({
        type: 'explanation',
        explanation: response.data.explanation,
        improvements: response.data.suggested_improvements,
        demoMode: response.data.demo_mode
      });
    } catch (err) {
      setError('Error explaining code. Please try again.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCodeReview = async () => {
    if (!code.trim()) {
      setError('Please paste some code first!');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await client.post('/code-review/code-review', {
        code,
        language
      });

      setResult({
        type: 'review',
        review: response.data.review,
        score: response.data.score,
        demoMode: response.data.demo_mode
      });
    } catch (err) {
      setError('Error reviewing code. Please try again.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDebugHelp = async () => {
    if (!code.trim() || !debugError.trim()) {
      setError('Please paste code and error message!');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const response = await client.post('/code-review/debug-help', {
        code,
        error: debugError,
        language
      });

      setResult({
        type: 'debug',
        solution: response.data.solution,
        demoMode: response.data.demo_mode
      });
    } catch (err) {
      setError('Error getting debug help. Please try again.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#181C24]/45 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in-up">
      <div className="bg-white border border-[#E6DAC6] rounded-3xl shadow-2xl max-w-4xl w-full max-h-[85dvh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-[#FAF5EC] px-6 py-4 border-b border-[#E6DAC6] flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <span className="text-xl">💻</span>
            <h2 className="font-display text-base font-extrabold text-[#181C24]">AI Code Review &amp; Debug Assistant</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Code Review"
            className="text-[#4A5262] hover:text-[#181C24] text-lg hover:bg-[#E6DAC6]/50 w-8 h-8 flex items-center justify-center rounded-full cursor-pointer transition"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Left Side - Input */}
          <div className="flex-1 border-b md:border-b-0 md:border-r border-[#E6DAC6] p-5 overflow-y-auto space-y-4">
            {/* Language Selection */}
            <div>
              <label className="field-label">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="field-input text-xs py-2"
              >
                {languages.map(lang => (
                  <option key={lang} value={lang}>{lang.toUpperCase()}</option>
                ))}
              </select>
            </div>

            {/* Code Input */}
            <div>
              <label className="field-label">Your Code</label>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste your code snippet here..."
                rows={6}
                className="field-input font-mono text-xs resize-none"
              />
            </div>

            {/* Debug Error (only for debug tab) */}
            {activeTab === 'debug' && (
              <div>
                <label className="field-label">Error Message / Stack Trace</label>
                <textarea
                  value={debugError}
                  onChange={(e) => setDebugError(e.target.value)}
                  placeholder="Paste the error message you are seeing..."
                  rows={3}
                  className="field-input font-mono text-xs resize-none"
                />
              </div>
            )}

            {/* Tabs and Buttons */}
            <div className="space-y-3 pt-1">
              <div className="flex gap-1.5 bg-[#FAF5EC] p-1 rounded-full border border-[#E6DAC6]">
                {[
                  { id: 'explain', label: '📖 Explain' },
                  { id: 'review', label: '🔍 Review' },
                  { id: 'debug', label: '🐛 Debug' }
                ].map(tab => (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#D95B16] text-white shadow-xs'
                        : 'text-[#4A5262] hover:text-[#181C24]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'explain') handleExplainCode();
                  else if (activeTab === 'review') handleCodeReview();
                  else handleDebugHelp();
                }}
                disabled={loading || !code.trim()}
                className="btn-primary w-full py-2.5 text-xs"
              >
                {loading ? 'Analyzing with AI...' : `Run ${activeTab.toUpperCase()} Analysis →`}
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 p-3 rounded-xl">
                <p className="text-red-700 text-xs font-medium">{error}</p>
              </div>
            )}
          </div>

          {/* Right Side - Result */}
          <div className="flex-1 bg-[#FAF5EC]/50 p-5 overflow-y-auto">
            {result ? (
              <div className="space-y-4">
                {result.demoMode && (
                  <div className="bg-[#FEF3C7] border border-[#D97706]/30 p-3 rounded-xl text-xs text-[#92400E] font-medium">
                    💡 Local Analysis Mode — Add GEMINI_API_KEY for cloud AI intelligence.
                  </div>
                )}

                {result.type === 'explanation' && (
                  <>
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#D95B16]">📖 Explanation</h3>
                      <p className="text-xs text-[#181C24] leading-relaxed whitespace-pre-wrap">{result.explanation}</p>
                    </div>
                    {result.improvements && (
                      <div className="space-y-2 pt-3 border-t border-[#E6DAC6]">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">💡 Suggested Improvements</h3>
                        <p className="text-xs text-[#4A5262] whitespace-pre-wrap leading-relaxed">{result.improvements}</p>
                      </div>
                    )}
                  </>
                )}

                {result.type === 'review' && (
                  <>
                    <div className="bg-[#ECFDF3] border border-[#15803D]/25 p-3 rounded-2xl flex items-center justify-between">
                      <span className="text-xs text-[#181C24] font-semibold">Quality Score:</span>
                      <span className="text-lg font-extrabold text-[#15803D]">{result.score}/10</span>
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#D95B16]">🔍 Code Review</h3>
                      <p className="text-xs text-[#181C24] whitespace-pre-wrap leading-relaxed">{result.review}</p>
                    </div>
                  </>
                )}

                {result.type === 'debug' && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">🐛 Debug Solution</h3>
                    <p className="text-xs text-[#181C24] whitespace-pre-wrap leading-relaxed font-mono bg-white p-3.5 rounded-2xl border border-[#E6DAC6]">
                      {result.solution}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center text-[#6A7385] py-12">
                <span className="text-3xl mb-2 block">✨</span>
                <p className="text-xs font-bold text-[#181C24]">Ready for Analysis</p>
                <p className="text-[11px] text-[#6A7385] mt-1 max-w-xs">
                  Paste your code on the left and choose Explain, Review, or Debug.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
