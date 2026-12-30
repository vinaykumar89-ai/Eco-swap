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
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 bg-[#01472e] rounded-2xl flex items-center justify-center text-[#fefae0] shadow-forest">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-anton text-3xl md:text-4xl tracking-tight text-[#01472e] uppercase leading-none">
              Ask EcoAI Assistant
            </h1>
            <p className="text-[#01472e]/75 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.25em] mt-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#01472e]" /> Powered by Gemini
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#a3b18a] bg-[#fefae0] px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-[#01472e]">
          <span className="h-2 w-2 rounded-full bg-[#01472e] animate-pulse" />
          Live Assistant
        </span>
      </div>

      <div className="flex-1 bg-[#fefae0] rounded-[2.5rem] shadow-forest border border-[#a3b18a] flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-9 h-9 md:w-10 md:h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-sm ${
                m.role === 'ai'
                  ? 'bg-[#e9edc9] text-[#01472e] border border-[#a3b18a]'
                  : 'bg-[#01472e] text-[#fefae0]'
              }`}>
                {m.role === 'ai' ? <Bot className="w-5 h-5" /> : <User className="w-5 h-5" />}
              </div>
              <div className={`max-w-[85%] px-5 py-3.5 rounded-3xl text-sm md:text-base leading-relaxed whitespace-pre-line ${
                m.role === 'ai'
                  ? 'bg-[#e9edc9] text-[#01472e] border border-[#a3b18a] rounded-tl-md'
                  : 'bg-[#01472e] text-[#fefae0] rounded-tr-md shadow-forest'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3.5">
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-[#e9edc9] text-[#01472e] border border-[#a3b18a] flex items-center justify-center">
                <Bot className="w-5 h-5 animate-pulse" />
              </div>
              <div className="bg-[#e9edc9] border border-[#a3b18a] px-5 py-3.5 rounded-3xl flex items-center gap-2">
                <div className="w-2 h-2 bg-[#01472e] rounded-full animate-bounce" />
                <div className="w-2 h-2 bg-[#01472e] rounded-full animate-bounce [animation-delay:-.3s]" />
                <div className="w-2 h-2 bg-[#01472e] rounded-full animate-bounce [animation-delay:-.5s]" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="px-6 py-3 bg-[#e9edc9]/65 border-t border-[#a3b18a]/60 flex flex-wrap gap-2">
          {["Find textbooks", "How do I swap?", "Check my eco-impact"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setInput(s)}
              className="text-[10px] font-bold uppercase tracking-[0.2em] bg-[#fefae0] border border-[#a3b18a] hover:bg-[#01472e] hover:text-[#fefae0] px-3.5 py-2 rounded-full text-[#01472e] transition-all cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        <form onSubmit={handleAsk} className="p-4 md:p-6 border-t border-[#a3b18a] bg-[#fefae0]">
          <div className="relative">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything about campus swaps..."
              className="w-full pl-5 pr-16 py-3.5 md:py-4 bg-[#e9edc9]/60 border border-[#a3b18a] rounded-full text-[#01472e] focus:ring-2 focus:ring-[#01472e]/25 focus:border-[#01472e] outline-none transition-all placeholder:text-[#01472e]/50"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-2 top-2 bottom-2 bg-[#01472e] hover:bg-[#013824] disabled:bg-[#a3b18a] text-[#fefae0] px-5 rounded-full transition-all active:scale-95 flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-center text-[#01472e]/65 mt-3 flex items-center justify-center gap-1.5">
            <Info className="w-3 h-3" /> EcoBot provides campus listing &amp; swap guidance.
          </p>
        </form>
      </div>
    </div>
  )
}

export default AskAI
