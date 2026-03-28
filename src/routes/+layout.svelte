<script lang="ts">
  import { page } from '$app/stores';

  let { children } = $props();
</script>

<div class="layout">
  <nav class="navbar">
    <div class="nav-content">
      <a href="/" class="logo">FileUploader</a>

      <div class="nav-links">
        {#if $page.data.user}
          <a href="/dashboard" class="nav-link">ダッシュボード</a>
          {#if $page.data.user.role === 'admin'}
            <a href="/admin/settings" class="nav-link">管理</a>
          {/if}
          <a href="/" class="nav-link">公開ファイル</a>
          <span class="nav-user">{$page.data.user.username}</span>
          <form action="/logout" method="POST" class="logout-form">
            <button type="submit" class="btn-logout">ログアウト</button>
          </form>
        {:else}
          <a href="/" class="nav-link">公開ファイル</a>
          <a href="/login" class="nav-link">ログイン</a>
          <a href="/register" class="nav-link btn-register">登録</a>
        {/if}
      </div>
    </div>
  </nav>

  <main class="main">
    {@render children()}
  </main>
</div>

<style>
  .layout {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  
  .navbar {
    background: #ffffff;
    border-bottom: 1px solid #e0e0e0;
    padding: 16px 0;
  }
  
  .nav-content {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .logo {
    font-size: 20px;
    font-weight: bold;
    color: #2563eb;
    text-decoration: none;
  }

  .nav-links {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  .nav-link {
    color: #333333;
    text-decoration: none;
    font-size: 14px;
  }

  .nav-link:hover {
    color: #2563eb;
  }
  
  .nav-user {
    color: #666666;
    font-size: 14px;
  }
  
  .btn-register {
    background: #2563eb;
    color: #ffffff;
    padding: 8px 16px;
    border-radius: 4px;
  }
  
  .btn-register:hover {
    background: #1d4ed8;
    color: #ffffff;
  }
  
  .btn-logout {
    background: none;
    border: 1px solid #cccccc;
    padding: 8px 16px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    color: #333333;
  }
  
  .btn-logout:hover {
    background: #f5f5f5;
  }
  
  .logout-form {
    display: inline;
  }
  
  .main {
    flex: 1;
    background: #f5f5f5;
  }
</style>
