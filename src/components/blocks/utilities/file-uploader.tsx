import * as React from "react"
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  FileIcon,
  RefreshCwIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export interface UploadedFileItem {
  id: string
  file?: File
  name: string
  size: number
  type: string
  status: "queued" | "uploading" | "complete" | "error"
  progress: number
  error?: string
}

export interface FileUploaderProps {
  accept?: string[]
  maxSizeBytes?: number
  maxFiles?: number
  multiple?: boolean
  initialFiles?: UploadedFileItem[]
  onUpload?: (
    file: File,
    onProgress: (percent: number) => void
  ) => Promise<void> | void
  onRemove?: (fileId: string) => void
  title?: string
  description?: string
  className?: string
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  const exponent = Math.min(
    units.length - 1,
    Math.floor(Math.log(bytes) / Math.log(1024))
  )
  const value = bytes / 1024 ** exponent
  return `${exponent === 0 ? value : value.toFixed(1)} ${units[exponent]}`
}

function matchesAccept(file: File, accept?: string[]): boolean {
  if (!accept || accept.length === 0) return true
  const fileName = file.name.toLowerCase()
  const mimeType = file.type.toLowerCase()

  return accept.some((rule) => {
    const normalized = rule.trim().toLowerCase()
    if (!normalized) return true
    if (normalized.startsWith(".")) {
      return fileName.endsWith(normalized)
    }
    if (normalized.endsWith("/*")) {
      return mimeType.startsWith(normalized.slice(0, -1))
    }
    return mimeType === normalized
  })
}

