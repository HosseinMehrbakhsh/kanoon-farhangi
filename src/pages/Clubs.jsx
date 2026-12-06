import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import styles from "./Clubs-Activities.module.css"
import Club from "../components/Club"
import ClubSearch from "../components/ClubSearch"
import { normalizeSearchText } from "../utils/search"
import { supabase } from "../lib/supabase"

export default function Clubs() {
    const [searchParams] = useSearchParams()
    const [clubs, setClubs] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const searchQuery = normalizeSearchText(searchParams.get("search") || "")

    useEffect(() => {
        let isCurrent = true

        async function fetchClubs() {
            setIsLoading(true)
            setError(null)

            try {
                const { data, error: fetchError } = await supabase
                    .from("clubs")
                    .select("id, title, main_img, mini_about")

                if (fetchError) throw fetchError

                if (isCurrent) setClubs(data ?? [])
            } catch {
                if (isCurrent) setError("دریافت فهرست کانون‌ها با خطا مواجه شد. لطفاً دوباره تلاش کنید.")
            } finally {
                if (isCurrent) setIsLoading(false)
            }
        }

        fetchClubs()

        return () => {
            isCurrent = false
        }
    }, [])

    const filteredClubs = searchQuery
        ? clubs.filter((club) => normalizeSearchText(club.title).includes(searchQuery))
        : clubs

    const clubsArr = filteredClubs.map((ClubData) => {
        return (
            <Club
                key={ClubData.id}
                id={ClubData.id}
                img={ClubData.main_img}
                title={ClubData.title}
                miniAbout={ClubData.mini_about}
            />
        )
    })


    return (
        <main className={styles.page}>
            <section className={`${styles.club_activity_head} py-3 py-md-4 shadow-sm`}>
                <div className="container">
                    <div className="d-flex flex-column align-items-center">
                        <span className="fs-2">کانون‌های فرهنگی</span>
                        <p className="col-7 col-sm-12 m-0 pt-2 fw-light text-center">آشنایی با کانون‌های فرهنگی دانشجویان دانشگاه آزاد اسلامی قم واحد پردیسان</p>
                    </div>
                </div>
            </section>

            <section className="pt-3 pt-md-4">
                <div className="container">
                    <div className="d-flex justify-content-center">

                        <ClubSearch
                            formClassName="clubs_search input-group d-flex justify-content-center"
                            inputClassName={`col-10 col-lg-7 ${styles.club_activity_search_input} p-2`}
                            buttonClassName={`${styles.club_activity_search_btn} p-2`}
                        />
                    </div>

                    <div className="py-4 py-md-5">
                        <div className="row g-4 d-flex justify-content-start">

                            {isLoading ? (
                                <p className="text-center text-secondary m-0 fs-5 pt-3" role="status" style={{height:"55vh"}}>
                                    در حال دریافت فهرست کانون‌ها...
                                </p>
                            ) : error ? (
                                <p className="text-center text-danger m-0 fs-5 pt-3" role="alert" style={{height:"55vh"}}>
                                    {error}
                                </p>
                            ) : clubsArr.length > 0 ? clubsArr : (
                                <p className="text-center text-secondary m-0 fs-5 pt-3" role="status" style={{height:"55vh"}}>
                                    کانونی با این نام پیدا نشد.
                                </p>
                            )}

                        </div>
                    </div>
                </div>
            </section>
        </main>
    )
}
