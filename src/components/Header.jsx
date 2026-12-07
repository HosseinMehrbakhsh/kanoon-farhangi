import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import styles from "./Header.module.css"
import logo from "../assets/imgs/farhangi-logo.webp"
import ClubSearch from "./ClubSearch"
import { supabase } from "../lib/supabase"

function AdminAccountLink({ isAuthLoading, isAuthenticated, className }) {
    const destination = isAuthenticated ? "/admin" : "/admin/login"
    const label = isAuthLoading
        ? "در حال بررسی وضعیت ورود"
        : isAuthenticated
            ? "ورود به پنل مدیریت"
            : "ورود مدیر"

    return (
        <Link
            to={destination}
            className={className}
            aria-label={label}
            aria-disabled={isAuthLoading}
            title={label}
            onClick={(event) => {
                if (isAuthLoading) event.preventDefault()
            }}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
                <path d="M20 21a8 8 0 0 0-16 0" />
                <circle cx="12" cy="8" r="5" />
            </svg>
        </Link>
    )
}

export default function Header(props) {
    const [isAuthLoading, setIsAuthLoading] = useState(true)
    const [isAuthenticated, setIsAuthenticated] = useState(false)

    useEffect(() => {
        let isMounted = true
        let authEventReceived = false

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (!isMounted) return

            authEventReceived = true
            setIsAuthenticated(Boolean(session))
            setIsAuthLoading(false)
        })

        supabase.auth.getSession()
            .then(({ data: { session }, error }) => {
                if (!isMounted) return

                if (!authEventReceived) setIsAuthenticated(!error && Boolean(session))
                setIsAuthLoading(false)
            })
            .catch(() => {
                if (!isMounted) return

                if (!authEventReceived) setIsAuthenticated(false)
                setIsAuthLoading(false)
            })

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    return (
        <header>
            <nav className={styles.main_nav}>
                <div className="container-fluid">
                    <div className="row">
                        <div className="col-10 col-md-11 col-xl-4 pe-xl-0 pe-auto">
                            <div className="d-flex align-items-center gap-1 gap-sm-3">
                                <button onClick={props.toggleSidebar} className={`d-xl-none ${styles.menu_icon}`}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-text-align-justify preview-icon"><path d="M3 5h18" /><path d="M3 12h18" /><path d="M3 19h18" /></svg>
                                </button>

                                <img src={logo} className={styles.logo_img} alt="Azad univercity logo" width={70} height={112} />
                                <div className={`d-flex flex-column ${styles.nav_title}`}>
                                    <span>کانون‌های فرهنگی دانشجویان</span>
                                    <span>دانشگاه آزاد اسلامی واحد قم</span>
                                </div>
                            </div>
                        </div>

                        <div className="col-5 d-none d-xl-block">
                            <ul className={`${styles.nav_link_items} list-unstyled d-flex gap-5 align-items-center justify-content-center m-0 h-100`}>
                                <li>
                                    <Link to="/">خانه</Link>
                                </li>

                                <li>
                                    <Link to="/clubs">کانون‌ها</Link>
                                </li>

                                <li>
                                    <Link to="/activities">فعالیت‌ها</Link>
                                </li>

                                <li>
                                    <a href="#contact_us">تماس با ما</a>
                                </li>
                            </ul>
                        </div>

                        {/* search box */}
                        <div className="col-3 d-none d-xl-flex align-items-center">
                            <div className={styles.search_actions}>
                                <ClubSearch
                                    formClassName="search_box input-group d-flex justify-content-center"
                                    inputClassName={`${styles.search_input} shadow`}
                                    buttonClassName={`btn ${styles.search_btn} shadow`}
                                />
                                <AdminAccountLink
                                    isAuthLoading={isAuthLoading}
                                    isAuthenticated={isAuthenticated}
                                    className={styles.account_link}
                                />
                            </div>
                        </div>

                        <div className={`col-2 col-md-1 d-xl-none d-flex align-items-center justify-content-center gap-1 ${styles.mobile_actions}`}>
                            <button onClick={props.toggleSidebar} className={styles.menu_icon}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-search preview-icon"><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg>
                            </button>
                            <AdminAccountLink
                                isAuthLoading={isAuthLoading}
                                isAuthenticated={isAuthenticated}
                                className={styles.account_link}
                            />
                        </div>
                    </div>
                </div>
            </nav>
        </header>
    )
}