export function FileUploader({
  accept,
  maxSizeBytes = 5 * 1024 * 1024,
  maxFiles = 5,
  multiple = true,
  initialFiles = [],
  onUpload,
  onRemove,
  title = "Upload Assets",
  description,
  className,
}: FileUploaderProps) {
  const [files, setFiles] = React.useState<UploadedFileItem[]>(initialFiles)
  const [isDragging, setIsDragging] = React.useState(false)
  const [rejectionMessages, setRejectionMessages] = React.useState<string[]>([])
  const inputRef = React.useRef<HTMLInputElement>(null)
  const inputId = React.useId()

  const startUpload = React.useCallback(
    async (itemId: string, file: File) => {
      if (!onUpload) {
        setFiles((prev) =>
          prev.map((entry) =>
            entry.id === itemId
              ? { ...entry, status: "complete", progress: 100 }
              : entry
          )
        )
        return
      }

      setFiles((prev) =>
        prev.map((entry) =>
          entry.id === itemId
            ? { ...entry, status: "uploading", progress: 5, error: undefined }
            : entry
        )
      )

      try {
        await onUpload(file, (percent) => {
          const clamped = Math.max(0, Math.min(100, Math.round(percent)))
          setFiles((prev) =>
            prev.map((entry) =>
              entry.id === itemId ? { ...entry, progress: clamped } : entry
            )
          )
        })
        setFiles((prev) =>
          prev.map((entry) =>
            entry.id === itemId
              ? { ...entry, status: "complete", progress: 100 }
              : entry
          )
        )
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Upload failed."
        setFiles((prev) =>
          prev.map((entry) =>
            entry.id === itemId
              ? { ...entry, status: "error", error: message }
              : entry
          )
        )
      }
    },
    [onUpload]
  )

  const handleFilesAdded = (incomingList: FileList | File[]) => {
    const incoming = Array.from(incomingList)
    if (incoming.length === 0) return

    const rejections: string[] = []
    const acceptedItems: UploadedFileItem[] = []
    let remainingSlots = Math.max(0, maxFiles - files.length)

    for (const file of incoming) {
      if (remainingSlots <= 0) {
        rejections.push(
          `"${file.name}" skipped: maximum of ${maxFiles} files reached.`
        )
        continue
      }

      if (!matchesAccept(file, accept)) {
        rejections.push(
          `"${file.name}" has an unsupported format${accept?.length ? ` (${accept.join(", ")})` : ""}.`
        )
        continue
      }

      if (file.size > maxSizeBytes) {
        rejections.push(
          `"${file.name}" exceeds the ${formatFileSize(maxSizeBytes)} size limit.`
        )
        continue
      }

      remainingSlots -= 1
      const id = `file-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      acceptedItems.push({
        id,
        file,
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        status: onUpload ? "uploading" : "complete",
        progress: onUpload ? 0 : 100,
      })
    }

    setRejectionMessages(rejections)
    if (acceptedItems.length > 0) {
      setFiles((prev) => [...prev, ...acceptedItems])
      for (const item of acceptedItems) {
        if (item.file) {
          void startUpload(item.id, item.file)
        }
      }
    }
  }

  const handleRemoveFile = (fileId: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== fileId))
    setRejectionMessages([])
    onRemove?.(fileId)
  }

  const acceptLabel = accept?.length ? accept.join(", ") : "All file types"
  const resolvedDescription =
    description ??
    `Drag and drop up to ${maxFiles} files (${acceptLabel}, max ${formatFileSize(maxSizeBytes)} each).`

  return (
    <Card className={cn("@container w-full min-w-0", className)}>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription className="mt-1">
              {resolvedDescription}
            </CardDescription>
          </div>
          <Badge variant="outline" className="font-mono tabular-nums">
            {files.length}/{maxFiles} files
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <div
          data-dragging={isDragging ? "" : undefined}
          onDragEnter={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={(event) => {
            event.preventDefault()
            setIsDragging(false)
          }}
          onDrop={(event) => {
            event.preventDefault()
            setIsDragging(false)
            if (event.dataTransfer.files.length > 0) {
              handleFilesAdded(event.dataTransfer.files)
            }
          }}
          className={cn(
            "flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border bg-muted/25 hover:border-primary/50"
          )}
        >
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={accept?.join(",")}
            multiple={multiple}
            aria-label="Choose files to upload"
            className="sr-only"
            onChange={(event) => {
              if (event.target.files) {
                handleFilesAdded(event.target.files)
              }
              event.target.value = ""
            }}
          />

          <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UploadCloudIcon className="size-5" />
          </div>

          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-foreground">
              Drop files here or select from disk
            </p>
            <p className="text-xs text-muted-foreground">
              Supported: {acceptLabel} • Up to {formatFileSize(maxSizeBytes)}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => inputRef.current?.click()}
          >
            Browse files
          </Button>
        </div>

        {rejectionMessages.length > 0 ? (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertTitle>Some files could not be added</AlertTitle>
            <AlertDescription>
              <ul className="flex list-disc flex-col gap-1 pl-4 text-xs">
                {rejectionMessages.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        ) : null}

        {files.length > 0 ? (
          <div className="flex flex-col gap-2.5">
            {files.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-lg border-[length:var(--border-width)] border-border bg-card p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                      {item.status === "complete" ? (
                        <CheckCircle2Icon className="size-4 text-success" />
                      ) : item.status === "error" ? (
                        <AlertCircleIcon className="size-4 text-destructive" />
                      ) : (
                        <FileIcon className="size-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-foreground">
                        {item.name}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono tabular-nums">
                          {formatFileSize(item.size)}
                        </span>
                        {item.error ? (
                          <span className="text-destructive">{item.error}</span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge
                      variant={
                        item.status === "complete"
                          ? "success"
                          : item.status === "error"
                            ? "destructive"
                            : "secondary"
                      }
                      className="text-[10px] capitalize"
                    >
                      {item.status}
                    </Badge>
                    {item.status === "error" && item.file ? (
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Retry ${item.name}`}
                        onClick={() => {
                          if (item.file) void startUpload(item.id, item.file)
                        }}
                      >
                        <RefreshCwIcon className="size-3.5" />
                      </Button>
                    ) : null}
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => handleRemoveFile(item.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2Icon className="size-3.5" />
                    </Button>
                  </div>
                </div>

                {item.status === "uploading" ? (
                  <Progress
                    value={item.progress}
                    aria-label={`Upload progress for ${item.name}`}
                  />
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
