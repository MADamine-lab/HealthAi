import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePost } from '../hooks/useApi'
import api from '../services/api'
import AuthForm from '../components/AuthForm'

function Auth({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true)
  const { execute: executeLogin, loading: loginLoading, error: loginError } = usePost('/auth/login')
  const { execute: executeRegister, loading: registerLoading, error: registerError } = usePost('/auth/register')
  const navigate = useNavigate()

  const handleLogin = async (formData) => {
    try {
      const response = await executeLogin(formData)
      localStorage.setItem('token', response.token)
      api.defaults.headers.common['Authorization'] = `Bearer ${response.token}`
      onAuthSuccess()
      navigate('/')
    } catch (error) {
      console.error('Login failed:', error)
    }
  }

  const handleRegister = async (formData) => {
    try {
      const response = await executeRegister(formData)
      localStorage.setItem('token', response.token)
      api.defaults.headers.common['Authorization'] = `Bearer ${response.token}`
      onAuthSuccess()
      navigate('/')
    } catch (error) {
      console.error('Registration failed:', error)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 items-stretch p-4 lg:p-8 gap-6">
      <section className="med-card p-8 lg:p-12 flex flex-col justify-between bg-gradient-to-br from-sky-700 to-cyan-500 text-white overflow-hidden relative">
        <div className="absolute -right-14 -top-14 w-48 h-48 rounded-full bg-white/15" />
        <div className="absolute right-10 bottom-10 w-20 h-20 rounded-full bg-white/20" />

        <div className="relative">
          <p className="med-chip bg-white/20 text-white mb-4">Rendez-vous medical digital</p>
          <h1 className="text-4xl lg:text-5xl font-bold med-title mb-4">HealthAI</h1>
          <p className="text-white/90 max-w-lg text-base lg:text-lg">
            Prenez rapidement un rendez-vous, discutez avec votre assistant IA et suivez vos informations sante au meme endroit.
          </p>
        </div>

        <div className="relative grid sm:grid-cols-3 gap-3 text-sm">
          <div className="rounded-xl bg-white/15 border border-white/20 p-3">Disponibilite 24/7</div>
          <div className="rounded-xl bg-white/15 border border-white/20 p-3">Assistance IA medicale</div>
          <div className="rounded-xl bg-white/15 border border-white/20 p-3">Parcours patient simplifie</div>
        </div>
      </section>

      <section className="med-card p-6 lg:p-10 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold med-title text-slate-900 mb-2">
              {isLogin ? 'Connexion' : 'Creer un compte'}
            </h2>
            <p className="text-slate-600">
              {isLogin ? 'Accedez a votre espace patient securise.' : 'Inscrivez-vous pour demarrer votre suivi intelligent.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6 p-1 bg-slate-100 rounded-xl">
            <button
              onClick={() => setIsLogin(true)}
              className={`py-2.5 px-4 rounded-lg font-medium transition-colors ${
                isLogin
                  ? 'bg-white text-sky-700 shadow'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`py-2.5 px-4 rounded-lg font-medium transition-colors ${
                !isLogin
                  ? 'bg-white text-sky-700 shadow'
                  : 'text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              Inscription
            </button>
          </div>

          {isLogin ? (
            <AuthForm
              onSubmit={handleLogin}
              loading={loginLoading}
              error={loginError}
              isLogin
            />
          ) : (
            <AuthForm
              onSubmit={handleRegister}
              loading={registerLoading}
              error={registerError}
              isLogin={false}
            />
          )}
          <p className="text-center text-slate-500 text-sm mt-8">
            © 2026 HealthAI. Tous droits reserves.
          </p>
        </div>
      </section>
    </div>
  )
}

export default Auth
