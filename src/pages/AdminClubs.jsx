import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../lib/supabase"
import styles from "./AdminClubs.module.css"

const emptyForm = {
    title: "",
    title_en: "",
    main_img: "",
    mini_about: "",
    about: "",
    foundation: "",
    members: "",
    admin: "",
    admin_phone: "",
}

function normalizeIranianMobile(value) {
    return value
        .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
        .replace(/[\s()-]/g, "")
}

export default function AdminClubs() {
    const [clubs, setClubs] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [listError, setListError] = useState("")
    const [showForm, setShowForm] = useState(false)
    const [form, setForm] = useState(emptyForm)
    const [formError, setFormError] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const [deletingId, setDeletingId] = useState(null)
    const [actionError, setActionError] = useState("")

    async function loadClubs() {
        setIsLoading(true)
        setListError("")

        try {
            const { data, error } = await supabase
                .from("clubs")
                .select("id, title")
                .order("title", { ascending: true })

            if (error) throw error
            setClubs(data ?? [])
        } catch {
            setListError("دریافت فهرست کانون‌ها با خطا مواجه شد. دسترسی دیتابیس را بررسی کنید.")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadClubs()
    }, [])

    function updateForm(event) {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
        setFormError("")
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setFormError("")

        const formElement = event.currentTarget
        if (!formElement.reportValidity()) return

        const requiredValues = [
            form.title,
            form.title_en,
            form.main_img,
            form.mini_about,
            form.about,
            form.foundation,
            form.admin,
            form.admin_phone,
        ]

        if (requiredValues.some((value) => !value.trim())) {
            setFormError("همه فیلدها باید تکمیل شوند.")
            return
        }

        const members = Number(form.members)
        const adminPhone = normalizeIranianMobile(form.admin_phone.trim())


        if (!Number.isInteger(members) || members < 0) {
            setFormError("تعداد اعضا باید یک عدد صحیح و غیرمنفی باشد.")
            return
        }

        if (!/^(?:09\d{9}|\+989\d{9}|00989\d{9})$/.test(adminPhone)) {
            setFormError("شماره موبایل را به‌صورت معتبر وارد کنید؛ مانند 09123456789 یا +989123456789.")
            return
        }

        setIsSaving(true)
        try {
            const { error } = await supabase.from("clubs").insert({
                title: form.title.trim(),
                title_en: form.title_en.trim(),
                main_img: form.main_img.trim(),
                mini_about: form.mini_about.trim(),
                about: form.about.trim(),
                foundation: form.foundation,
                members,
                admin: form.admin.trim(),
                admin_phone: adminPhone,
            })

            if (error) throw error

            setForm(emptyForm)
            setShowForm(false)
            await loadClubs()
        } catch {
            setFormError("ثبت کانون انجام نشد. اطلاعات و مجوز ثبت در دیتابیس را بررسی کنید.")
        } finally {
            setIsSaving(false)
        }
    }

    async function handleDelete(club) {
        const confirmed = window.confirm(
            `آیا از حذف کانون «${club.title}» مطمئن هستید؟ تمام فعالیت‌های مرتبط با این کانون نیز حذف خواهند شد.`,
        )
        if (!confirmed) return

        setActionError("")
        setDeletingId(club.id)

        try {
            const { data, error } = await supabase
                .from("clubs")
                .delete()
                .eq("id", club.id)
                .select("id")

            if (error) throw error
            if (!data?.length) throw new Error("حذف انجام نشد یا مجوز DELETE وجود ندارد.")

            await loadClubs()
        } catch {
            setActionError("حذف کانون انجام نشد. احتمالاً Policy حذف در Supabase فعال نیست.")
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
                    <h1>مدیریت کانون‌ها</h1>
                    {!showForm && (
                        <button className={styles.addButton} type="button" onClick={openForm}>
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                            افزودن کانون جدید
                        </button>
                    )}
                </header>

                {showForm && (
                    <section className={styles.formCard} aria-labelledby="new-club-title">
                        <div className={styles.formHeading}>
                            <h2 id="new-club-title">افزودن کانون جدید</h2>
                            <button className={styles.cancelButton} type="button" onClick={closeForm} disabled={isSaving}>
                                بستن فرم
                            </button>
                        </div>

                        <form className={styles.form} onSubmit={handleSubmit} noValidate>
                            <div className={styles.fieldsGrid}>
                                <label className={styles.field}>
                                    <span>نام فارسی کانون</span>
                                    <input name="title" value={form.title} onChange={updateForm} required disabled={isSaving} />
                                </label>
                                <label className={styles.field}>
                                    <span>نام انگلیسی کانون</span>
                                    <input name="title_en" value={form.title_en} onChange={updateForm} required dir="ltr" disabled={isSaving} />
                                </label>
                                <label className={styles.field}>
                                    <span>آدرس تصویر اصلی</span>
                                    <input name="main_img" value={form.main_img} onChange={updateForm} required dir="ltr" placeholder="https://s6.uupload.ir/files/6_wbpb7.webp" disabled={isSaving} />
                                </label>
                                <label className={styles.field}>
                                    <span>تاریخ تأسیس</span>
                                    <input name="foundation" type="text" value={form.foundation} onChange={updateForm} required disabled={isSaving} />
                                </label>
                                <label className={`${styles.field} ${styles.fullWidth}`}>
                                    <span>توضیح کوتاه کانون (نهایت 5 کلمه)</span>
                                    <textarea name="mini_about" rows="2" value={form.mini_about} onChange={updateForm} required disabled={isSaving} />
                                </label>
                                <label className={`${styles.field} ${styles.fullWidth}`}>
                                    <span>توضیحات کامل کانون</span>
                                    <textarea name="about" rows="5" value={form.about} onChange={updateForm} required disabled={isSaving} />
                                </label>
                                <label className={styles.field}>
                                    <span>تعداد اعضا</span>
                                    <input name="members" type="number" min="0" step="1" value={form.members} onChange={updateForm} required disabled={isSaving} />
                                </label>
                                <label className={styles.field}>
                                    <span>نام مدیر کانون</span>
                                    <input name="admin" value={form.admin} onChange={updateForm} required disabled={isSaving} />
                                </label>
                                <label className={styles.field}>
                                    <span>شماره تماس مسئول کانون</span>
                                    <input
                                        name="admin_phone"
                                        type="tel"
                                        inputMode="tel"
                                        autoComplete="tel"
                                        value={form.admin_phone}
                                        onChange={updateForm}
                                        required
                                        dir="ltr"
                                        placeholder="09123456789"
                                        disabled={isSaving}
                                    />
                                </label>
                            </div>

                            {formError && <p className={styles.error} role="alert">{formError}</p>}

                            <div className={styles.formActions}>
                                <button className={styles.submitButton} type="submit" disabled={isSaving}>
                                    {isSaving ? "در حال ثبت..." : "ثبت کانون"}
                                </button>
                                <button className={styles.cancelButton} type="button" onClick={closeForm} disabled={isSaving}>
                                    انصراف
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {actionError && <p className={styles.error} role="alert">{actionError}</p>}

                <section className={styles.listCard} aria-label="فهرست کانون‌ها">
                    {isLoading ? (
                        <p className={styles.state} role="status">در حال دریافت فهرست کانون‌ها...</p>
                    ) : listError ? (
                        <p className={styles.error} role="alert">{listError}</p>
                    ) : clubs.length === 0 ? (
                        <p className={styles.state}>هنوز کانونی ثبت نشده است.</p>
                    ) : (
                        <ul className={styles.clubList}>
                            {clubs.map((club) => (
                                <li className={styles.clubRow} key={club.id}>
                                    <span className={styles.clubName}>{club.title}</span>
                                    <button
                                        className={styles.deleteButton}
                                        type="button"
                                        aria-label={`حذف کانون ${club.title}`}
                                        title="حذف کانون"
                                        onClick={() => handleDelete(club)}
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
