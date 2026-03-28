<script lang="ts">
  import { enhance } from '$app/forms';
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';

  let isAdminAvailable = false;

  onMount(async () => {
    const res = await fetch('/api/admin/check');
    const data = await res.json();
    isAdminAvailable = data.exists;

    if (!isAdminAvailable) {
      goto('/');
    }
  });
</script>

<svelte:head>
  <title>管理者アカウント作成 - FileUploader</title>
</svelte:head>

<div class="container">
  <div class="card">
    <h1>管理者アカウント作成</h1>
    <p class="description">最初に管理者アカウントを作成してください</p>

    <form method="POST" use:enhance>
      <div class="form-group">
        <label for="username">ユーザー名</label>
        <input type="text" id="username" name="username" required minlength="3" maxlength="50" />
      </div>

      <div class="form-group">
        <label for="password">パスワード</label>
        <input type="password" id="password" name="password" required minlength="6" />
      </div>

      <div class="form-group">
        <label for="confirm_password">パスワード（確認）</label>
        <input type="password" id="confirm_password" name="confirm_password" required />
      </div>

      <button type="submit" class="btn btn-primary">作成する</button>
    </form>
  </div>
</div>

<style>
  .container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f5f5f5;
    padding: 20px;
  }

  .card {
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 40px;
    width: 100%;
    max-width: 400px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  h1 {
    font-size: 24px;
    color: #333333;
    margin-bottom: 8px;
    text-align: center;
  }

  .description {
    color: #666666;
    text-align: center;
    margin-bottom: 32px;
  }

  .form-group {
    margin-bottom: 20px;
  }

  label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: #333333;
    margin-bottom: 8px;
  }

  input {
    width: 100%;
    padding: 12px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    font-size: 16px;
    box-sizing: border-box;
  }

  input:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  .btn {
    width: 100%;
    padding: 12px;
    border: none;
    border-radius: 4px;
    font-size: 16px;
    font-weight: 600;
    cursor: pointer;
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
