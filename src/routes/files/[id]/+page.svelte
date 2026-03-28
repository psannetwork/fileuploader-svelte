<script lang="ts">
  import { page } from '$app/stores';

  let file = $page.data.file;
  let error = $page.data.error;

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
  <title>{file?.original_name || 'ファイル'} - FileUploader</title>
</svelte:head>

<div class="container">
  {#if error}
    <div class="error-card">
      <h1>エラー</h1>
      <p>{error}</p>
      <a href="/" class="btn-back">トップに戻る</a>
    </div>
  {:else if file}
    <div class="file-card">
      <h1>{file.original_name}</h1>
      
      <div class="file-info">
        <p><strong>サイズ:</strong> {formatFileSize(file.file_size)}</p>
        <p><strong>タイプ:</strong> {file.mime_type || '不明'}</p>
        <p><strong>公開範囲:</strong>
          {file.visibility === 'private' ? '非公開' : file.visibility === 'public' ? '公開' : 'リンク共有'}
        </p>
        <p><strong>ダウンロード数:</strong> {file.download_count}回</p>
        <p><strong>有効期限:</strong> {file.expires_at ? formatDate(file.expires_at) : '無期限'}</p>
        <p><strong>アップロード日:</strong> {formatDate(file.created_at)}</p>
      </div>
      
      <a href="/api/files/{file.id}/download" class="btn-download" download>ダウンロード</a>

      {#if file.visibility === 'public' || file.visibility === 'unlisted'}
        <div class="share-section">
          <h2>共有リンク</h2>
          <input 
            type="text" 
            value={`${window.location.origin}/api/files/${file.id}/download`} 
            readonly 
            onclick={(e) => {
              const target = e.target as HTMLInputElement;
              target.select();
            }}
          />
          <p class="share-note">このリンクをコピーして共有してください</p>
        </div>
      {/if}
    </div>
  {:else}
    <div class="loading">読み込み中...</div>
  {/if}
</div>

<style>
  .container {
    max-width: 800px;
    margin: 0 auto;
    padding: 40px 20px;
  }
  
  .error-card, .file-card {
    background: #ffffff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    padding: 40px;
  }
  
  .error-card {
    text-align: center;
  }
  
  .error-card h1 {
    color: #dc2626;
    margin-bottom: 16px;
  }
  
  .error-card p {
    color: #666666;
    margin-bottom: 24px;
  }
  
  h1 {
    font-size: 24px;
    color: #333333;
    margin-bottom: 24px;
    word-break: break-word;
  }
  
  .file-info {
    background: #f9f9f9;
    padding: 20px;
    border-radius: 4px;
    margin-bottom: 24px;
  }
  
  .file-info p {
    margin: 8px 0;
    color: #666666;
    font-size: 14px;
  }
  
  .btn-download {
    display: inline-block;
    width: 100%;
    padding: 16px;
    background: #2563eb;
    color: #ffffff;
    text-decoration: none;
    border-radius: 4px;
    font-size: 16px;
    font-weight: 600;
    text-align: center;
    box-sizing: border-box;
  }
  
  .btn-download:hover {
    background: #1d4ed8;
  }
  
  .btn-back {
    display: inline-block;
    padding: 12px 24px;
    background: #f5f5f5;
    color: #333333;
    text-decoration: none;
    border-radius: 4px;
    border: 1px solid #cccccc;
  }
  
  .btn-back:hover {
    background: #e0e0e0;
  }
  
  .share-section {
    margin-top: 24px;
  }
  
  .share-section h2 {
    font-size: 16px;
    color: #333333;
    margin-bottom: 12px;
  }
  
  .share-section input {
    width: 100%;
    padding: 12px;
    border: 1px solid #cccccc;
    border-radius: 4px;
    font-size: 14px;
    box-sizing: border-box;
    background: #f9f9f9;
  }

  .share-note {
    margin-top: 8px;
    font-size: 13px;
    color: #666666;
  }

  .loading {
    text-align: center;
    color: #666666;
    padding: 40px;
  }
</style>
