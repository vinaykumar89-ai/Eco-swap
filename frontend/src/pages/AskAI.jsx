import React, { useState, useRef, useEffect } from 'react'
import { Send, Bot, Sparkles, User, Info } from 'lucide-react'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const AskAI = ({ user }) => {
  const [messages, setMessages] = useState([
    { role: 'ai', content: "Hello! I'm your EcoBot assistant. I can help you find items on campus, calculate your eco-impact, or answer questions about how EcoSwap works. What's on your mind?" }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleAsk = async (e) => {
    e.preventDefault()
    if (!input.trim() || loading) return

    const userMsg = input.trim()
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setInput('')
    setLoading(true)

    try {
      const res = await axios.post(`${API_URL}/ai/ask-ai/`, { message: userMsg, user_id: user?.user_id || 1 })
      setMessages(prev => [...prev, { role: 'ai', content: res.data.reply }])
    } catch (err) {
      console.error(err)
      setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I'm having trouble connecting to the AI brain right now. Please try again later!" }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 flex flex-col h-[calc(100vh-170px)]">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-slate-950 shadow-lg shadow-emerald-500/25">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-100">Ask EcoAI Assistant</h1>
            <p className="text-slate-400 flex items-center gap-1.5 text-sm">
              <Sparkles className="w-4 h-4 text-emerald-400" /> Powered by Gemini
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          Live Assistant
        </span>
      </div>

      <div className="flex-1 bg-[#0b1218]/80 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/15 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm ${
                m.role === 'ai'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-slate-800 text-slate-200 border border-white/10'
              }`}>
                {m.role === 'ai' ? <Bot className="w-5 h-5 md:w-6 md:h-6" /> : <User className="w-5 h-5" />}
              </div>
              <div className={`max-w-[85%] px-4 py-3 md:px-5 md:py-3.5 rounded-2xl text-sm md:text-base leading-relaxed whitespace-pre-line ${
                m.role === 'ai'
                  ? 'bg-white/[0.05] text-slate-100 border border-white/10 rounded-tl-sm'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-tr-sm shadow-lg shadow-emerald-950/50'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-4">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 flex items-center justify-center">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div className="bg-white/[0.05] border border-white/10 px-5 py-3.5 rounded-2xl flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:-.3s]" />
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce [animation-delay:-.5s]" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="px-6 py-3 bg-white/[0.02] border-t border-white/5 flex flex-wrap gap-2">
          {["Find textbooks", "How do I swap?", "Check my eco-impact"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setInput(s)}
              className="text-xs bg-white/[0.06] border border-white/10 hover:border-emerald-400/40 hover:text-emerald-300 px-3 py-1.5 rounded-full text-slate-300 transition-all"
            >
              {s}
            </button>
          ))}
        </div>

        <form onSubmit={handleAsk} className="p-4 md:p-6 border-t border-white/10 bg-[#070b10]/70">
          <div className="relative">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything about campus swaps..."
              className="w-full pl-4 pr-14 py-3.5 md:py-4 bg-[#0b1218] border border-white/15 rounded-2xl text-slate-100 focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-400 outline-none transition-all placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-2 top-2 bottom-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:bg-slate-800 disabled:text-slate-500 text-white px-4 md:px-5 rounded-xl transition-all active:scale-95 flex items-center justify-center"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-500 mt-3 flex items-center justify-center gap-1">
            <Info className="w-3 h-3" /> EcoBot can provide info about campus listings and swap policies.
          </p>
        </form>
      </div>
    </div>
  )
}

export default AskAI
