import { useApi, usePost } from '../hooks/useApi'
import { useState } from 'react'
import { CheckCircleIcon, DocumentPlusIcon } from '@heroicons/react/24/outline'

function Dashboard() {
  const { data: stats, loading: statsLoading } = useApi('/conversations')
  const { data: documents } = useApi('/documents?per_page=5')
  const { execute: createConversation, loading: creatingConversation } = usePost('/conversations')
  const [successMessage, setSuccessMessage] = useState(null)

  const handleNewChat = async () => {
    try {
      const response = await createConversation({ title: 'New Conversation' })
      setSuccessMessage('Conversation created! Redirecting...')
      setTimeout(() => {
        window.location.href = `/chat/${response.conversation.id}`
      }, 1000)
    } catch (error) {
      console.error('Failed to create conversation:', error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="med-card p-8 lg:p-10 bg-gradient-to-r from-sky-700 to-cyan-500 text-white border-0 relative overflow-hidden min-h-[230px]">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white/15 -translate-y-14 translate-x-12" />
        <img
          src="/storage/Acceuil.jpg"
          alt="Accueil"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sky-900/70 via-sky-800/45 to-sky-900/25" />

        <div className="relative z-10 max-w-xl">
          <p className="med-chip bg-white/20 text-white mb-4">Assistant medical intelligent</p>
          <h1 className="text-3xl lg:text-4xl font-bold med-title mb-3">Prenez soin de votre sante plus simplement</h1>
          <p className="text-white/90 max-w-2xl">
            Posez vos questions de sante, consultez vos dossiers et obtenez des reponses structurees en quelques secondes.
          </p>
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-4 rounded-lg flex items-center gap-3">
          <CheckCircleIcon className="w-5 h-5" />
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={handleNewChat}
          disabled={creatingConversation}
          className="med-card p-6 text-left hover:-translate-y-0.5 transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center text-2xl mb-4">💬</div>
          <h3 className="text-xl font-semibold text-slate-800 med-title">Demarrer une consultation IA</h3>
          <p className="text-slate-600 text-sm mt-2">Lancez une nouvelle conversation et obtenez des conseils clairs.</p>
        </button>

        <a
          href="/documents"
          className="med-card p-6 text-left hover:-translate-y-0.5 transition-all"
        >
          <DocumentPlusIcon className="w-10 h-10 text-cyan-600 mb-3" />
          <h3 className="text-xl font-semibold text-slate-800 med-title">Consulter les dossiers</h3>
          <p className="text-slate-600 text-sm mt-2">Parcourez vos documents medicaux et votre base de connaissances.</p>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="med-card p-6">
          <p className="text-slate-500 text-sm">Conversations totales</p>
          <p className="text-3xl font-bold text-sky-700 mt-2 med-title">
            {stats?.data?.length || 0}
          </p>
        </div>
        <div className="med-card p-6">
          <p className="text-slate-500 text-sm">Documents disponibles</p>
          <p className="text-3xl font-bold text-cyan-700 mt-2 med-title">
            {documents?.total || 0}
          </p>
        </div>
        <div className="med-card p-6">
          <p className="text-slate-500 text-sm">Statut assistant IA</p>
          <p className="text-lg font-bold text-emerald-600 mt-2">Actif et disponible</p>
        </div>
      </div>

      <div className="med-card p-6">
        <h2 className="text-2xl font-semibold mb-4 med-title">Conversations recentes</h2>
        {statsLoading ? (
          <p className="text-slate-500">Chargement...</p>
        ) : stats?.data?.length > 0 ? (
          <div className="space-y-3">
            {stats.data.slice(0, 5).map((conv) => (
              <a
                key={conv.id}
                href={`/chat/${conv.id}`}
                className="block p-4 border border-slate-200 rounded-xl hover:border-sky-300 hover:bg-sky-50/50 transition-colors"
              >
                <p className="font-medium text-slate-800">{conv.title}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {new Date(conv.created_at).toLocaleDateString()}
                </p>
              </a>
            ))}
          </div>
        ) : (
          <p className="text-slate-500">Aucune conversation pour le moment. Lancez votre premiere consultation IA.</p>
        )}
      </div>
    </div>
  )
}

export default Dashboard
