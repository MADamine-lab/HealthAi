import React from 'react'
import { useState } from 'react'
import { usePost } from '../hooks/useApi'

function AuthForm({ onSubmit, loading, error, isLogin }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  })

  const [formError, setFormError] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)

    if (!isLogin && formData.password !== formData.password_confirmation) {
      setFormError('Les mots de passe ne correspondent pas')
      return
    }

    try {
      await onSubmit(formData)
    } catch (err) {
      setFormError(err.response?.data?.message || 'Une erreur est survenue')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {(error || formError) && (
        <div className="bg-rose-50 text-rose-700 border border-rose-200 p-3 rounded-lg text-sm">
          {error || formError}
        </div>
      )}

      {!isLogin && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nom complet
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required={!isLogin}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            placeholder="Votre nom"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Adresse email
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
          placeholder="exemple@email.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Mot de passe
        </label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={isLogin ? 0 : 8}
          className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
          placeholder="••••••••"
        />
      </div>

      {!isLogin && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Confirmation mot de passe
          </label>
          <input
            type="password"
            name="password_confirmation"
            value={formData.password_confirmation}
            onChange={handleChange}
            required={!isLogin}
            minLength={8}
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            placeholder="••••••••"
          />
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full med-button-primary py-2.5 px-4 font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? 'Chargement...' : isLogin ? 'Se connecter' : 'Creer le compte'}
      </button>
    </form>
  )
}

export default AuthForm
