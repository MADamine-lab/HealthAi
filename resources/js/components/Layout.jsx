import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  HomeIcon,
  ChatBubbleLeftIcon,
  DocumentIcon,
  UserIcon,
  ArrowLeftOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline'

function Layout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/'
    }

    return location.pathname.startsWith(path)
  }

  const handleLogout = () => {
    onLogout()
    navigate('/auth/login')
  }

  const navItems = [
    { path: '/', label: 'Accueil', icon: HomeIcon },
    { path: '/chat', label: 'Consultation IA', icon: ChatBubbleLeftIcon },
    { path: '/documents', label: 'Dossiers', icon: DocumentIcon },
    { path: '/profile', label: 'Mon Profil', icon: UserIcon },
  ]

  const sidebarClass = sidebarOpen ? 'translate-x-0' : '-translate-x-full'

  return (
    <div className="flex h-screen">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/45 lg:hidden z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-72 med-shell border-r border-slate-200/70 transform transition-transform duration-200 lg:relative lg:translate-x-0 ${sidebarClass}`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-slate-200/70">
            <div>
              <p className="med-chip med-chip-info mb-2">Plateforme medicale</p>
              <h1 className="text-2xl font-bold text-sky-700 med-title">HealthAI</h1>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-700">
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
            {navItems.map((item) => {
              const itemActive = isActive(item.path)
              const itemClass = itemActive
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-sky-50 hover:text-sky-800'

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${itemClass}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <div className="border-t border-slate-200/70 p-4 space-y-3">
            <div className="text-sm">
              <p className="font-semibold text-slate-900">{user?.name}</p>
              <p className="text-slate-500 text-xs">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-2 px-4 py-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <ArrowLeftOnRectangleIcon className="w-5 h-5" />
              <span>Se deconnecter</span>
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/70">
          <div className="flex items-center justify-between px-4 py-4 lg:px-8">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-600">
              <Bars3Icon className="w-6 h-6" />
            </button>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-slate-800 med-title">
                {navItems.find((item) => isActive(item.path))?.label || 'HealthAI'}
              </h2>
              <p className="text-xs text-slate-500">Suivi intelligent de votre sante</p>
            </div>
            <div className="hidden md:flex med-chip med-chip-success">Systeme actif</div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          <div className="p-4 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout
