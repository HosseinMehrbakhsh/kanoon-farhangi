import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import styles from "./Clubs-Activities.module.css"
import Activity from "../components/activity"
import { normalizeSearchText } from "../utils/search"
import { supabase } from "../lib/supabase"


export default function Activities() {
    const [searchParams, setSearchParams] = useSearchParams()
    const [activities, setActivities] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const rawSearchQuery = searchParams.get("search") || ""
    const searchQuery = normalizeSearchText(rawSearchQuery)

    useEffect(() => {
        let isCurrent = true

        async function fetchActivities() {
            try {
                const [activitiesResult, clubsResult] = await Promise.all([
                    supabase
                        .from("activities")
                        .select("id, club_id, title, main_img, date")
                        .order("club_id", { ascending: true })
                        .order("id", { ascending: true }),
                    supabase
                        .from("clubs")
                        .select("id, title")
                        .order("id", { ascending: true }),
                ])

                if (activitiesResult.error) throw activitiesResult.error
                if (clubsResult.error) throw clubsResult.error

                const clubTitles = new Map(
                    (clubsResult.data ?? []).map((club) => [String(club.id), club.title])
                )

                if (isCurrent) {
                    setActivities((activitiesResult.data ?? []).map((activity) => ({
                        ...activity,
                        clubTitle: clubTitles.get(String(activity.club_id)) ?? "کانون نامشخص",
                    })))
                }
            } catch {
                if (isCurrent) setError("دریافت فهرست فعالیت‌ها با خطا مواجه شد. لطفاً دوباره تلاش کنید.")
            } finally {
                if (isCurrent) setIsLoading(false)
            }
        }

        fetchActivities()

        return () => {
            isCurrent = false
        }
    }, [])

    const filteredActivities = searchQuery
        ? activities.filter((activity) => (
            normalizeSearchText(activity.title).includes(searchQuery)
            || normalizeSearchText(activity.clubTitle).includes(searchQuery)
        ))
        : activities

    const activitiesArr = filteredActivities.map((activity) => {
        return (
            <Activity
                key={`${activity.club_id}-${activity.id}`}
                id={activity.id}
                clubId={activity.club_id}
                img={activity.main_img}
                title={activity.title}
                clubTitle={activity.clubTitle}
                date={activity.date}
            />
        )
    })


    return (
        <main className={styles.page}>
            <section className={`${styles.club_activity_head} py-3 py-md-4 shadow-sm`}>
                <div className="container">
                    <div className="d-flex flex-column align-items-center">
                        <span className="fs-2">فعالیت‌ کانون‌های فرهنگی</span>
                        <p className="col-7 col-sm-12 m-0 pt-2 fw-light text-center">آشنایی با فعالیت‌های فرهنگی دانشجویان دانشگاه آزاد اسلامی قم واحد پردیسان</p>
                    </div>
                </div>
            </section>

            <section className="pt-3 pt-md-4">
                <div className="container">
                    <div className="d-flex justify-content-center">

                        <form
                            className="clubs_search input-group d-flex justify-content-center"
                            onSubmit={(event) => {
                                event.preventDefault()
                                const formData = new FormData(event.currentTarget)
                                const query = formData.get("search")?.toString().trim() || ""
                                setSearchParams(query ? { search: query } : {})
                            }}
                        >
                            <input
                                type="search"
                                className={`col-10 col-lg-7 ${styles.club_activity_search_input} p-2`}
                                placeholder="جستجو در نام فعالیت یا کانون..."
                                aria-label="جستجو در نام فعالیت‌ها یا کانون‌ها"
                                name="search"
                                defaultValue={rawSearchQuery}
                            />
                            <button type="submit" className={`${styles.club_activity_search_btn} p-2`}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-search preview-icon"><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></svg>
                            </button>
                        </form>
                    </div>

                    <div className="py-4 py-md-5">
                        <div className="row g-4 d-flex justify-content-start">

                            {isLoading ? (
                                <p className="text-center text-secondary m-0 fs-5 pt-3" role="status" style={{ height: "55vh" }}>
                                    در حال دریافت فعالیت‌ها...
                                </p>
                            ) : error ? (
                                <p className="text-center text-danger m-0 fs-5 pt-3" role="alert" style={{ height: "55vh" }}>
                                    {error}
                                </p>
                            ) : activitiesArr.length > 0 ? activitiesArr : (
                                <p className="text-center text-secondary m-0 fs-5 pt-3" role="status" style={{ height: "55vh" }}>
                                    فعالیت یا کانونی با این نام پیدا نشد.
                                </p>
                            )}

                        </div>
                    </div>
                </div>
            </section>
        </main>
    )
}
