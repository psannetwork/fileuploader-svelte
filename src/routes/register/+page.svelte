<script lang="ts">
  import { enhance } from '$app/forms';
</script>

<svelte:head>
  <title>アカウント登録 - FileUploader</title>
</svelte:head>

<div class="container">
  <div class="card">
    <h1>アカウント登録</h1>
    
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
      
      <button type="submit" class="btn btn-primary">登録する</button>
    </form>
    
    <p class="login-link">
      すでにアカウントをお持ちの方は <a href="/login">こちらからログイン</a>
    </p>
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
    margin-bottom: 32px;
    text-align: center;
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
  
  .login-link {
    text-align: center;
    margin-top: 24px;
    font-size: 14px;
    color: #666666;
  }
  
  .login-link a {
    color: #2563eb;
  }
</style>
