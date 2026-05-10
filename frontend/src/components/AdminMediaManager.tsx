import React from 'react';
// @ts-ignore
import type { ContentImage } from '../types';

interface AdminMediaManagerProps {
  title: string;
  hint?: string;
  items: ContentImage[];
  onChange: (items: ContentImage[]) => void;
  onUploadFile?: (file: File, onProgress?: (percent: number) => void) => Promise<ContentImage>;
  onItemsRemoved?: (items: ContentImage[]) => void;
  inputId: string;
  maxItems?: number;
}

interface UploadItemState {
  id: string;
  name: string;
  progress: number;
  status: 'uploading' | 'done' | 'failed';
  error?: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const AdminMediaManager: React.FC<AdminMediaManagerProps> = ({ title, hint, items, onChange, onUploadFile, onItemsRemoved, inputId, maxItems }) => {
  const [uploading, setUploading] = React.useState(false);
  const [uploadMessages, setUploadMessages] = React.useState<string[]>([]);
  const [uploadItems, setUploadItems] = React.useState<UploadItemState[]>([]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files);
    const errors: string[] = [];
    const availableSlots = typeof maxItems === 'number' ? Math.max(maxItems - items.length, 0) : fileArray.length;
    if (typeof maxItems === 'number' && availableSlots === 0) {
      setUploadMessages([`Maximum of ${maxItems} image${maxItems === 1 ? '' : 's'} allowed.`]);
      return;
    }

    const validFiles = fileArray.filter((file) => {
      if (!file.type.startsWith('image/')) {
        errors.push(`${file.name}: only image files are allowed.`);
        return false;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        errors.push(`${file.name}: exceeds 5MB.`);
        return false;
      }
      return true;
    });

    if (errors.length > 0) {
      setUploadMessages(errors);
    } else {
      setUploadMessages([]);
    }

    if (validFiles.length === 0) {
      return;
    }

    const filesToUpload = validFiles.slice(0, availableSlots);
    if (filesToUpload.length < validFiles.length) {
      errors.push(`Only ${availableSlots} additional image${availableSlots === 1 ? '' : 's'} can be uploaded here.`);
    }

    const queue = filesToUpload.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: file.name,
      progress: 0,
      status: 'uploading' as const,
    }));
    setUploadItems(queue);

    try {
      setUploading(true);
      const uploaded: ContentImage[] = [];

      for (let index = 0; index < filesToUpload.length; index += 1) {
        const file = filesToUpload[index];
        const queueItemId = queue[index].id;

        try {
          const item = onUploadFile
            ? await onUploadFile(file, (percent) => {
                setUploadItems((prev) => prev.map((entry) => (
                  entry.id === queueItemId ? { ...entry, progress: percent } : entry
                )));
              })
            : {
                src: await readFileAsDataUrl(file),
                caption: file.name,
              };

          uploaded.push(item);
          setUploadItems((prev) => prev.map((entry) => (
            entry.id === queueItemId ? { ...entry, progress: 100, status: 'done' } : entry
          )));
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Upload failed.';
          setUploadItems((prev) => prev.map((entry) => (
            entry.id === queueItemId ? { ...entry, status: 'failed', error: message } : entry
          )));
          setUploadMessages((prev) => [...prev, `${file.name}: ${message}`]);
        }
      }

      if (uploaded.length > 0) {
        const nextItems = [...items, ...uploaded];
        onChange(typeof maxItems === 'number' ? nextItems.slice(0, maxItems) : nextItems);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCaption = (index: number, caption: string) => {
    const next = [...items];
    next[index] = { ...next[index], caption };
    onChange(next);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [picked] = next.splice(index, 1);
    next.splice(target, 0, picked);
    onChange(next);
  };

  const removeItem = (index: number) => {
    const removed = items[index];
    onChange(items.filter((_, i) => i !== index));
    if (removed && onItemsRemoved) {
      onItemsRemoved([removed]);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</p>
        {hint ? <p className="text-xs text-[var(--color-text-muted)] mt-1">{hint}</p> : null}
      </div>

      <div className="flex items-center gap-3">
        <label
          htmlFor={inputId}
          className={`inline-flex items-center gap-2 border border-[var(--color-border)] px-3 py-2 rounded-lg text-sm text-[var(--color-text-body)] hover:border-[var(--color-accent)] cursor-pointer ${uploading ? 'opacity-60 pointer-events-none' : ''}`}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-10v6m0 0l-3-3m3 3l3-3" />
          </svg>
          {uploading ? 'Uploading...' : 'Upload images'}
        </label>
        <input
          id={inputId}
          type="file"
          accept="image/*"
          multiple={maxItems !== 1}
          className="hidden"
          disabled={uploading || (typeof maxItems === 'number' && items.length >= maxItems)}
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>
      {uploadItems.length > 0 ? (
        <div className="space-y-2 rounded-lg border border-[var(--color-border)] p-3 bg-[var(--color-surface)]">
          {uploadItems.map((entry) => (
            <div key={entry.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--color-text-body)] truncate max-w-[70%]">{entry.name}</span>
                <span className={entry.status === 'failed' ? 'text-red-500' : 'text-[var(--color-text-muted)]'}>
                  {entry.status === 'failed' ? 'Failed' : `${entry.progress}%`}
                </span>
              </div>
              <div className="h-1.5 rounded bg-[var(--color-border)] overflow-hidden">
                <div
                  className={`h-full transition-all ${entry.status === 'failed' ? 'bg-red-500' : 'bg-[var(--color-accent)]'}`}
                  style={{ width: `${entry.progress}%` }}
                />
              </div>
              {entry.error ? <p className="text-xs text-red-500">{entry.error}</p> : null}
            </div>
          ))}
        </div>
      ) : null}

      {uploadMessages.length > 0 ? (
        <div className="space-y-1">
          {uploadMessages.map((message, index) => (
            <p key={`${message}-${index}`} className="text-xs text-red-500">{message}</p>
          ))}
        </div>
      ) : null}

      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={`${item.src}-${index}`} className="border border-[var(--color-border)] rounded-xl p-3 bg-[var(--color-bg)]">
              <div className="flex items-start gap-3">
                <img src={item.src} alt={`media-${index + 1}`} className="h-20 w-28 object-cover rounded-lg border border-[var(--color-border)]" />
                <div className="flex-1 space-y-2">
                  <p className="text-xs text-[var(--color-text-muted)]">Image #{index + 1}</p>
                  <input
                    type="text"
                    value={item.caption ?? ''}
                    onChange={(e) => handleCaption(index, e.target.value)}
                    placeholder="Caption (optional)"
                    className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 bg-[var(--color-surface)] text-[var(--color-text-body)] text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]"
                  />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => moveItem(index, -1)} className="border border-[var(--color-border)] rounded-lg px-2.5 py-1.5 text-xs">
                      Up
                    </button>
                    <button type="button" onClick={() => moveItem(index, 1)} className="border border-[var(--color-border)] rounded-lg px-2.5 py-1.5 text-xs">
                      Down
                    </button>
                    <button type="button" onClick={() => removeItem(index)} className="border border-red-200 text-red-500 rounded-lg px-2.5 py-1.5 text-xs">
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminMediaManager;

