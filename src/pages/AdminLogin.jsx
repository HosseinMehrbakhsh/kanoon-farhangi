import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../lib/supabase"
import styles from "./AdminLogin.module.css"
import { Link } from "react-router-dom"

export default function AdminLogin() {
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [fieldErrors, setFieldErrors] = useState({})
    const [error, setError] = useState("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function handleSubmit(event) {
        event.preventDefault()
        setError("")

        const nextErrors = {}
        const normalizedEmail = email.trim()

        if (!normalizedEmail) {
            nextErrors.email = "ایمیل را وارد کنید."
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            nextErrors.email = "فرمت ایمیل معتبر نیست."
        }

        if (!password) {
            nextErrors.password = "رمز عبور را وارد کنید."
        }

        setFieldErrors(nextErrors)
        if (Object.keys(nextErrors).length > 0) return

        setIsSubmitting(true)
        try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
                email: normalizedEmail,
                password,
            })

            if (signInError) {
                setError("ورود انجام نشد. ایمیل یا رمز عبور نامعتبر!")
                return
            }

            navigate("/admin", { replace: true })
        } catch {
            setError("ارتباط با سرویس ورود برقرار نشد. دوباره تلاش کنید.")
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <main className={styles.page} dir="rtl">
            <form className={styles.card} onSubmit={handleSubmit} noValidate>
                <div className={styles.heading}>
                    <div className="d-flex justify-content-between align-items-center">
                        <span className={styles.eyebrow}>پنل مدیریت</span>
                        <Link to="/" className="btn btn-outline-primary d-flex gap-1 align-items-center">
                            <span>صفحه‌اصلی</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left preview-icon"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
                        </Link>
                    </div>
                    <h1>ورود مدیر</h1>
                    <p>برای ادامه، اطلاعات حساب مدیر را وارد کنید.</p>
                </div>

                <div className={styles.field}>
                    <label htmlFor="admin-email">ایمیل</label>
                    <input
                        id="admin-email"
                        name="email"
                        type="email"
                        autoComplete="username"
                        inputMode="email"
                        dir="ltr"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={fieldErrors.email ? "admin-email-error" : undefined}
                        disabled={isSubmitting}
                    />
                    {fieldErrors.email && <span id="admin-email-error" className={styles.fieldError}>{fieldErrors.email}</span>}
                </div>

                <div className={styles.field}>
                    <label htmlFor="admin-password">رمز عبور</label>
                    <input
                        id="admin-password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        dir="ltr"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        aria-invalid={Boolean(fieldErrors.password)}
                        aria-describedby={fieldErrors.password ? "admin-password-error" : undefined}
                        disabled={isSubmitting}
                    />
                    {fieldErrors.password && <span id="admin-password-error" className={styles.fieldError}>{fieldErrors.password}</span>}
                </div>

                {error && <p className={styles.error} role="alert">{error}</p>}

                <button className={styles.submit} type="submit" disabled={isSubmitting}>
                    {isSubmitting ? "در حال ورود..." : "ورود به پنل"}
                </button>
            </form>
        </main>
    )
}
