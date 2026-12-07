import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "../lib/supabase"

export default function AdminPlaceholder() {
    const navigate = useNavigate()
    const [isLoggingOut, setIsLoggingOut] = useState(false)
    const [error, setError] = useState("")

    async function handleLogout() {
        setError("")
        setIsLoggingOut(true)

        try {
            const { error: signOutError } = await supabase.auth.signOut()
            if (signOutError) {
                setError("خروج انجام نشد. دوباره تلاش کنید.")
                return
            }

            navigate("/admin/login", { replace: true })
        } catch {
            setError("ارتباط با سرویس ورود برقرار نشد. دوباره تلاش کنید.")
            return
        } finally {
            setIsLoggingOut(false)
        }
    }

    return (
        <main dir="rtl" className="container py-5 text-center">
            <div className="mx-auto py-5" style={{ maxWidth: "560px" }}>
                <p className="text-primary fw-semibold mb-2">پنل مدیریت</p>
                <h1 className="h3 mb-3">ورود با موفقیت انجام شد</h1>
                <p className="text-secondary mb-4">داشبورد مدیریت در مرحله بعد آماده می‌شود.</p>
                {error && <p className="text-danger" role="alert">{error}</p>}
                <div className="d-flex justify-content-center gap-2">
                    <Link to="/" className="btn btn-outline-primary">بازگشت به سایت</Link>
                    <button className="btn btn-primary" type="button" onClick={handleLogout} disabled={isLoggingOut}>
                        {isLoggingOut ? "در حال خروج..." : "خروج"}
                    </button>
                </div>
            </div>
        </main>
    )
}
