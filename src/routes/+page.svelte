<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import type { FileRecord } from '$lib/types';

  let publicFiles: FileRecord[] = $state([]);
  let loading = $state(true);

  onMount(async () => {
    const res = await fetch('/api/files/public');
    if (res.ok) {
      const data = await res.json();
      publicFiles = data.files;
    }
    loading = false;
  });

  function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('ja-JP');
  }
</script>

<svelte:head>
  <title>公開ファイル一覧 - FileUploader</title>
</svelte:head>

<div class="container">
  <h1>公開ファイル一覧</h1>

  {#if loading}
    <div class="loading">読み込み中...</div>
  {:else if publicFiles.length === 0}
    <div class="empty">公開ファイルはありません</div>
  {:else}
    <div class="file-list">
      {#each publicFiles as file}
        <div class="file-card">
          <div class="file-info">
            <span class="file-name">{file.original_name}</span>
            <span class="file-meta">
              {formatFileSize(file.file_size)} / {formatDate(file.created_at)}
            </span>
          </div>
          <a href="/files/{file.id}" class="btn btn-primary">詳細を見る</a>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .container {
    max-width: 800px;
    margin: 0 auto;
    padding: 40px 20px;
  }

  h1 {
    font-size: 28px;
    color: #333333;
    margin-bottom: 32px;
  }

  .loading, .empty {
    text-align: center;
    color: #666666;
    padding: 40px;
  }

  .file-list {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .file-card {
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .file-info {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .file-name {
    font-size: 16px;
    font-weight: 600;
    color: #333333;
  }

  .file-meta {
    font-size: 14px;
    color: #666666;
  }

  .btn {
    padding: 10px 20px;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    text-decoration: none;
    transition: background-color 0.2s;
  }

  .btn-primary {
    background-color: #2563eb;
    color: #ffffff;
  }

  .btn-primary:hover {
    background-color: #1d4ed8;
  }
</style>
