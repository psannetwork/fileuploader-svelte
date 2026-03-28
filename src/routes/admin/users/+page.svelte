<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';

  interface User {
    id: number;
    username: string;
    role: 'admin' | 'user';
    created_at: string;
    is_active: number;
  }

  let users = $state<User[]>([]);
  let loading = $state(true);

  onMount(async () => {
    const res = await fetch('/api/admin/users');
    const data = await res.json();
    if (data.error) {
      goto('/login');
    } else {
      users = data;
      loading = false;
    }
  });

  async function toggleRole(userId: number, currentRole: string) {
    const newRole = currentRole === 'admin' ? 'user' : 'admin';
    await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: newRole })
    });
    users = users.map(u => u.id === userId ? { ...u, role: newRole } : u);
  }

  async function toggleActive(userId: number, isActive: number) {
    await fetch(`/api/admin/users/${userId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: isActive ? 0 : 1 })
    });
    users = users.map(u => u.id === userId ? { ...u, is_active: isActive ? 0 : 1 } : u);
  }

  async function deleteUser(userId: number) {
    if (!confirm('本当にこのユーザーを削除しますか？')) return;
    const res = await fetch(`/api/admin/users/${userId}`, { method: 'DELETE' });
    if (res.ok) {
      users = users.filter(u => u.id !== userId);
    }
  }
</script>

<svelte:head>
  <title>ユーザー管理 - FileUploader</title>
</svelte:head>

<div class="container">
  <h1>ユーザー管理</h1>
  
  {#if loading}
    <div class="loading">読み込み中...</div>
  {:else}
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>ユーザー名</th>
            <th>ロール</th>
            <th>状態</th>
            <th>作成日</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {#each users as user}
            <tr>
              <td>{user.id}</td>
              <td>{user.username}</td>
              <td>
                <button 
                  class="btn-role {user.role}"
                  onclick={() => toggleRole(user.id, user.role)}>
                  {user.role === 'admin' ? '管理者' : 'ユーザー'}
                </button>
              </td>
              <td>
                <span class="status {user.is_active ? 'active' : 'inactive'}">
                  {user.is_active ? '有効' : '無効'}
                </span>
              </td>
              <td>{new Date(user.created_at).toLocaleDateString('ja-JP')}</td>
              <td class="actions">
                <button 
                  class="btn-action btn-toggle"
                  onclick={() => toggleActive(user.id, user.is_active)}>
                  {user.is_active ? '無効化' : '有効化'}
                </button>
                <button 
                  class="btn-action btn-delete"
                  onclick={() => deleteUser(user.id)}>
                  削除
                </button>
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
  
  .btn-role {
    padding: 6px 12px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    cursor: pointer;
    font-size: 12px;
    background: #ffffff;
  }
  
  .btn-role.admin {
    background: #dbeafe;
    border-color: #2563eb;
    color: #2563eb;
  }
  
  .btn-role.user {
    background: #f3f4f6;
    border-color: #6b7280;
    color: #374151;
  }
  
  .status {
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
  }
  
  .status.active {
    background: #dcfce7;
    color: #16a34a;
  }
  
  .status.inactive {
    background: #fee2e2;
    color: #dc2626;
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
  }
  
  .btn-action:hover {
    background: #f5f5f5;
  }
  
  .btn-toggle {
    color: #2563eb;
    border-color: #2563eb;
  }
  
  .btn-delete {
    color: #dc2626;
    border-color: #dc2626;
  }
</style>
