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
    <div className="max-w-4xl mx-auto space-y-6 flex flex-col h-[calc(100vh-200px)]">
      <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-white/10">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-[#111111] border border-white/10 rounded-xl flex items-center justify-center text-white">
            <Bot className="w-5 h-5 text-[#06B6D4]" />
          </div>
          <div>
            <h1 className="font-black text-2xl md:text-3xl tracking-tight text-white uppercase leading-none">
              Ask EcoAI Assistant
            </h1>
            <p className="text-[#999999] flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] mt-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#EC4899]" /> Powered by Gemini
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#999999]">
          <span className="h-2 w-2 rounded-full bg-[#06B6D4]" />
          Live Assistant
        </span>
      </div>

      <div className="flex-1 bg-[#111111] rounded-2xl border border-white/10 backdrop-blur-md flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-9 h-9 rounded-full flex-shrink-0 flex items-center justify-center border ${
                m.role === 'ai'
                  ? 'bg-[#050505] text-white border-white/10'
                  : 'bg-white text-[#050505] border-white'
              }`}>
                {m.role === 'ai' ? <Bot className="w-4 h-4 text-[#06B6D4]" /> : <User className="w-4 h-4" />}
              </div>
              <div className={`max-w-[85%] px-4 py-3 rounded-xl text-sm font-light leading-relaxed whitespace-pre-line ${
                m.role === 'ai'
                  ? 'bg-[#050505] text-white border border-white/10'
                  : 'bg-gradient-to-r from-[#06B6D4] to-[#EC4899] text-white font-normal'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#050505] text-white border border-white/10 flex items-center justify-center">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-[#050505] border border-white/10 px-5 py-3.5 rounded-xl flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#06B6D4] rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-white rounded-full animate-bounce [animation-delay:-.3s]" />
                <div className="w-1.5 h-1.5 bg-[#EC4899] rounded-full animate-bounce [animation-delay:-.5s]" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="px-6 py-3 bg-[#050505] border-t border-white/10 flex flex-wrap gap-2">
          {["Find textbooks", "How do I swap?", "Check my eco-impact"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setInput(s)}
              className="text-[11px] font-bold uppercase tracking-[0.2em] bg-white/5 border border-white/10 hover:border-white/30 px-3.5 py-1.5 rounded-full text-[#999999] hover:text-white transition-colors cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        <form onSubmit={handleAsk} className="p-4 md:p-5 border-t border-white/10 bg-[#111111]">
          <div className="relative">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything about campus swaps..."
              className="w-full pl-5 pr-16 py-3 bg-[#050505] border border-white/15 rounded-full text-white text-sm focus:border-[#06B6D4] outline-none transition-colors placeholder:text-[#666666]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-1.5 top-1.5 bottom-1.5 bg-gradient-to-r from-[#06B6D4] to-[#EC4899] disabled:opacity-40 text-white px-5 rounded-full transition-transform hover:scale-[1.02] flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-center text-[#999999] mt-3 flex items-center justify-center gap-1.5">
            <Info className="w-3 h-3 text-[#06B6D4]" /> EcoBot provides campus listing &amp; swap guidance.
          </p>
        </form>
      </div>
    </div>
  )
}

export default AskAI
