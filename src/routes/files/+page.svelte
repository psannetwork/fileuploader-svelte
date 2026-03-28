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
    user_id: number;
  }

  let files = $state<FileRecord[]>([]);
  let loading = $state(true);

  onMount(async () => {
    const res = await fetch('/api/files/public');
    files = await res.json();
    loading = false;
  });

  function formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }
</script>

<svelte:head>
  <title>公開ファイル - FileUploader</title>
</svelte:head>

<div class="container">
  <h1>公開ファイル</h1>

  {#if loading}
    <div class="loading">読み込み中...</div>
  {:else if files.length === 0}
    <div class="no-files">
      <p>公開されているファイルはありません</p>
    </div>
  {:else}
    <div class="files-grid">
      {#each files as file}
        <div class="file-card">
          <div class="file-header">
            <span class="file-name">{file.original_name}</span>
            <span class="visibility-badge {file.visibility}">
              {file.visibility === 'public' ? '公開' : 'リンク共有'}
            </span>
          </div>

          <div class="file-info">
            <span>サイズ：{formatSize(file.file_size)}</span>
            <span>ダウンロード：{file.download_count}回</span>
          </div>

          <div class="file-meta">
            <span>有効期限：{file.expires_at ? new Date(file.expires_at).toLocaleDateString('ja-JP') : '無期限'}</span>
          </div>

          <a href="/api/files/{file.id}/download" class="btn-download" download>ダウンロード</a>
        </div>
      {/each}
    </div>
  {/if}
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

  .loading {
    text-align: center;
    color: #666666;
    padding: 40px;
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

  .visibility-badge.public {
    background: #dcfce7;
    color: #16a34a;
  }

  .visibility-badge.unlisted {
    background: #dbeafe;
    color: #2563eb;
  }

  .file-info {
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

  .btn-download {
    display: block;
    width: 100%;
    padding: 12px;
    background: #2563eb;
    color: #ffffff;
    text-decoration: none;
    border-radius: 4px;
    font-size: 14px;
    text-align: center;
    box-sizing: border-box;
  }

  .btn-download:hover {
    background: #1d4ed8;
  }
</style>
