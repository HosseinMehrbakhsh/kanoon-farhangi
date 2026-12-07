import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "../lib/supabase"
import styles from "./AdminPlaceholder.module.css"

const PAGE_SIZE = 500

async function fetchAllRows(table, columns) {
    const rows = []
    let start = 0

    while (true) {
        const { data, error } = await supabase
            .from(table)
            .select(columns)
            .order("id", { ascending: true })
            .range(start, start + PAGE_SIZE - 1)

        if (error) throw error
        if (!data?.length) break

        rows.push(...data)
        start += data.length
    }

    return rows
}

function formatCount(value) {
    return new Intl.NumberFormat("fa-IR").format(value)
}

export default function AdminPlaceholder() {
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [isEmailLoading, setIsEmailLoading] = useState(true)
    const [stats, setStats] = useState(null)
    const [isStatsLoading, setIsStatsLoading] = useState(true)
    const [statsError, setStatsError] = useState("")
    const [isLoggingOut, setIsLoggingOut] = useState(false)
    const [logoutError, setLogoutError] = useState("")

    useEffect(() => {
        let isMounted = true

        async function fetchCurrentUser() {
            try {
                const { data, error } = await supabase.auth.getUser()
                if (!error && isMounted) setEmail(data.user?.email ?? "")
            } catch {
                // Keep the dashboard usable if the email cannot be loaded.
            } finally {
                if (isMounted) setIsEmailLoading(false)
            }
        }

        async function fetchStats() {
            try {
                const [clubs, activities] = await Promise.all([
                    fetchAllRows("clubs", "id, members"),
                    fetchAllRows("activities", "club_id"),
                ])

                const clubIds = new Set(clubs.map((club) => String(club.id)))
                const activeClubIds = new Set()

                for (const activity of activities) {
                    if (activity.club_id == null) continue
                    const clubId = String(activity.club_id)
                    if (clubIds.has(clubId)) activeClubIds.add(clubId)
                }

                const totalMembers = clubs.reduce((total, club) => {
                    const members = Number(club.members)
                    return total + (Number.isFinite(members) ? members : 0)
                }, 0)

                if (isMounted) {
                    setStats({
                        clubs: clubs.length,
                        activities: activities.length,
                        activeClubs: activeClubIds.size,
                        members: totalMembers,
                    })
                }
            } catch {
                if (isMounted) setStatsError("دریافت آمار با خطا مواجه شد. لطفاً اتصال و دسترسی دیتابیس را بررسی کنید.")
            } finally {
                if (isMounted) setIsStatsLoading(false)
            }
        }

        fetchCurrentUser()
        fetchStats()

        return () => {
            isMounted = false
        }
    }, [])

    async function handleLogout() {
        setLogoutError("")
        setIsLoggingOut(true)

        try {
            const { error } = await supabase.auth.signOut()
            if (error) {
                setLogoutError("خروج انجام نشد. دوباره تلاش کنید.")
                return
            }

            navigate("/admin/login", { replace: true })
        } catch {
            setLogoutError("ارتباط با سرویس ورود برقرار نشد. دوباره تلاش کنید.")
        } finally {
            setIsLoggingOut(false)
        }
    }

    const statCards = stats && [
        {
            label: "تعداد کل کانون‌ها",
            value: stats.clubs,
            icon: (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4M9 9v.01M9 12v.01M9 15v.01M9 18v.01M16 13v.01M16 16v.01M16 19v.01" /></svg>
            ),
        },
        {
            label: "تعداد کل فعالیت‌ها",
            value: stats.activities,
            icon: (
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></svg>
            ),
        },
        {
            label: "کانون‌های دارای فعالیت",
            value: stats.activeClubs,
            icon: (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z" /><path d="M5 10v5c0 2 3.1 4 7 4s7-2 7-4v-5M3.5 7.5V13M21 7.5V13" /></svg>
            ),
        },
        {
            label: "مجموع اعضای کانون‌ها",
            value: stats.members,
            icon: (
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>
            ),
        },
    ]

    return (
        <main className={styles.page} dir="rtl">
            <div className={styles.container}>
                <header className={styles.header}>
                    <div className={styles.headerText}>
                        <span className={styles.eyebrow}>مدیریت و نظارت</span>
                        <h1>پنل مدیریت کانون‌های فرهنگی</h1>
                        <p>خوش آمدید؛ از اینجا می‌توانید اطلاعات کانون‌ها و فعالیت‌ها را مدیریت کنید.</p>
                        <div className={styles.account}>
                            <span className={styles.accountLabel}>حساب کاربری</span>
                            <span className={styles.email} dir="ltr">
                                {isEmailLoading ? "در حال دریافت..." : email || "ایمیل در دسترس نیست"}
                            </span>
                        </div>
                    </div>
                    <div className="d-flex justify-content-center align-items-center gap-2">
                        <button className={styles.logout} type="button" onClick={handleLogout} disabled={isLoggingOut}>
                            <span>{isLoggingOut ? "در حال خروج..." : "خروج از حساب"}</span>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>
                        </button>
                        <Link to="/" className={`${styles.logout} d-flex gap-1 align-items-center text-decoration-none`}>
                            <span>صفحه‌اصلی</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left preview-icon"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
                        </Link>
                    </div>
                </header>

                {logoutError && <p className={styles.errorBanner} role="alert">{logoutError}</p>}

                <section className={styles.section} aria-labelledby="admin-stats-title">
                    <div className={styles.sectionHeading}>
                        <div>
                            <span className={styles.sectionEyebrow}>نمای کلی</span>
                            <h2 id="admin-stats-title">آمار سامانه</h2>
                        </div>
                    </div>

                    {isStatsLoading ? (
                        <div className={styles.status} role="status">
                            <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                            <span>در حال دریافت آمار...</span>
                        </div>
                    ) : statsError ? (
                        <p className={styles.errorBanner} role="alert">{statsError}</p>
                    ) : (
                        <div className={styles.statsGrid}>
                            {statCards.map((card) => (
                                <article className={styles.statCard} key={card.label}>
                                    <div className={styles.statIcon}>{card.icon}</div>
                                    <p>{card.label}</p>
                                    <strong>{formatCount(card.value)}</strong>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <section className={styles.section} aria-labelledby="admin-shortcuts-title">
                    <div className={styles.sectionHeading}>
                        <div>
                            <span className={styles.sectionEyebrow}>شروع سریع</span>
                            <h2 id="admin-shortcuts-title">دسترسی سریع</h2>
                        </div>
                    </div>

                    <div className={styles.quickGrid}>
                        <Link to="/admin/clubs" className={styles.quickCard}>
                            <span className={styles.quickIcon}>
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                            </span>
                            <span className={styles.quickCopy}>
                                <strong>مدیریت کانون‌ها</strong>
                                <span>مشاهده و مدیریت اطلاعات کانون‌های فرهنگی</span>
                            </span>
                            <svg className={styles.quickArrow} viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h12" /></svg>
                        </Link>

                        <Link to="/admin/activities" className={styles.quickCard}>
                            <span className={styles.quickIcon}>
                                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18M8 15h2M14 15h2" /></svg>
                            </span>
                            <span className={styles.quickCopy}>
                                <strong>مدیریت فعالیت‌ها</strong>
                                <span>مشاهده و مدیریت برنامه‌ها و فعالیت‌ها</span>
                            </span>
                            <svg className={styles.quickArrow} viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6M9 12h12" /></svg>
                        </Link>
                    </div>
                </section>
            </div>
        </main>
    )
}
