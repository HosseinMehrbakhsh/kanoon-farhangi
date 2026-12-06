import { useEffect, useState } from "react"
import styles from "./galleryImg.module.css"
import ImageWithFallback from "./ImageWithFallback"

export default function GalleryImg(props) {
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        if (!isOpen) return

        const closeOnEscape = (event) => {
            if (event.key === "Escape") setIsOpen(false)
        }

        document.addEventListener("keydown", closeOnEscape)
        return () => document.removeEventListener("keydown", closeOnEscape)
    }, [isOpen])

    return (
        <div className="col-11 col-sm-6 col-lg-3">
            <button
                type="button"
                className={styles.thumbnailButton}
                onClick={() => setIsOpen(true)}
                aria-label="نمایش تصویر در اندازه بزرگ"
            >
                <ImageWithFallback
                    src={props.src}
                    className={styles.thumbnailImage}
                    placeholderClassName={styles.thumbnailPlaceholder}
                    alt={props.alt ?? "تصویر گالری"}
                />
            </button>

            {isOpen && (
                <div
                    className={styles.lightbox}
                    role="dialog"
                    aria-modal="true"
                    aria-label="نمایش تصویر گالری"
                    onClick={() => setIsOpen(false)}
                >
                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={() => setIsOpen(false)}
                        aria-label="بستن تصویر"
                    >
                        <span aria-hidden="true">&times;</span>
                    </button>
                    <ImageWithFallback
                        src={props.src}
                        className={styles.fullImage}
                        placeholderClassName={styles.fullImagePlaceholder}
                        alt={props.alt ?? "تصویر گالری"}
                        onClick={(event) => event.stopPropagation()}
                    />
                </div>
            )}
        </div>
    )
}
