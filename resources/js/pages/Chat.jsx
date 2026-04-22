import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApi, usePost } from '../hooks/useApi'
import { PaperAirplaneIcon, ArrowLeftIcon } from '@heroicons/react/24/solid'

function Chat() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [loadingResponse, setLoadingResponse] = useState(false)
  const messagesEndRef = useRef(null)

  const { data: conversation, loading: conversationLoading, error: conversationError } = useApi(
    conversationId ? `/conversations/${conversationId}` : null
  )
  
  const { execute: sendMessage, loading: messageSending } = usePost(
    conversationId ? `/conversations/${conversationId}/messages` : null
  )

  // Load messages when conversation loads
  useEffect(() => {
    if (conversation?.messages) {
      setMessages(conversation.messages)
    }
  }, [conversation])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (e) => {
    e.preventDefault()

    if (!message.trim() || !conversationId) return

    const userMessageText = message
    setMessage('')
    setLoadingResponse(true)

    try {
      const response = await sendMessage({ content: userMessageText })

      // Add messages to the list
      if (response.userMessage) {
        setMessages((prev) => [...prev, response.userMessage])
      }
      if (response.assistantMessage) {
        setMessages((prev) => [...prev, response.assistantMessage])
      }
    } catch (error) {
      console.error('Failed to send message:', error)
      // Re-add the user message if it failed
      setMessage(userMessageText)
    } finally {
      setLoadingResponse(false)
    }
  }

  // If no conversation selected, show start screen
  if (!conversationId) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-96">
        <div className="text-center med-card p-8 max-w-xl w-full">
          <p className="text-2xl mb-4">💬</p>
          <h2 className="text-2xl font-bold text-slate-800 mb-2 med-title">Aucune conversation selectionnee</h2>
          <p className="text-slate-600 mb-6">Choisissez une conversation existante ou demarrez une nouvelle consultation.</p>
          <button
            onClick={() => {
              // Create new conversation
              fetch('/api/v1/conversations', {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${localStorage.getItem('token')}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({ title: 'New Chat' }),
              })
                .then((res) => res.json())
                .then((data) => navigate(`/chat/${data.conversation.id}`))
            }}
            className="med-button-primary px-6 py-2.5 font-semibold"
          >
            Demarrer une nouvelle conversation
          </button>
        </div>
      </div>
    )
  }

  if (conversationError) {
    return (
      <div className="flex flex-col items-center justify-center h-full">
        <p className="text-rose-600 mb-4">{conversationError}</p>
        <button
          onClick={() => navigate('/chat')}
          className="flex items-center gap-2 text-sky-700 hover:text-sky-800"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Retour aux conversations
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto med-card overflow-hidden">
      <div className="bg-gradient-to-r from-sky-700 to-cyan-500 text-white p-4 md:p-5 flex items-center justify-between">
        <div>
          <h2 className="font-bold med-title text-lg">{conversation?.title || 'Consultation IA'}</h2>
          <p className="text-sm text-white/85">
            {new Date(conversation?.created_at).toLocaleDateString()}
          </p>
        </div>
        <button
          onClick={() => navigate('/chat')}
          className="hover:bg-white/20 p-2 rounded-lg transition-colors"
          title="Retour"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-slate-50/50">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center">
            <p className="text-slate-500">Commencez la conversation en saisissant votre message ci-dessous.</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs md:max-w-lg px-4 py-2.5 rounded-2xl ${
                  msg.role === 'user'
                    ? 'bg-sky-700 text-white rounded-br-md shadow-sm'
                    : 'bg-white text-slate-800 rounded-bl-md border border-slate-200'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                <p className={`text-xs mt-1 ${msg.role === 'user' ? 'text-sky-100' : 'text-slate-500'}`}>
                  {new Date(msg.created_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))
        )}

        {messageSending && (
          <div className="flex justify-start">
            <div className="bg-white text-slate-800 border border-slate-200 px-4 py-2 rounded-2xl rounded-bl-md">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce animation-delay-200"></div>
                <div className="w-2 h-2 bg-slate-500 rounded-full animate-bounce animation-delay-400"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-slate-200 p-4 bg-white">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Decrivez votre question de sante..."
            disabled={messageSending}
            className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="submit"
            disabled={messageSending || !message.trim()}
            className="med-button-primary p-2.5 disabled:opacity-60 disabled:cursor-not-allowed"
            title="Envoyer"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  )
}

export default Chat
