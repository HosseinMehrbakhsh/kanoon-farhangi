import { useEffect, useState } from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"
import { supabase } from "../lib/supabase"

export default function ProtectedAdminRoute() {
    const [session, setSession] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const location = useLocation()

    useEffect(() => {
        let isMounted = true
        let authEventReceived = false

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            if (!isMounted) return

            authEventReceived = true
            setSession(nextSession)
            setIsLoading(false)
        })

        supabase.auth.getSession()
            .then(({ data: { session: currentSession }, error }) => {
                if (!isMounted) return

                if (!authEventReceived) {
                    setSession(error ? null : currentSession)
                }
                setIsLoading(false)
            })
            .catch(() => {
                if (!isMounted) return

                if (!authEventReceived) setSession(null)
                setIsLoading(false)
            })

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    if (isLoading) {
        return (
            <main dir="rtl" className="container min-vh-100 d-flex align-items-center justify-content-center">
                <div className="d-flex align-items-center gap-2 text-secondary" role="status">
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                    <span>در حال بررسی وضعیت ورود...</span>
                </div>
            </main>
        )
    }

    if (!session) {
        return <Navigate to="/admin/login" replace state={{ from: location }} />
    }

    return <Outlet />
}
