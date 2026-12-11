import { Download, FilePlus2, FileText, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { documentsApi } from '../../../api/documents'
import { Button, Card, EmptyState, ErrorState, Skeleton } from '../../../components/ui'
import { formatDateTime } from '../../../lib/dates'
import { formatFileSize } from '../../../lib/files'
import { parseApiError } from '../../../lib/parseApiError'
import { toast } from 'sonner'

const MAX_FILE_SIZE = 10 * 1024 * 1024

export function DocumentsSection({
  tripId,
  isOwner,
  currentUserId,
}: {
  tripId: number
  isOwner: boolean
  currentUserId: number
}) {
  const client = useQueryClient()
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const documents = useQuery({
    queryKey: ['documents', tripId],
    queryFn: () => documentsApi.list(tripId),
  })
  const upload = useMutation({
    mutationFn: (file: File) => documentsApi.upload(tripId, file, setUploadProgress),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['documents', tripId] })
      toast.success('Document uploaded.')
      setUploadProgress(null)
      if (inputRef.current) inputRef.current.value = ''
    },
    onError: (error) => {
      toast.error(parseApiError(error).message)
      setUploadProgress(null)
    },
  })
  const remove = useMutation({
    mutationFn: (id: number) => documentsApi.remove(tripId, id),
    onSuccess: () => {
      toast.success('Document deleted.')
      return client.invalidateQueries({ queryKey: ['documents', tripId] })
    },
    onError: (error) => toast.error(parseApiError(error).message),
  })

  function chooseFile(file?: File) {
    if (!file) return
    if (file.size > MAX_FILE_SIZE) {
      toast.error('That file is over 10 MB. Choose a smaller file.')
      return
    }
    upload.mutate(file)
  }

  async function download(id: number, name: string) {
    try {
      const blob = await documentsApi.download(tripId, id)
      const objectUrl = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = objectUrl
      anchor.download = name
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
    } catch (error) {
      toast.error(parseApiError(error).message)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Trip documents</h2>
        <p className="text-sm text-slate-500">
          Share tickets, confirmations, and files up to 10 MB.
        </p>
      </div>
      <Card>
        <label
          htmlFor="trip-document-file"
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            chooseFile(event.dataTransfer.files[0])
          }}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-5 py-9 text-center transition ${dragging ? 'border-brand bg-brand-soft' : 'border-slate-200 bg-slate-50 hover:border-brand/50'}`}
        >
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand shadow-sm">
            <FilePlus2 size={22} />
          </span>
          <span className="mt-3 font-semibold">Drop a document here or browse</span>
          <span className="mt-1 text-sm text-slate-500">Maximum file size: 10 MB</span>
          <input
            ref={inputRef}
            id="trip-document-file"
            type="file"
            className="sr-only"
            onChange={(event) => chooseFile(event.target.files?.[0])}
            disabled={upload.isPending}
          />
        </label>
        {uploadProgress !== null && (
          <div className="mt-4" aria-live="polite">
            <div className="mb-1 flex justify-between text-xs text-slate-500">
              <span>Uploading…</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}
      </Card>
      {documents.isLoading && (
        <div className="space-y-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      )}
      {documents.isError && (
        <ErrorState
          message={parseApiError(documents.error).message}
          retry={() => void documents.refetch()}
        />
      )}
      {documents.data?.length === 0 && (
        <EmptyState title="No documents shared yet">Uploaded trip files will show here.</EmptyState>
      )}
      {documents.data && documents.data.length > 0 && (
        <Card className="p-0">
          <ul className="divide-y divide-slate-100">
            {documents.data.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600">
                    <FileText size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{item.originalFileName}</p>
                    <p className="text-xs text-slate-500">
                      {formatFileSize(item.fileSize)} · {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    aria-label={`Download ${item.originalFileName}`}
                    onClick={() => void download(item.id, item.originalFileName)}
                  >
                    <Download size={17} />
                  </Button>
                  {(isOwner || item.uploadedById === currentUserId) && (
                    <Button
                      variant="ghost"
                      aria-label={`Delete ${item.originalFileName}`}
                      className="text-rose-700"
                      disabled={remove.isPending}
                      onClick={() =>
                        window.confirm(`Delete “${item.originalFileName}”?`) &&
                        remove.mutate(item.id)
                      }
                    >
                      <Trash2 size={17} />
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
