<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';

  interface FileRecord {
    id: number;
    filename: string;
    original_name: string;
    file_size: number;
    visibility: 'private' | 'public' | 'unlisted';
    expires_at: string | null;
    created_at: string;
    user_id: number;
  }

  interface User {
    id: number;
    username: string;
  }

  let files = $state<FileRecord[]>([]);
  let users = $state<User[]>([]);
  let loading = $state(true);

  onMount(async () => {
    const [filesRes, usersRes] = await Promise.all([
      fetch('/api/admin/files'),
      fetch('/api/admin/users')
    ]);
    const filesData = await filesRes.json();
    const usersData = await usersRes.json();
    
    if (filesData.error) {
      goto('/login');
    } else {
      files = filesData;
      users = usersData;
      loading = false;
    }
  });

  function getUsername(userId: number): string {
    const user = users.find(u => u.id === userId);
    return user?.username || 'Unknown';
  }

  function formatSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  async function deleteFile(fileId: number) {
    if (!confirm('本当にこのファイルを削除しますか？')) return;
    const res = await fetch(`/api/admin/files/${fileId}`, { method: 'DELETE' });
    if (res.ok) {
      files = files.filter(f => f.id !== fileId);
    }
  }
</script>

<svelte:head>
  <title>ファイル管理 - FileUploader</title>
</svelte:head>

<div class="container">
  <h1>ファイル管理</h1>
  
  {#if loading}
    <div class="loading">読み込み中...</div>
  {:else}
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>ファイル名</th>
            <th>アップロード者</th>
            <th>サイズ</th>
            <th>公開範囲</th>
            <th>有効期限</th>
            <th>アップロード日</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {#each files as file}
            <tr>
              <td>{file.id}</td>
              <td>{file.original_name}</td>
              <td>{getUsername(file.user_id)}</td>
              <td>{formatSize(file.file_size)}</td>
              <td>
                <span class="visibility {file.visibility}">
                  {file.visibility === 'private' ? '非公開' : file.visibility === 'public' ? '公開' : 'リンク共有'}
                </span>
              </td>
              <td>
                {file.expires_at ? new Date(file.expires_at).toLocaleDateString('ja-JP') : '無期限'}
              </td>
              <td>{new Date(file.created_at).toLocaleDateString('ja-JP')}</td>
              <td class="actions">
                <a href="/files/{file.id}" class="btn-action btn-view" target="_blank">表示</a>
                <button class="btn-action btn-delete" onclick={() => deleteFile(file.id)}>削除</button>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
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
  
  .table-container {
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    overflow: hidden;
  }
  
  table {
    width: 100%;
    border-collapse: collapse;
  }
  
  th, td {
    padding: 16px;
    text-align: left;
    border-bottom: 1px solid #e0e0e0;
  }
  
  th {
    background: #f9f9f9;
    font-weight: 600;
    color: #333333;
    font-size: 14px;
  }
  
  td {
    font-size: 14px;
    color: #333333;
  }
  
  tr:last-child td {
    border-bottom: none;
  }
  
  .visibility {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
  }
  
  .visibility.private {
    background: #f3f4f6;
    color: #374151;
  }
  
  .visibility.public {
    background: #dcfce7;
    color: #16a34a;
  }
  
  .visibility.unlisted {
    background: #dbeafe;
    color: #2563eb;
  }
  
  .actions {
    display: flex;
    gap: 8px;
  }
  
  .btn-action {
    padding: 6px 12px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    background: #ffffff;
    text-decoration: none;
    display: inline-block;
    text-align: center;
  }
  
  .btn-action:hover {
    background: #f5f5f5;
  }
  
  .btn-view {
    color: #2563eb;
    border-color: #2563eb;
  }
  
  .btn-delete {
    color: #dc2626;
    border-color: #dc2626;
  }
</style>
