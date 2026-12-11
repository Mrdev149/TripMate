import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

export function SessionExpiryRedirect() {
  const navigate = useNavigate()
  useEffect(() => {
    const handleExpired = (event: Event) => {
      const { returnTo } = (event as CustomEvent<{ returnTo: string }>).detail
      toast.error('Your session expired. Please sign in again.')
      navigate(`/login?returnTo=${encodeURIComponent(returnTo)}&expired=1`, { replace: true })
    }
    window.addEventListener('tripmate:session-expired', handleExpired)
    return () => window.removeEventListener('tripmate:session-expired', handleExpired)
  }, [navigate])
  return null
}
