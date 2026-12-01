"use client"

import { useRef, useState } from "react"
import { generateReactHelpers } from "@uploadthing/react"
import { ImagePlus, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import type { ourFileRouter } from "@/lib/uploadthing/router"
import { cn } from "@/lib/utils"
import { FoodImage } from "@/components/shared/FoodImage"

const { useUploadThing } = generateReactHelpers<typeof ourFileRouter>()

// Keep these in step with the limits in your file router, which is what enforces them.
const MAX_SIZE_MB = 2
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]

interface ImageUploadProps {
  currentUrl?: string | null
  endpoint: "categoryImage" | "menuItemImage"
  /** Receives the new image URL, or an empty string when the image is removed. */
  onUploadComplete: (url: string) => void
  label?: string
  className?: string
}

export function ImageUpload({
  currentUrl,
  endpoint,
  onUploadComplete,
  label = "Upload image",
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [progress, setProgress] = useState(0)

  const { startUpload, isUploading } = useUploadThing(endpoint, {
    onUploadProgress: (value) => setProgress(value),
    onClientUploadComplete: (files) => {
      const data = files[0]?.serverData as { url?: string } | null | undefined

      if (!data?.url) {
        toast.error("The upload finished, but no image link came back.")
        return
      }

      onUploadComplete(data.url)
      toast.success("Image uploaded")
    },
    onUploadError: (error) => {
      toast.error(error.message || "Upload failed. Please try again.")
    },
  })

  function handleFile(file: File | undefined) {
    if (!file || isUploading) return

    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Use a JPG, PNG or WEBP image.")
      return
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`The image must be ${MAX_SIZE_MB}MB or smaller.`)
      return
    }

    setProgress(0)
    void startUpload([file])
  }

  const openFilePicker = () => inputRef.current?.click()

  return (
    <div className={cn("w-full max-w-sm space-y-3", className)}>
      <div
        onDragOver={(event) => {
          event.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setIsDragging(false)
          }
        }}
        onDrop={(event) => {
          event.preventDefault()
          setIsDragging(false)
          handleFile(event.dataTransfer.files[0])
        }}
        className={cn(
          "relative aspect-[4/3] overflow-hidden rounded-2xl border bg-background transition-colors",
          !currentUrl && "border-2 border-dashed",
          isDragging && "border-primary bg-muted"
        )}
      >
        {currentUrl ? (
          <FoodImage
            src={currentUrl}
            alt="Selected image preview"
            sizes="384px"
          />
        ) : (
          <button
            type="button"
            onClick={openFilePicker}
            disabled={isUploading}
            className="flex size-full flex-col items-center justify-center gap-2 rounded-2xl px-6 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-muted">
              <ImagePlus className="size-5 text-muted-foreground" />
            </span>
            <span className="text-sm font-medium">{label}</span>
            <span className="text-xs text-muted-foreground">
              Drag a file here or click to browse
            </span>
          </button>
        )}

        {isUploading && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/90"
          >
            <Loader2 className="size-6 animate-spin text-primary" />
            <span className="text-sm font-medium tabular-nums">
              Uploading {progress}%
            </span>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="hidden"
        onChange={(event) => {
          handleFile(event.target.files?.[0])
          event.target.value = "" // allows picking the same file again
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          JPG, PNG or WEBP, up to {MAX_SIZE_MB}MB
        </p>

        {currentUrl && (
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openFilePicker}
              disabled={isUploading}
            >
              Replace
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
              onClick={() => onUploadComplete("")}
              disabled={isUploading}
            >
              Remove
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
