import { useRef, useState } from 'react';
import { Loader2, Upload, X } from 'lucide-react';
import { authFetch } from '../../lib/firebase';
import { validateUploadFileMeta } from '../../utils/cmsLogic';
import { SmartImage } from '../site/SmartImage';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  helperText?: string;
  required?: boolean;
  previewClass?: string;
}

/**
 * Compresses large uploaded images in the browser (preserving sharpness) so uploads
 * and public page loads stay fast while keeping original format when already compact.
 */
async function compressImageFile(
  file: File
): Promise<{ dataUrl: string; mimeType: string; sizeBytes: number; filename: string }> {
  const originalDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });

  // Skip re-encoding tiny files (< 140 KB)
  if (file.size < 140 * 1024) {
    return {
      dataUrl: originalDataUrl,
      mimeType: file.type,
      sizeBytes: file.size,
      filename: file.name,
    };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      let width = img.naturalWidth;
      let height = img.naturalHeight;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({
          dataUrl: originalDataUrl,
          mimeType: file.type,
          sizeBytes: file.size,
          filename: file.name,
        });
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      const outputMime = file.type === 'image/png' ? 'image/webp' : 'image/webp';
      const compressedDataUrl = canvas.toDataURL(outputMime, 0.82);
      const base64Len = compressedDataUrl.split(',')[1]?.length ?? 0;
      const approxBytes = Math.floor((base64Len * 3) / 4);

      if (approxBytes > 0 && approxBytes < file.size) {
        const nextName = file.name.replace(/\.[^.]+$/, '') + '.webp';
        resolve({
          dataUrl: compressedDataUrl,
          mimeType: outputMime,
          sizeBytes: approxBytes,
          filename: nextName,
        });
      } else {
        resolve({
          dataUrl: originalDataUrl,
          mimeType: file.type,
          sizeBytes: file.size,
          filename: file.name,
        });
      }
    };
    img.onerror = () => {
      resolve({
        dataUrl: originalDataUrl,
        mimeType: file.type,
        sizeBytes: file.size,
        filename: file.name,
      });
    };
    img.src = originalDataUrl;
  });
}

export function ImageUploadField({
  label,
  value,
  onChange,
  helperText,
  required = false,
  previewClass = 'w-28 h-20',
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setInfo('');

    const validation = validateUploadFileMeta(file.type, file.size);
    if (!validation.valid) {
      setError(validation.error || 'File gambar tidak valid.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    try {
      const processed = await compressImageFile(file);
      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({
          filename: processed.filename,
          mimeType: processed.mimeType,
          dataBase64: processed.dataUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Gagal mengunggah gambar.');
      }
      onChange(json.url);
      if (processed.sizeBytes < file.size) {
        setInfo(
          `Dikompres otomatis: ${Math.round(file.size / 1024)} KB -> ${Math.round(
            processed.sizeBytes / 1024
          )} KB`
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-[#252525]">
        {label} {required && <span className="text-red-600">*</span>}
      </label>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {value ? (
          <div className={`relative rounded-lg overflow-hidden border border-slate-200 bg-slate-50 shrink-0 ${previewClass}`}>
            <SmartImage src={value} alt={label} className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => {
                onChange('');
                setInfo('');
              }}
              aria-label={`Hapus ${label}`}
              className="absolute top-1 right-1 w-6 h-6 rounded-md bg-black/65 hover:bg-black/85 text-white inline-flex items-center justify-center"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className={`rounded-lg border border-dashed border-slate-300 bg-[#F3F4F6] flex items-center justify-center text-xs text-slate-500 shrink-0 ${previewClass}`}>
            Belum ada foto
          </div>
        )}

        <div className="flex-1 space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#252525] disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Upload className="w-3.5 h-3.5 text-[#D71920]" aria-hidden="true" />
              )}
              {uploading ? 'Mengompres & Mengunggah...' : 'Upload Gambar'}
            </button>
            <span className="text-xs text-[#777777]">JPG, PNG, WebP (dikompres otomatis)</span>
          </div>
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/api/media/... atau https://..."
            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-[#252525] focus:outline-none focus:border-[#252525]"
          />
          {helperText && <p className="text-xs text-[#777777]">{helperText}</p>}
          {info && <p className="text-xs text-emerald-700 font-medium">{info}</p>}
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      </div>
    </div>
  );
}
