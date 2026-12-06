import { useState } from "react"

export default function ImageWithFallback({
    src,
    alt = "",
    className = "",
    placeholderClassName = "",
    onClick,
}) {
    const imageSrc = typeof src === "string" ? src.trim() : ""
    const [failedSrc, setFailedSrc] = useState(null)

    if (!imageSrc || failedSrc === imageSrc) {
        return (
            <div
                className={`${className} ${placeholderClassName}`.trim()}
                role="img"
                aria-label={alt || "تصویر در دسترس نیست"}
                onClick={onClick}
            />
        )
    }

    return (
        <img
            src={imageSrc}
            alt={alt}
            className={className}
            onError={() => setFailedSrc(imageSrc)}
            onClick={onClick}
        />
    )
}
