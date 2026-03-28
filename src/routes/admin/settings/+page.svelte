<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';

  interface SiteSetting {
    key: string;
    value: string;
    description: string;
  }

  let settings = $state<SiteSetting[]>([]);
  let loading = $state(true);
  let message = $state('');
  let cfSiteKey = $state('');
  let cfSecretKey = $state('');

  const settingLabels: Record<string, string> = {
    allow_registration: '新規アカウント作成の許可',
    cf_challenge_enabled: 'CF チャレンジの有効化',
    max_file_size: '最大ファイルサイズ',
    allowed_extensions: '許可される拡張子 (カンマ区切り)',
    default_file_expiry: 'デフォルトファイル有効期限 (日)',
    max_file_expiry: 'ファイル有効期限の上限 (日)',
    site_name: 'サイト名',
    site_description: 'サイト説明'
  };

  onMount(async () => {
    const res = await fetch('/api/admin/settings');
    const data = await res.json();
    if (data.error) {
      goto('/login');
    } else {
      settings = data;
      const siteKeySetting = data.find((s: SiteSetting) => s.key === 'cf_challenge_site_key');
      const secretKeySetting = data.find((s: SiteSetting) => s.key === 'cf_challenge_secret_key');
      cfSiteKey = siteKeySetting?.value || '';
      cfSecretKey = secretKeySetting?.value || '';
      loading = false;
    }
  });

  async function saveSetting(key: string, value: string) {
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value })
    });

    if (res.ok) {
      message = '設定を保存しました';
      setTimeout(() => message = '', 3000);
      const setting = settings.find(s => s.key === key);
      if (setting) setting.value = value;
    }
  }

  async function saveCfTokens() {
    const res1 = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'cf_challenge_site_key', value: cfSiteKey })
    });
    const res2 = await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'cf_challenge_secret_key', value: cfSecretKey })
    });

    if (res1.ok && res2.ok) {
      message = 'CF トークンを保存しました';
      setTimeout(() => message = '', 3000);
    }
  }

  function handleInput(event: Event, key: string) {
    const target = event.target as HTMLInputElement;
    saveSetting(key, target.value);
  }

  function formatFileSize(value: string): string {
    const bytes = parseInt(value);
    if (isNaN(bytes)) return value;
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function parseFileSize(value: string): number {
    const match = value.match(/^([\d.]+)\s*(B|KB|MB|GB)?/i);
    if (!match) return parseInt(value) || 0;
    const num = parseFloat(match[1]);
    const unit = (match[2] || 'B').toUpperCase();
    switch (unit) {
      case 'KB': return Math.round(num * 1024);
      case 'MB': return Math.round(num * 1024 * 1024);
      case 'GB': return Math.round(num * 1024 * 1024 * 1024);
      default: return Math.round(num);
    }
  }
</script>

<svelte:head>
  <title>サイト設定 - FileUploader</title>
</svelte:head>

<div class="container">
  <h1>サイト設定</h1>
  
  {#if message}
    <div class="message">{message}</div>
  {/if}
  
  {#if loading}
    <div class="loading">読み込み中...</div>
  {:else}
    <div class="settings-grid">
      {#each settings as setting}
        {#if setting.key !== 'cf_challenge_site_key' && setting.key !== 'cf_challenge_secret_key'}
          <div class="setting-card">
            <label for={setting.key}>{settingLabels[setting.key] || setting.key}</label>
            <p class="setting-description">{setting.description}</p>

            {#if setting.key === 'cf_challenge_enabled' || setting.key === 'allow_registration'}
              <select
                id={setting.key}
                value={setting.value}
                onchange={(e) => handleInput(e, setting.key)}>
                <option value="true">有効</option>
                <option value="false">無効</option>
              </select>
            {:else if setting.key === 'max_file_size'}
              <input
                type="text"
                id={setting.key}
                value={formatFileSize(setting.value)}
                onblur={(e) => {
                  const target = e.target as HTMLInputElement;
                  const bytes = parseFileSize(target.value);
                  saveSetting(setting.key, String(bytes));
                }}
              />
            {:else}
              <input
                type="text"
                id={setting.key}
                value={setting.value}
                onblur={(e) => handleInput(e, setting.key)}
              />
            {/if}
          </div>
        {/if}
      {/each}

      <!-- Cloudflare チャレンジ設定 -->
      <div class="setting-card cf-card">
        <h2>Cloudflare チャレンジ設定</h2>
        <p class="setting-description">Cloudflare Turnstile を使用したボット対策の設定</p>

        <div class="cf-inputs">
          <div class="cf-input-group">
            <label for="cf_site_key">サイトキー</label>
            <input
              type="text"
              id="cf_site_key"
              value={cfSiteKey}
              onblur={(e) => {
                const target = e.target as HTMLInputElement;
                cfSiteKey = target.value;
              }}
              placeholder="0x4AAAAAAAAAAAAAAAAAAAAAAA"
            />
          </div>

          <div class="cf-input-group">
            <label for="cf_token">トークン</label>
            <input
              type="password"
              id="cf_token"
              value={cfSecretKey}
              onblur={(e) => {
                const target = e.target as HTMLInputElement;
                cfSecretKey = target.value;
              }}
              placeholder="1x0000000000000000000000000000000AA"
            />
          </div>
        </div>

        <button class="btn-save-cf" onclick={saveCfTokens}>CF トークンを保存</button>
      </div>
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
  
  .message {
    background: #dcfce7;
    border: 1px solid #86efac;
    color: #16a34a;
    padding: 12px 16px;
    border-radius: 4px;
    margin-bottom: 20px;
  }
  
  .loading {
    text-align: center;
    color: #666666;
    padding: 40px;
  }
  
  .settings-grid {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }
  
  .setting-card {
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 24px;
  }
  
  .setting-card label {
    display: block;
    font-size: 16px;
    font-weight: 600;
    color: #333333;
    margin-bottom: 8px;
  }
  
  .setting-description {
    color: #666666;
    font-size: 14px;
    margin-bottom: 16px;
  }
  
  input, select {
    width: 100%;
    padding: 12px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    font-size: 14px;
    box-sizing: border-box;
  }
  
  input:focus, select:focus {
    outline: none;
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  .cf-card {
    border: 2px solid #2563eb;
    background: #f8fafc;
  }

  .cf-card label {
    color: #2563eb;
    font-size: 18px;
  }

  .cf-inputs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-top: 16px;
  }

  .cf-input-group label {
    font-size: 14px;
    color: #666666;
    margin-bottom: 6px;
  }

  .cf-input-group input {
    font-family: monospace;
    font-size: 13px;
  }

  .btn-save-cf {
    margin-top: 20px;
    width: 100%;
    padding: 12px;
    background: #2563eb;
    color: #ffffff;
    border: none;
    border-radius: 4px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }

  .btn-save-cf:hover {
    background: #1d4ed8;
  }

  @media (max-width: 768px) {
    .container {
      padding: 20px 16px;
    }

    h1 {
      font-size: 24px;
    }

    .setting-card {
      padding: 20px 16px;
    }

    .cf-inputs {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 480px) {
    .settings-grid {
      gap: 16px;
    }

    .setting-card label {
      font-size: 15px;
    }

    .setting-description {
      font-size: 13px;
    }

    input, select {
      font-size: 14px;
      padding: 10px;
    }
  }
</style>
