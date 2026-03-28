<script lang="ts">
  import { enhance } from '$app/forms';
  import { onMount } from 'svelte';

  let challenge = $state('');
  let error = $state('');

  onMount(async () => {
    const res = await fetch('/api/challenge/get');
    const data = await res.json();
    if (data.error) {
      error = data.error;
    } else {
      challenge = data.challenge;
    }
  });
</script>

<svelte:head>
  <title>セキュリティ確認 - FileUploader</title>
</svelte:head>

<div class="container">
  <div class="card">
    <h1>セキュリティ確認</h1>
    <p class="description">ロボットではないことを確認するために、以下の計算に答えてください</p>
    
    {#if error}
      <div class="error">{error}</div>
    {:else}
      <form method="POST" use:enhance>
        <div class="challenge-display">{challenge}</div>
        
        <div class="form-group">
          <label for="answer">答え</label>
          <input type="text" id="answer" name="answer" required inputmode="numeric" />
        </div>
        
        <button type="submit" class="btn btn-primary">確認する</button>
      </form>
    {/if}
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
  
  .challenge-display {
    background: #f5f5f5;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    padding: 20px;
    text-align: center;
    font-size: 28px;
    font-weight: bold;
    color: #333333;
    margin-bottom: 24px;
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
    text-align: center;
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
  
  .error {
    background: #fee2e2;
    border: 1px solid #fecaca;
    color: #dc2626;
    padding: 12px;
    border-radius: 4px;
    text-align: center;
  }
</style>
