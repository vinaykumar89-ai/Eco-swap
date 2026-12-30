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
      <div className="flex items-center justify-between gap-3 flex-wrap pb-4 border-b border-[#0D0D0F]/15">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-[#E4E4E2] border border-[#0D0D0F]/15 flex items-center justify-center text-[#0D0D0F]">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-archivo font-black text-2xl md:text-3xl tracking-[-0.035em] text-[#0D0D0F] leading-none">
              Ask EcoAI Assistant
            </h1>
            <p className="font-mono text-[#2F5BFF] flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] mt-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Powered by Gemini
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#0D0D0F]/20 px-3.5 py-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#43444A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2F5BFF]" />
          Live Assistant
        </span>
      </div>

      <div className="flex-1 bg-[#EFEFEE] border border-[#0D0D0F]/20 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 md:p-7 space-y-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-9 h-9 flex-shrink-0 flex items-center justify-center border ${
                m.role === 'ai'
                  ? 'bg-[#E4E4E2] text-[#0D0D0F] border-[#0D0D0F]/20'
                  : 'bg-[#0D0D0F] text-[#EFEFEE] border-[#0D0D0F]'
              }`}>
                {m.role === 'ai' ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
              </div>
              <div className={`max-w-[85%] px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                m.role === 'ai'
                  ? 'bg-[#E4E4E2] text-[#0D0D0F] border border-[#0D0D0F]/15'
                  : 'bg-[#0D0D0F] text-[#EFEFEE]'
              }`}>
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3.5">
              <div className="w-9 h-9 bg-[#E4E4E2] text-[#0D0D0F] border border-[#0D0D0F]/20 flex items-center justify-center">
                <Bot className="w-4 h-4 animate-pulse" />
              </div>
              <div className="bg-[#E4E4E2] border border-[#0D0D0F]/15 px-5 py-3.5 flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-[#2F5BFF] rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-[#0D0D0F] rounded-full animate-bounce [animation-delay:-.3s]" />
                <div className="w-1.5 h-1.5 bg-[#6E6F76] rounded-full animate-bounce [animation-delay:-.5s]" />
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <div className="px-6 py-3 bg-[#E4E4E2] border-t border-[#0D0D0F]/15 flex flex-wrap gap-2">
          {["Find textbooks", "How do I swap?", "Check my eco-impact"].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setInput(s)}
              className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] bg-[#EFEFEE] border border-[#0D0D0F]/25 hover:border-[#2F5BFF] hover:text-[#2F5BFF] px-3.5 py-1.5 rounded-full text-[#0D0D0F] transition-colors cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        <form onSubmit={handleAsk} className="p-4 md:p-5 border-t border-[#0D0D0F]/15 bg-[#EFEFEE]">
          <div className="relative">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask anything about campus swaps..."
              className="w-full pl-5 pr-16 py-3 bg-[#E4E4E2] border border-[#0D0D0F]/25 text-[#0D0D0F] text-sm focus:border-[#2F5BFF] outline-none transition-colors placeholder:text-[#6E6F76]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-1.5 top-1.5 bottom-1.5 bg-[#0D0D0F] disabled:opacity-40 text-[#EFEFEE] px-5 rounded-full transition-opacity flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-center text-[#6E6F76] mt-3 flex items-center justify-center gap-1.5">
            <Info className="w-3 h-3 text-[#2F5BFF]" /> EcoBot provides campus listing &amp; swap guidance.
          </p>
        </form>
      </div>
    </div>
  )
}

export default AskAI
