import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../lib/supabase"
import styles from "./AdminActivities.module.css"

const emptyForm = {
    club_id: "",
    title: "",
    title_en: "",
    main_img: "",
    date: "",
    about: "",
    imgs: "",
    video: "",
    location: "",
    participants: "",
}

export default function AdminActivities() {
    const [activities, setActivities] = useState([])
    const [clubs, setClubs] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [listError, setListError] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [form, setForm] = useState(emptyForm)
    const [formError, setFormError] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [actionError, setActionError] = useState("")

    async function loadData() {
        setIsLoading(true)
        setListError("")

        try {
            const [activitiesResult, clubsResult] = await Promise.all([
                supabase
                    .from("activities")
                    .select("id, club_id, title")
                    .order("id", { ascending: true }),
                supabase
                    .from("clubs")
                    .select("id, title")
                    .order("title", { ascending: true }),
            ])

            if (activitiesResult.error) throw activitiesResult.error
            if (clubsResult.error) throw clubsResult.error

            const clubTitles = new Map(
                (clubsResult.data ?? []).map((club) => [String(club.id), club.title]),
            )

            setClubs(clubsResult.data ?? [])
            setActivities((activitiesResult.data ?? []).map((activity) => ({
                ...activity,
                clubTitle: clubTitles.get(String(activity.club_id)) ?? "کانون نامشخص",
            })))
        } catch {
            setListError("دریافت فهرست فعالیت‌ها با خطا مواجه شد. اتصال و دسترسی دیتابیس را بررسی کنید.")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    function updateForm(event) {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
        setFormError("")
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setFormError("")

        if (!event.currentTarget.reportValidity()) return

        const requiredValues = [
            form.club_id,
            form.title,
            form.title_en,
            form.main_img,
            form.date,
            form.about,
            form.location,
        ]

        if (requiredValues.some((value) => !value.trim())) {
            setFormError("فیلدهای اجباری را کامل کنید.")
            return
        }

        const participants = Number(form.participants)
        if (!Number.isInteger(participants) || participants < 0) {
            setFormError("تعداد شرکت‌کنندگان باید یک عدد صحیح و غیرمنفی باشد.")
            return
        }

        const video = form.video.trim()
        if (video) {
            try {
                const parsedVideo = new URL(video)
                if (!['http:', 'https:'].includes(parsedVideo.protocol)) throw new Error("Invalid protocol")
            } catch {
                setFormError("لینک ویدئو باید یک آدرس معتبر HTTP یا HTTPS باشد.")
                return
            }
        }

        const imgs = form.imgs.split(/\r?\n/).map((image) => image.trim()).filter(Boolean)

        setIsSaving(true)
        try {
            const { error } = await supabase.from("activities").insert({
                club_id: form.club_id,
                title: form.title.trim(),
                title_en: form.title_en.trim(),
                main_img: form.main_img.trim(),
                date: form.date.trim(),
                about: form.about.trim(),
                imgs,
                video: video || null,
                location: form.location.trim(),
                participants,
            })

            if (error) throw error

            setForm(emptyForm)
            setShowForm(false)
            await loadData()
        } catch {
            setFormError("ثبت فعالیت انجام نشد. اطلاعات و مجوز ثبت در دیتابیس را بررسی کنید.")
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete(activity) {
        const confirmed = window.confirm(`آیا از حذف فعالیت «${activity.title}» مطمئن هستید؟`)
        if (!confirmed) return

        setActionError("")
        setDeletingId(activity.id)

        try {
            const { data, error } = await supabase
                .from("activities")
                .delete()
                .eq("id", activity.id)
                .select("id")

            if (error) throw error
            if (!data?.length) throw new Error("Delete was not permitted")

            await loadData()
        } catch {
            setActionError("حذف فعالیت انجام نشد. دسترسی حذف در Supabase را بررسی کنید.")
        } finally {
            setDeletingId(null)
        }
    }

    function openForm() {
        setFormError("")
        setShowForm(true)
    }

    function closeForm() {
        if (isSaving) return
        setShowForm(false)
        setForm(emptyForm)
        setFormError("")
    }

    return (
        <main className={styles.page} dir="rtl">
            <div className={styles.container}>
                <div className={styles.backRow}>
                    <Link className={styles.backButton} to="/admin">
                        <span>بازگشت به داشبورد</span>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
                    </Link>
                </div>
                <header className={styles.header}>
                    <h1>مدیریت فعالیت‌ها</h1>
                    {!showForm && (
                        <button className={styles.addButton} type="button" onClick={openForm}>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                            افزودن فعالیت جدید
                        </button>
                    )}
                </header>

                {showForm && (
                    <section className={styles.formCard} aria-labelledby="new-activity-title">
                        <div className={styles.formHeading}>
                            <h2 id="new-activity-title">افزودن فعالیت جدید</h2>
                            <button className={styles.cancelButton} type="button" onClick={closeForm} disabled={isSaving}>
                                بستن فرم
                            </button>
                        </div>

                        {clubs.length === 0 && !isLoading ? (
                            <p className={styles.error} role="alert">برای ثبت فعالیت، ابتدا باید کانونی در سامانه ثبت شده باشد.</p>
                        ) : (
                            <form className={styles.form} onSubmit={handleSubmit} noValidate>
                                <div className={styles.fieldsGrid}>
                                    <label className={styles.field}>
                                        <span>کانون مربوطه</span>
                                        <select name="club_id" value={form.club_id} onChange={updateForm} required disabled={isSaving}>
                                            <option value="">انتخاب کانون</option>
                                            {clubs.map((club) => <option key={club.id} value={club.id}>{club.title}</option>)}
                                        </select>
                                    </label>
                                    <label className={styles.field}>
                                        <span>عنوان فارسی فعالیت</span>
                                        <input name="title" value={form.title} onChange={updateForm} required disabled={isSaving} />
                                    </label>
                                    <label className={styles.field}>
                                        <span>عنوان انگلیسی فعالیت</span>
                                        <input name="title_en" value={form.title_en} onChange={updateForm} required dir="ltr" disabled={isSaving} />
                                    </label>
                                    <label className={styles.field}>
                                        <span>آدرس تصویر اصلی</span>
                                        <input name="main_img" value={form.main_img} onChange={updateForm} required dir="ltr" placeholder="https://s6.uupload.ir/files/6_wbpb7.webp" disabled={isSaving} />
                                    </label>
                                    <label className={styles.field}>
                                        <span>تاریخ برگزاری</span>
                                        <input name="date" value={form.date} onChange={updateForm} required placeholder="1405/07/10" disabled={isSaving} />
                                    </label>
                                    <label className={styles.field}>
                                        <span>محل برگزاری</span>
                                        <input name="location" value={form.location} onChange={updateForm} required disabled={isSaving} />
                                    </label>
                                    <label className={styles.field}>
                                        <span>تعداد شرکت‌کنندگان</span>
                                        <input name="participants" type="number" min="0" step="1" value={form.participants} onChange={updateForm} required disabled={isSaving} />
                                    </label>
                                    <label className={`${styles.field} ${styles.fullWidth}`}>
                                        <span>توضیحات فعالیت</span>
                                        <textarea name="about" rows="5" value={form.about} onChange={updateForm} required disabled={isSaving} />
                                    </label>
                                    <label className={`${styles.field} ${styles.fullWidth}`}>
                                        <span>تصاویر گالری (اختیاری؛ هر آدرس در یک خط)</span>
                                        <textarea name="imgs" rows="4" value={form.imgs} onChange={updateForm} dir="ltr" placeholder="https://s6.uupload.ir/files/6_wbpb7.webp" disabled={isSaving} />
                                    </label>
                                    <label className={`${styles.field} ${styles.fullWidth}`}>
                                        <span>لینک ویدئو (اختیاری)</span>
                                        <input name="video" type="url" value={form.video} onChange={updateForm} dir="ltr" placeholder="https://www.aparat.com/video/video/embed/videohash/n58hu06/vt/frame" disabled={isSaving} />
                                    </label>
                                </div>

                                {formError && <p className={styles.error} role="alert">{formError}</p>}

                                <div className={styles.formActions}>
                                    <button className={styles.submitButton} type="submit" disabled={isSaving || clubs.length === 0}>
                                        {isSaving ? "در حال ثبت..." : "ثبت فعالیت"}
                                    </button>
                                    <button className={styles.cancelButton} type="button" onClick={closeForm} disabled={isSaving}>
                                        انصراف
                                    </button>
                                </div>
                            </form>
                        )}
                    </section>
                )}

                {actionError && <p className={styles.error} role="alert">{actionError}</p>}

                <section className={styles.listCard} aria-label="فهرست فعالیت‌ها">
                    {isLoading ? (
                        <p className={styles.state} role="status">در حال دریافت فهرست فعالیت‌ها...</p>
                    ) : listError ? (
                        <p className={styles.error} role="alert">{listError}</p>
                    ) : activities.length === 0 ? (
                        <p className={styles.state}>هنوز فعالیتی ثبت نشده است.</p>
                    ) : (
                        <ul className={styles.activityList}>
                            {activities.map((activity) => (
                                <li className={styles.activityRow} key={activity.id}>
                                    <div className={styles.activityCopy}>
                                        <span className={styles.activityName}>{activity.title}</span>
                                        <span className={styles.clubName}>کانون: {activity.clubTitle}</span>
                                    </div>
                                    <button
                                        className={styles.deleteButton}
                                        type="button"
                                        aria-label={`حذف فعالیت ${activity.title}`}
                                        title="حذف فعالیت"
                                        onClick={() => handleDelete(activity)}
                                        disabled={deletingId !== null}
                                    >
                                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5" /></svg>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </main>
    )
}
