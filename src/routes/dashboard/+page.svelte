<script lang="ts">
  import { onMount } from 'svelte';

  interface FileRecord {
    id: number;
    filename: string;
    original_name: string;
    file_size: number;
    visibility: 'private' | 'public' | 'unlisted';
    expires_at: string | null;
    created_at: string;
    download_count: number;
  }

  let files = $state<FileRecord[]>([]);
  let uploading = $state(false);
  let uploadProgress = $state(0);
  let selectedFile = $state<File | null>(null);
  let visibility = $state('private');
  let expiryDays = $state('');
  let message = $state('');
  let messageType = $state<'success' | 'error'>('success');

  onMount(async () => {
    loadFiles();
  });

  async function loadFiles() {
    try {
      const res = await fetch('/api/files');
      if (!res.ok) {
        if (res.status === 401) {
          window.location.href = '/login';
          return;
        }
        throw new Error('ファイルの取得に失敗しました');
      }
      const data = await res.json();
      files = data;
    } catch (error) {
      message = 'ファイルの読み込み中にエラーが発生しました';
      messageType = 'error';
      setTimeout(() => message = '', 5000);
    }
  }

  function handleFileSelect(event: Event) {
    const target = event.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      selectedFile = target.files[0];
    }
  }

  async function handleUpload() {
    if (!selectedFile) return;

    uploading = true;
    uploadProgress = 0;

    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('visibility', visibility);
    if (expiryDays) {
      formData.append('expiry_days', expiryDays);
    }

    const xhr = new XMLHttpRequest();
    
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        uploadProgress = (e.loaded / e.total) * 100;
      }
    });

    xhr.addEventListener('load', () => {
      uploading = false;
      uploadProgress = 0;
      if (xhr.status === 200) {
        message = 'ファイルをアップロードしました';
        messageType = 'success';
        selectedFile = null;
        visibility = 'private';
        expiryDays = '';
        loadFiles();
        const fileInput = document.getElementById('fileInput') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
      } else {
        const error = JSON.parse(xhr.responseText);
        message = error.error || 'アップロードに失敗しました';
        messageType = 'error';
      }
      setTimeout(() => message = '', 5000);
    });

    xhr.addEventListener('error', () => {
      uploading = false;
      message = 'アップロードに失敗しました';
      messageType = 'error';
      setTimeout(() => message = '', 5000);
    });

    xhr.open('POST', '/api/files/upload');
    xhr.send(formData);
  }

  function formatSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  async function deleteFile(fileId: number) {
    if (!confirm('本当にこのファイルを削除しますか？')) return;
    try {
      const res = await fetch(`/api/files/${fileId}`, { method: 'DELETE' });
      if (res.ok) {
        message = 'ファイルを削除しました';
        messageType = 'success';
        setTimeout(() => message = '', 3000);
        loadFiles();
      } else {
        const error = await res.json();
        message = error.error || '削除に失敗しました';
        messageType = 'error';
        setTimeout(() => message = '', 5000);
      }
    } catch {
      message = '削除中にエラーが発生しました';
      messageType = 'error';
      setTimeout(() => message = '', 5000);
    }
  }

  async function updateVisibility(fileId: number, newVisibility: string) {
    try {
      const res = await fetch(`/api/files/${fileId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visibility: newVisibility })
      });
      if (res.ok) {
        const file = files.find(f => f.id === fileId);
        if (file) file.visibility = newVisibility as 'private' | 'public' | 'unlisted';
        message = '公開範囲を更新しました';
        messageType = 'success';
        setTimeout(() => message = '', 3000);
      } else {
        message = '公開範囲の変更に失敗しました';
        messageType = 'error';
        setTimeout(() => message = '', 5000);
      }
    } catch {
      message = '公開範囲の変更中にエラーが発生しました';
      messageType = 'error';
      setTimeout(() => message = '', 5000);
    }
  }
</script>

<svelte:head>
  <title>ダッシュボード - FileUploader</title>
</svelte:head>

<div class="container">
  <h1>ダッシュボード</h1>

  {#if message}
    <div class="message {messageType}">{message}</div>
  {/if}

  <div class="upload-section">
    <div class="upload-card">
      <h2>ファイルをアップロード</h2>
      
      <div class="form-group">
        <label for="fileInput">ファイルを選択</label>
        <input 
          type="file" 
          id="fileInput" 
          onchange={handleFileSelect}
          disabled={uploading}
        />
      </div>

      <div class="form-group">
        <label for="visibility">公開範囲</label>
        <select id="visibility" bind:value={visibility} disabled={uploading}>
          <option value="private">非公開（自分のみ）</option>
          <option value="public">公開（全員）</option>
          <option value="unlisted">リンク共有（URL を知っている人のみ）</option>
        </select>
      </div>

      <div class="form-group">
        <label for="expiryDays">有効期限（日）</label>
        <input 
          type="number" 
          id="expiryDays" 
          bind:value={expiryDays}
          placeholder="空欄または 0 で無期限"
          min="0"
          disabled={uploading}
        />
      </div>

      {#if selectedFile}
        <div class="file-info">
          <p><strong>選択中のファイル:</strong> {selectedFile.name}</p>
          <p><strong>サイズ:</strong> {formatSize(selectedFile.size)}</p>
        </div>
      {/if}

      <button 
        class="btn-upload" 
        onclick={handleUpload}
        disabled={!selectedFile || uploading}>
        {uploading ? 'アップロード中...' : 'アップロード'}
      </button>

      {#if uploading}
        <div class="progress-bar">
          <div class="progress-fill" style="width: {uploadProgress}%"></div>
        </div>
        <p class="progress-text">{uploadProgress.toFixed(0)}%</p>
      {/if}
    </div>
  </div>

  <div class="files-section">
    <h2>マイファイル</h2>
    
    {#if files.length === 0}
      <p class="no-files">アップロードされたファイルはありません</p>
    {:else}
      <div class="files-grid">
        {#each files as file}
          <div class="file-card">
            <div class="file-header">
              <span class="file-name">{file.original_name}</span>
              <span class="visibility-badge {file.visibility}">
                {file.visibility === 'private' ? '非公開' : file.visibility === 'public' ? '公開' : 'リンク共有'}
              </span>
            </div>
            
            <div class="file-info">
              <span>サイズ：{formatSize(file.file_size)}</span>
              <span>ダウンロード：{file.download_count}回</span>
            </div>
            
            <div class="file-meta">
              <span>有効期限：{file.expires_at ? new Date(file.expires_at).toLocaleDateString('ja-JP') : '無期限'}</span>
            </div>
            
            <div class="file-actions">
              <select
                value={file.visibility}
                onchange={(e) => {
                  const target = e.target as HTMLSelectElement;
                  updateVisibility(file.id, target.value);
                }}>
                <option value="private">非公開</option>
                <option value="public">公開</option>
                <option value="unlisted">リンク共有</option>
              </select>
              <a href="/files/{file.id}" class="btn-link">開く</a>
              <button class="btn-delete" onclick={() => deleteFile(file.id)}>削除</button>
            </div>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

<style>
  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 40px 20px;
  }
  
  h1 {
    font-size: 28px;
    color: #333333;
    margin-bottom: 32px;
  }
  
  h2 {
    font-size: 20px;
    color: #333333;
    margin-bottom: 20px;
  }
  
  .message {
    padding: 12px 16px;
    border-radius: 4px;
    margin-bottom: 20px;
  }
  
  .message.success {
    background: #dcfce7;
    border: 1px solid #86efac;
    color: #16a34a;
  }
  
  .message.error {
    background: #fee2e2;
    border: 1px solid #fecaca;
    color: #dc2626;
  }
  
  .upload-section {
    margin-bottom: 40px;
  }
  
  .upload-card {
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 24px;
  }
  
  .form-group {
    margin-bottom: 20px;
  }
  
  .form-group label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: #333333;
    margin-bottom: 8px;
  }

  input[type="number"],
  input[type="file"],
  select {
    width: 100%;
    padding: 12px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    font-size: 14px;
    box-sizing: border-box;
  }
  
  input:focus,
  select:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }
  
  .file-info {
    background: #f9f9f9;
    padding: 16px;
    border-radius: 4px;
    margin-bottom: 20px;
  }
  
  .file-info p {
    margin: 4px 0;
    color: #666666;
  }
  
  .btn-upload {
    width: 100%;
    padding: 12px;
    background: #2563eb;
    color: #ffffff;
    border: none;
    border-radius: 4px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
  }
  
  .btn-upload:hover:not(:disabled) {
    background: #1d4ed8;
  }
  
  .btn-upload:disabled {
    background: #cccccc;
    cursor: not-allowed;
  }
  
  .progress-bar {
    height: 8px;
    background: #e0e0e0;
    border-radius: 4px;
    margin-top: 16px;
    overflow: hidden;
  }
  
  .progress-fill {
    height: 100%;
    background: #2563eb;
    transition: width 0.3s;
  }
  
  .progress-text {
    text-align: center;
    margin-top: 8px;
    color: #666666;
    font-size: 14px;
  }
  
  .files-section {
    margin-top: 40px;
  }
  
  .no-files {
    text-align: center;
    color: #666666;
    padding: 40px;
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
  }
  
  .files-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 20px;
  }
  
  .file-card {
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 20px;
  }
  
  .file-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 12px;
  }
  
  .file-name {
    font-weight: 600;
    color: #333333;
    word-break: break-word;
  }
  
  .visibility-badge {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    white-space: nowrap;
  }
  
  .visibility-badge.private {
    background: #f3f4f6;
    color: #374151;
  }
  
  .visibility-badge.public {
    background: #dcfce7;
    color: #16a34a;
  }
  
  .visibility-badge.unlisted {
    background: #dbeafe;
    color: #2563eb;
  }
  
  .file-info {
    background: none;
    padding: 0;
    margin-bottom: 12px;
  }
  
  .file-info span {
    display: block;
    color: #666666;
    font-size: 13px;
    margin: 4px 0;
  }
  
  .file-meta {
    color: #666666;
    font-size: 13px;
    margin-bottom: 16px;
  }
  
  .file-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  
  .file-actions select {
    flex: 1;
    min-width: 100px;
    padding: 8px;
    font-size: 13px;
  }
  
  .btn-link {
    padding: 8px 12px;
    background: #2563eb;
    color: #ffffff;
    text-decoration: none;
    border-radius: 4px;
    font-size: 13px;
  }
  
  .btn-link:hover {
    background: #1d4ed8;
  }
  
  .btn-delete {
    padding: 8px 12px;
    background: #ffffff;
    color: #dc2626;
    border: 1px solid #dc2626;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
  }
  
  .btn-delete:hover {
    background: #fef2f2;
  }

  @media (max-width: 768px) {
    .container {
      padding: 24px 16px;
    }

    h1 {
      font-size: 24px;
    }

    .files-grid {
      grid-template-columns: 1fr;
    }

    .file-actions {
      flex-direction: column;
    }

    .file-actions select,
    .file-actions .btn-link,
    .file-actions .btn-delete {
      width: 100%;
      text-align: center;
    }
  }

  @media (max-width: 480px) {
    .upload-card {
      padding: 20px 16px;
    }

    .file-card {
      padding: 16px;
    }

    .btn-upload {
      font-size: 14px;
      padding: 10px;
    }
  }
</style>
