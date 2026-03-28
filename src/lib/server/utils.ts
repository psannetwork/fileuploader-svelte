import { randomBytes } from 'crypto';

/**
 * 許可された MIME タイプのマップ
 */
const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/gif': ['gif'],
  'image/bmp': ['bmp'],
  'image/webp': ['webp'],
  'image/svg+xml': ['svg'],
  'application/pdf': ['pdf'],
  'application/msword': ['doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['docx'],
  'application/vnd.ms-excel': ['xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['xlsx'],
  'text/plain': ['txt'],
  'text/csv': ['csv'],
  'application/zip': ['zip'],
  'application/x-zip-compressed': ['zip'],
  'application/x-rar-compressed': ['rar'],
  'application/x-7z-compressed': ['7z'],
  'application/x-tar': ['tar'],
  'application/gzip': ['gz'],
  'audio/mpeg': ['mp3'],
  'audio/wav': ['wav'],
  'video/mp4': ['mp4'],
  'video/x-msvideo': ['avi'],
  'video/quicktime': ['mov'],
  'application/json': ['json'],
  'text/markdown': ['md'],
  'application/rtf': ['rtf']
};

/**
 * 危険な拡張子リスト
 */
const DANGEROUS_EXTENSIONS = [
  'php', 'php5', 'php4', 'php3', 'phtml', 'exe', 'bat', 'sh', 'cmd', 'ps1', 
  'vbs', 'js', 'jar', 'asp', 'aspx', 'jsp', 'cgi', 'pl', 'py', 'rb', 'hta'
];

/**
 * ファイル名をサニタイズして安全な名前に変換する
 * 元の拡張子を保持しつつ、ファイル名部分はランダムなハッシュ値にする
 */
export function generateSafeFilename(originalFilename: string): string {
  // 拡張子を取得（最後のドット以降）
  const parts = originalFilename.toLowerCase().split('.');
  const extension = parts.length > 1 ? parts.pop()! : '';
  
  // 二重拡張子のチェック（例：malicious.php.jpg）
  if (parts.length > 1) {
    const secondExtension = parts[parts.length - 1];
    if (DANGEROUS_EXTENSIONS.includes(secondExtension)) {
      return `${randomBytes(16).toString('hex')}.bin`;
    }
  }
  
  // 危険な拡張子のチェック
  if (DANGEROUS_EXTENSIONS.includes(extension)) {
    return `${randomBytes(16).toString('hex')}.bin`;
  }
  
  // 安全な拡張子のみ許可
  const safeExtensions = Object.values(ALLOWED_MIME_TYPES).flat();
  
  if (extension && !safeExtensions.includes(extension)) {
    return `${randomBytes(16).toString('hex')}.bin`;
  }
  
  return extension 
    ? `${randomBytes(16).toString('hex')}.${extension}`
    : randomBytes(16).toString('hex');
}

/**
 * ファイル名をサニタイズする（パス分離攻撃の防止）
 */
export function sanitizeFilename(filename: string): string {
  // パス区切り文字を削除
  return filename.replace(/[\/\\]/g, '_');
}

/**
 * ファイルサイズをフォーマットする
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * MIME タイプを検証する
 */
export function validateMimeType(mimeType: string, extension: string): boolean {
  if (!mimeType && !extension) return false;
  
  // MIME タイプが提供されている場合
  if (mimeType) {
    const allowedExtensions = ALLOWED_MIME_TYPES[mimeType];
    if (allowedExtensions && allowedExtensions.includes(extension)) {
      return true;
    }
  }
  
  // 拡張子のみで判断（フォールバック）
  const allAllowedExtensions = Object.values(ALLOWED_MIME_TYPES).flat();
  return allAllowedExtensions.includes(extension);
}

/**
 * 許可された MIME タイプのリストを取得
 */
export function getAllowedMimeTypes(): string[] {
  return Object.keys(ALLOWED_MIME_TYPES);
}
