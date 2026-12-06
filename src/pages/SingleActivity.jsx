import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import styles from "./SingleActivity.module.css"
import detailImageStyles from "./DetailImage.module.css"
import { Link } from "react-router-dom"
import GalleryImg from "../components/galleryImg"
import ImageWithFallback from "../components/ImageWithFallback"
import { supabase } from "../lib/supabase"

export default function SingleActivity() {

    const [searchParams] = useSearchParams();
    const id = searchParams.get("id");
    const clubId = searchParams.get("clubId");
    const [activity, setActivity] = useState(null)
    const [admin, setAdmin] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [notFound, setNotFound] = useState(false)

    useEffect(() => {
        let isCurrent = true

        async function fetchActivity() {
            setIsLoading(true)
            setError(null)
            setNotFound(false)
            setActivity(null)
            setAdmin(null)

            if (!id || !clubId) {
                setNotFound(true)
                setIsLoading(false)
                return
            }

            try {
                const { data: activityData, error: activityError } = await supabase
                    .from("activities")
                    .select("id, club_id, title, about, location, participants, date, main_img, imgs, video")
                    .eq("id", id)
                    .eq("club_id", clubId)
                    .maybeSingle()

                if (activityError) throw activityError
                if (!activityData) {
                    if (isCurrent) setNotFound(true)
                    return
                }

                const { data: clubData, error: clubError } = await supabase
                    .from("clubs")
                    .select("admin")
                    .eq("id", clubId)
                    .maybeSingle()

                if (clubError) throw clubError
                if (!clubData) {
                    if (isCurrent) setNotFound(true)
                    return
                }

                if (isCurrent) {
                    setActivity(activityData)
                    setAdmin(clubData.admin)
                }
            } catch {
                if (isCurrent) setError("دریافت اطلاعات فعالیت با خطا مواجه شد. لطفاً دوباره تلاش کنید.")
            } finally {
                if (isCurrent) setIsLoading(false)
            }
        }

        fetchActivity()

        return () => {
            isCurrent = false
        }
    }, [id, clubId])

    if (isLoading || error || notFound || !activity) {
        const message = isLoading
            ? "در حال دریافت اطلاعات فعالیت..."
            : error || "فعالیت موردنظر پیدا نشد یا به این کانون تعلق ندارد."

        return (
            <main className={styles.loading_page}>
                <section className={`${styles.activity_head} py-3 py-md-4 shadow-sm`}>
                    <div className="container">
                        <div className="d-flex  flex-column flex-sm-row justify-content-between align-items-center gap-2 gap-sm-4">
                            <p className="m-0" role={error || notFound ? "alert" : "status"}>{message}</p>
                            <Link to="/activities" className={`${styles.single_activity_btn} d-flex align-items-center gap-1`}>
                                <span>رفتن به فعالیت‌ها</span>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
        )
    }

    const galleryImages = Array.isArray(activity.imgs) ? activity.imgs.filter(Boolean) : []
    const galleryArr = galleryImages.map((img, index) => <GalleryImg key={index} src={img} />)
    const videoUrl = typeof activity.video === "string" ? activity.video.trim() : ""

    return (
        <main>
            <section className={`${styles.activity_head} py-3 py-md-4 shadow-sm`}>
                <div className="container">
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 gap-sm-4">
                        <div className="fs-3">{activity.title}</div>
                        <Link to="/activities" className={`${styles.single_activity_btn} d-flex align-items-center gap-1`}>
                            <span>رفتن به فعالیت‌ها</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-arrow-left preview-icon"><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></svg>
                        </Link>
                    </div>
                </div>
            </section>

            <section className="about_club py-3 py-md-5">
                <div className="container">
                    <div className="row gy-4 g-lg-0">
                        <div className="col-12 col-lg-7 order-2 order-lg-1">
                            <div className="d-flex flex-column">
                                <span className="fs-3 pb-3">درباره فعالیت</span>
                                <p className="col-11 col-sm-10">{activity.about}</p>
                                <div className="row g-3 pt-3">
                                    <div className="col-6">
                                        <div className="d-flex align-items-center">
                                            <div className={`${styles.activity_stat_icon_container} rounded-circle`}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-map-pin preview-icon"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>
                                            </div>
                                            <div className="d-flex flex-column ps-3">
                                                <span className={`${styles.stat_title} fw-semibold`}>محل برگزاری</span>
                                                <span className="pt-1 small col-12 col-sm-9">{activity.location}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-6">
                                        <div className="d-flex align-items-center">
                                            <div className={`${styles.activity_stat_icon_container} rounded-circle`}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-user-round-group preview-icon"><path d="M17 21a5 5 0 00-10 0" /><path d="M22 10.5a3.5 3.5 0 00-5.507-2.868" /><path d="M7.507 7.632A3.5 3.5 0 002 10.5" /><circle cx="12" cy="13" r="3" /><circle cx="18.5" cy="4.5" r="2.5" /><circle cx="5.5" cy="4.5" r="2.5" /></svg>
                                            </div>
                                            <div className="d-flex flex-column ps-3">
                                                <span className={`${styles.stat_title} fw-semibold`}>تعداد شرکت کنندگان</span>
                                                <span className="pt-1 small">بیش از <span>{activity.participants}</span> نفر</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-6">
                                        <div className="d-flex align-items-center">
                                            <div className={`${styles.activity_stat_icon_container} rounded-circle`}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-calendar-clock preview-icon"><path d="M16 14v2.2l1.6 1" /><path d="M16 2v3" /><path d="M21 7.338V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h2.338" /><path d="M3 9h5.859" /><path d="M8 2v3" /><circle cx="16" cy="16" r="6" /></svg>
                                            </div>
                                            <div className="d-flex flex-column ps-3">
                                                <span className={`${styles.stat_title} fw-semibold`}>تاریخ برگزاری</span>
                                                <span className="pt-1 small ltr">{activity.date}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="col-6">
                                        <div className="d-flex align-items-center">
                                            <div className={`${styles.activity_stat_icon_container} rounded-circle`}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-user preview-icon"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                                            </div>
                                            <div className="d-flex flex-column ps-3">
                                                <span className={`${styles.stat_title} fw-semibold`}>مسئول برگزاری</span>
                                                <span className="pt-1 small">{admin ?? "ثبت نشده"}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="col-11 col-lg-5 order-1 order-lg-2">
                            <div className="h-100 d-flex align-items-center justify-content-start justify-content-lg-center">
                                <div className={detailImageStyles.frame}>
                                    <ImageWithFallback
                                        src={activity.main_img}
                                        className={detailImageStyles.image}
                                        placeholderClassName={detailImageStyles.placeholder}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {galleryArr.length > 0 && <section className="club_gallary py-3 py-md-4">
                <div className="container pb-3">
                    <div className="d-flex justify-content-between pb-3">
                        <span className="fs-3">گالری</span>
                    </div>

                    <div className="row g-3 d-flex flex-nowrap overflow-x-auto">

                        {galleryArr}

                    </div>
                </div>
            </section>}

            {videoUrl && <section className="Activity_Video py-3 py-md-4">
                <div className="container pb-3">
                    <div className="d-flex justify-content-between pb-3">
                        <span className="fs-3">ویدیو</span>
                    </div>

                    <div className={`${styles.video_container} d-flex justify-content-center`}>
                        <div className={`${styles.h_iframe_aparat_embed_frame}`}>
                            <span style={{ display: "block", paddingTop: "57%" }}></span>
                            <iframe className="rounded-3" src={videoUrl} allowFullScreen={true} webkitallowfullscreen="true" mozallowfullscreen="true"></iframe>
                        </div>
                    </div>
                </div>
            </section>}

        </main>
    )
}
