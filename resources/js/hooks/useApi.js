import { useEffect, useState } from 'react'
import api from '../services/api'

function extractErrorMessage(err) {
  const validationErrors = err.response?.data?.errors

  if (validationErrors && typeof validationErrors === 'object') {
    const firstFieldErrors = Object.values(validationErrors)[0]
    if (Array.isArray(firstFieldErrors) && firstFieldErrors.length > 0) {
      return firstFieldErrors[0]
    }
  }

  return err.response?.data?.message || 'An error occurred'
}

export function useApi(url, options = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await api.get(url, options)
        setData(response.data)
        setError(null)
      } catch (err) {
        setError(err.response?.data?.message || 'An error occurred')
        setData(null)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [url])

  return { data, loading, error }
}

export function usePost(url) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = async (payload) => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.post(url, payload)
      return response.data
    } catch (err) {
      const message = extractErrorMessage(err)
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { execute, loading, error }
}

export function usePut(url) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = async (payload) => {
    try {
      setLoading(true)
      setError(null)
      const response = await api.put(url, payload)
      return response.data
    } catch (err) {
      const message = extractErrorMessage(err)
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { execute, loading, error }
}

export function useDelete(url) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = async (id = null) => {
    try {
      setLoading(true)
      setError(null)
      const resolvedUrl = id !== null && id !== undefined
        ? url.replace('{id}', String(id))
        : url
      const response = await api.delete(resolvedUrl)
      return response.data
    } catch (err) {
      const message = extractErrorMessage(err)
      setError(message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return { execute, loading, error }
}
