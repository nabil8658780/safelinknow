export function getPdfApiBase(): string {
  const configured = process.env.NEXT_PUBLIC_PDF_API_URL;
  if (configured && configured.trim()) {
    return configured.trim().replace(/\/$/, '');
  }
  // Direct to Render backend so uploads up to 50MB bypass Vercel's 4.5MB serverless limit
  return 'https://safelink-pdf-backend.onrender.com/api';
}

export function formatBytes(bytes: number, decimals = 1): string {
  if (!bytes || bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function getPdfDownloadUrl(downloadId: string, deleteAfter = false): string {
  return `${getPdfApiBase()}/files/download/${encodeURIComponent(downloadId)}${
    deleteAfter ? '?delete_after=true' : ''
  }`;
}

export function dataUriToBlobUrl(dataUri: string): string | null {
  try {
    const [header, b64] = dataUri.split(',', 2);
    if (!header || !b64) return null;
    const mimeMatch = header.match(/data:([^;]+);base64/i);
    const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export interface UploadProgressEvent {
  percent: number;
  loaded: number;
  total: number;
  phase: 'uploading' | 'processing';
}

export function uploadWithProgress<T = any>(
  url: string,
  formData: FormData,
  onProgress?: (event: UploadProgressEvent) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && event.total > 0) {
          const percent = Math.min(100, Math.round((event.loaded / event.total) * 100));
          onProgress({
            percent,
            loaded: event.loaded,
            total: event.total,
            phase: percent >= 100 ? 'processing' : 'uploading',
          });
        }
      };
    }

    xhr.onload = () => {
      let parsed: any;
      try {
        parsed = JSON.parse(xhr.responseText);
      } catch {
        parsed = { error: xhr.responseText || 'Server returned invalid response' };
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(parsed as T);
      } else {
        if (xhr.status === 413) {
          reject(new Error('File is too large (maximum upload limit is 50MB). Please try a smaller file.'));
        } else if (parsed?.detail) {
          const msg = typeof parsed.detail === 'string' ? parsed.detail : parsed.detail[0]?.msg || 'Processing error';
          reject(new Error(msg));
        } else if (parsed?.error) {
          reject(new Error(typeof parsed.error === 'string' ? parsed.error : 'Processing error'));
        } else {
          reject(new Error(`Server error (${xhr.status}). Please try again.`));
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network error during upload. Please check your internet connection.'));
    };

    xhr.ontimeout = () => {
      reject(new Error('Request timed out. Please try again with a faster connection.'));
    };

    xhr.send(formData);
  });
}

export async function parsePdfApiError(
  response: Response,
  defaultMessage: string
): Promise<string> {
  if (response.status === 413) {
    return 'File is too large (maximum upload limit is 50MB). Please try a smaller file.';
  }
  try {
    const data = await response.json();
    if (data?.detail) {
      if (typeof data.detail === 'string') return data.detail;
      if (Array.isArray(data.detail) && data.detail[0]?.msg) return data.detail[0].msg;
    }
    if (typeof data?.error === 'string') return data.error;
  } catch {
    // fallback
  }
  return defaultMessage;
}
