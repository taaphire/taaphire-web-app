'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';

export default function AICareerTab({ profile }: { profile: any }) {
  const [activeView, setActiveView] = useState<'profile' | 'coach'>('profile');
  
  // Profile State
  const [profileAnalysis, setProfileAnalysis] = useState<any>(null);
  const [analyzingProfile, setAnalyzingProfile] = useState(false);

  // Chat State
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: `Hi ${profile?.fullName?.split(' ')[0] || 'there'}! I'm your TaapHire AI Career Assistant. I can help you optimize your profile, understand remote work requirements, or suggest skills to accelerate your career. What would you like to know?` }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (profile?.aiProfileAnalysis?.result) {
      setProfileAnalysis(profile.aiProfileAnalysis);
    }
  }, [profile]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleAnalyzeProfile = async () => {
    setAnalyzingProfile(true);
    try {
      const res = await fetch('/api/ai/profile/analyze', { 
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: profile.email }), // ✅ Ensures email is sent to prevent 400 error
      });
      const data = await res.json();
      if (res.ok) {
        setProfileAnalysis(data);
      } else {
        alert(data.error || 'Failed to analyze profile');
      }
    } catch (e) { 
      alert('Failed to analyze profile'); 
    } finally { 
      setAnalyzingProfile(false); 
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, email: profile.email }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(prev => [...prev, { role: 'ai', text: data.response }]);
      } else {
        setMessages(prev => [...prev, { role: 'ai', text: 'TaapHire AI is temporarily unavailable. Please try again.' }]);
      }
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', text: 'TaapHire AI is temporarily unavailable. Please try again.' }]);
    } finally {
      setChatLoading(false);
    }
  };

  const suggestedPrompts = [
    "How can I improve my TaapHire profile?",
    "What skills should I learn next based on my profile?",
    "What are the key requirements for remote work?",
    "How do I get verified on TaapHire?"
  ];

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800 pb-1">
        <button 
          onClick={() => setActiveView('profile')}
          className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeView === 'profile' ? 'border-[#0D9488] text-[#0D9488]' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
        >
          AI Profile Analysis
        </button>
        <button 
          onClick={() => setActiveView('coach')}
          className={`pb-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeView === 'coach' ? 'border-[#0D9488] text-[#0D9488]' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
        >
          TaapHire AI Assistant
        </button>
      </div>

      {/* VIEW 1: Enhanced Profile Analysis */}
      {activeView === 'profile' && (
        <div className="space-y-6">
          {!profileAnalysis ? (
            <div className="text-center py-16 bg-white dark:bg-[#111827] rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
              <div className="w-16 h-16 bg-[#0D9488]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="text-lg font-semibold mb-2 text-[#111827] dark:text-white">AI Career Profile</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md mx-auto">Get a personalized score, skills rating, and actionable steps to accelerate your remote work career on TaapHire.</p>
              <Button onClick={handleAnalyzeProfile} disabled={analyzingProfile} className="bg-[#0D9488] hover:bg-[#0F766E]">
                {analyzingProfile ? 'Analyzing...' : 'Analyze My Profile'}
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {/* Score Card */}
              <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800 text-center">
                <div className="text-5xl font-bold text-[#0D9488] mb-2">{profileAnalysis.score}/100</div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">Overall Profile Strength</p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mt-4">
                  <div className="bg-[#0D9488] h-3 rounded-full transition-all duration-1000" style={{ width: `${profileAnalysis.score}%` }} />
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="md:col-span-2 bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-bold mb-3 text-green-600 dark:text-green-400 flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      Your Strengths
                    </h4>
                    <ul className="space-y-2">
                      {profileAnalysis.result.strengths?.map((s: string, i: number) => (
                        <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                          <span className="text-green-500 mt-1">•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-bold mb-3 text-yellow-600 dark:text-yellow-400 flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                      Areas to Improve
                    </h4>
                    <ul className="space-y-2">
                      {profileAnalysis.result.weaknesses?.map((w: string, i: number) => (
                        <li key={i} className="text-sm text-gray-600 dark:text-gray-300 flex items-start gap-2">
                          <span className="text-yellow-500 mt-1">•</span> {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Skills Rating */}
              <div className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-200 dark:border-gray-800">
                <h4 className="font-bold mb-4 text-[#111827] dark:text-white">Skills Demand Rating</h4>
                <div className="space-y-3">
                  {profileAnalysis.result.skillsRating && Object.entries(profileAnalysis.result.skillsRating).map(([skill, rating]: [string, any]) => (
                    <div key={skill}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-gray-700 dark:text-gray-300 capitalize">{skill}</span>
                        <span className="text-[#0D9488] font-bold">{rating}/10</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div className="bg-[#0D9488] h-2 rounded-full" style={{ width: `${(rating / 10) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Accelerator Skills */}
              <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-2xl border border-purple-200 dark:border-purple-800">
                <h4 className="font-bold mb-3 text-purple-800 dark:text-purple-400 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  Accelerator Skills
                </h4>
                <p className="text-sm text-purple-700 dark:text-purple-300 mb-3">Learn these to fast-track your remote work access:</p>
                <div className="flex flex-wrap gap-2">
                  {profileAnalysis.result.acceleratorSkills?.map((skill: string, i: number) => (
                    <span key={i} className="px-3 py-1.5 bg-white dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-sm font-medium rounded-full border border-purple-200 dark:border-purple-700">
                      🚀 {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* TaapHire Pro Tips */}
              <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-200 dark:border-blue-800">
                <h4 className="font-bold mb-3 text-blue-800 dark:text-blue-400 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                  TaapHire Pro Tips
                </h4>
                <ul className="space-y-2">
                  {profileAnalysis.result.taaphireTips?.map((tip: string, i: number) => (
                    <li key={i} className="text-sm text-blue-700 dark:text-blue-300 flex items-start gap-2">
                      <span className="text-blue-500 mt-1">💡</span> {tip}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: TaapHire AI Assistant Chat */}
      {activeView === 'coach' && (
        <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-200 dark:border-gray-800 flex flex-col h-[650px]">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 rounded-t-2xl">
            <h3 className="font-bold text-[#111827] dark:text-white flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              TaapHire AI Assistant
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Expert in remote work, TaapHire platform, and career growth</p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-[#0D9488] text-white rounded-br-none' 
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-none'
                }`}>
                  {msg.text.split('\n').map((line, idx) => (
                    <p key={idx} className={idx > 0 ? 'mt-2' : ''}>{line}</p>
                  ))}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded-2xl rounded-bl-none">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Suggested Prompts */}
          {messages.length <= 1 && (
            <div className="px-4 pb-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">Try asking:</p>
              <div className="flex flex-wrap gap-2">
                {suggestedPrompts.map((prompt) => (
                  <button 
                    key={prompt} 
                    onClick={() => setChatInput(prompt)} 
                    className="text-xs bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-2 rounded-full transition-colors border border-gray-200 dark:border-gray-700"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chat Input */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 flex gap-2">
            <input 
              value={chatInput} 
              onChange={(e) => setChatInput(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
              placeholder="Ask about TaapHire, remote work, or your career..." 
              className="flex-1 p-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#0B1121] text-sm focus:ring-2 focus:ring-[#0D9488] focus:border-transparent outline-none"
            />
            <Button 
              onClick={handleSendMessage} 
              disabled={chatLoading || !chatInput.trim()} 
              className="bg-[#0D9488] hover:bg-[#0F766E] px-6"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </Button>
          </div> {/* ✅ FIXED TYPO HERE: was </div8> */}
        </div>
      )}
    </div>
  );
}