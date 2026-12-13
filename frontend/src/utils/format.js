export const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export const formatCurrency = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
}).format(Number(value || 0))

export const errorMessage = (error, fallback = 'Something went wrong') => {
  if (error?.response?.data?.detail) return error.response.data.detail
  if (error?.code === 'ERR_NETWORK' || (error?.request && !error?.response)) {
    const apiUrl = error?.config?.baseURL || import.meta.env.VITE_API_URL || 'http://localhost:5000'
    return `Cannot connect to the FitManager API at ${apiUrl}. Start the backend server or check VITE_API_URL.`
  }
  return error?.message || fallback
}
