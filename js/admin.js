// =========================================================================
// 炊きパン’s リンクまとめ (BPB5) ローカル管理画面ロジック (admin.js)
// BPB3 と同じ操作感で編集・並び替え・data.js 直接保存・バックアップ復元に対応
// =========================================================================

(function () {
  const STORAGE_KEY = 'bpb5_custom_data';
  const SNAPSHOT_KEY = 'bpb5_datajs_snapshot';

  const currentDataJsSnapshot = JSON.stringify(PORTAL_DATA);
  let currentData = JSON.parse(currentDataJsSnapshot);
  let syncedNewItemsCount = 0;

  // LocalStorage の下書きデータ読み込み＆js/data.js更新分の自動同期マージ
  const savedData = localStorage.getItem(STORAGE_KEY);
  const savedSnapshot = localStorage.getItem(SNAPSHOT_KEY);

  if (savedData) {
    try {
      const parsed = JSON.parse(savedData);
      if (parsed && typeof parsed === 'object') {
        const localSites = Array.isArray(parsed.sites) ? parsed.sites : [];
        const localAccounts = Array.isArray(parsed.accounts) ? parsed.accounts : [];

        // 直前に保存されていたスナップショットとローカル下書きが完全一致（未保存の編集なし）なら最新の data.js をそのまま採用
        if (savedSnapshot && savedData === savedSnapshot && savedSnapshot !== currentDataJsSnapshot) {
          currentData = JSON.parse(currentDataJsSnapshot);
          localStorage.setItem(STORAGE_KEY, currentDataJsSnapshot);
          localStorage.setItem(SNAPSHOT_KEY, currentDataJsSnapshot);
          syncedNewItemsCount = -1; // 全体同期フラグ
        } else {
          currentData = {
            profile: parsed.profile || PORTAL_DATA.profile,
            sites: localSites,
            accounts: localAccounts
          };

          // js/data.js が外部で更新された場合、未登録の新規サイト・新規アカウントを自動マージ（既存編集は保持）
          if (savedSnapshot !== currentDataJsSnapshot) {
            const existingSiteIds = new Set(currentData.sites.map(s => s.id));
            (PORTAL_DATA.sites || []).forEach(site => {
              if (!existingSiteIds.has(site.id)) {
                currentData.sites.push(JSON.parse(JSON.stringify(site)));
                syncedNewItemsCount++;
              }
            });

            const existingAccIds = new Set(currentData.accounts.map(a => a.id));
            (PORTAL_DATA.accounts || []).forEach(acc => {
              if (!existingAccIds.has(acc.id)) {
                currentData.accounts.push(JSON.parse(JSON.stringify(acc)));
                syncedNewItemsCount++;
              }
            });

            localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData));
            localStorage.setItem(SNAPSHOT_KEY, currentDataJsSnapshot);
          }
        }
      }
    } catch (e) {
      console.error('Failed to parse bpb5_custom_data', e);
    }
  } else {
    localStorage.setItem(SNAPSHOT_KEY, currentDataJsSnapshot);
  }

  // --- DOM参照 ---
  // ヘッダー操作
  const exportDataJsBtn = document.getElementById('export-datajs-btn');
  const changeDirBtn = document.getElementById('change-dir-btn');
  const saveModeBadge = document.getElementById('save-mode-badge');
  const exportJsonBtn = document.getElementById('export-json-btn');
  const importJsonFile = document.getElementById('import-json-file');
  const resetDataBtn = document.getElementById('reset-data-btn');

  // サイトフォーム
  const siteForm = document.getElementById('site-form');
  const siteFormTitle = document.getElementById('site-form-title');
  const siteIdInput = document.getElementById('site-id');
  const siteTitleInput = document.getElementById('site-title');
  const siteIconInput = document.getElementById('site-icon');
  const siteColorSelect = document.getElementById('site-color');
  const siteUrlInput = document.getElementById('site-url');
  const siteDescInput = document.getElementById('site-description');
  const siteFeaturedCheckbox = document.getElementById('site-featured');
  const siteHiddenCheckbox = document.getElementById('site-hidden');
  const resetSiteFormBtn = document.getElementById('reset-site-form-btn');
  const adminSitesList = document.getElementById('admin-sites-list');
  const adminSitesCount = document.getElementById('admin-sites-count');

  // アカウントフォーム
  const accountForm = document.getElementById('account-form');
  const accountFormTitle = document.getElementById('account-form-title');
  const accountIdInput = document.getElementById('account-id');
  const accountNameInput = document.getElementById('account-name');
  const accountIconSelect = document.getElementById('account-icon');
  const accountTagInput = document.getElementById('account-tag');
  const accountUrlInput = document.getElementById('account-url');
  const accountDescInput = document.getElementById('account-description');
  const accountHiddenCheckbox = document.getElementById('account-hidden');
  const resetAccountFormBtn = document.getElementById('reset-account-form-btn');
  const adminAccountsList = document.getElementById('admin-accounts-list');
  const adminAccountsCount = document.getElementById('admin-accounts-count');

  // プロフィールフォーム
  const profileSiteTitleInput = document.getElementById('profile-site-title');
  const profileEmojiInput = document.getElementById('profile-emoji');
  const profileNameInput = document.getElementById('profile-name');
  const profileBadgeInput = document.getElementById('profile-badge');
  const profileBioInput = document.getElementById('profile-bio');
  const profileFooterInput = document.getElementById('profile-footer');
  const saveProfileBtn = document.getElementById('save-profile-btn');

  // --- ユーティリティ ---
  const ICON_LABELS = {
    x: 'X (Twitter)',
    youtube: 'YouTube',
    twitch: 'Twitch',
    discord: 'Discord',
    note: 'note',
    github: 'GitHub',
    marshmallow: 'マシュマロ',
    steam: 'Steam',
    web: 'Web'
  };

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function isActiveUrl(url) {
    return typeof url === 'string' && url.trim() !== '' && url.trim() !== '#';
  }

  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 2600);
  }

  // LocalStorage 保存＆一覧再描画
  function saveData() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData));
    } catch (e) {
      console.warn('LocalStorage quota error', e);
      alert('ブラウザの保存容量上限を超えました。「📥 ネット公開用 data.js を保存」から出力してください。');
    }
    renderSitesList();
    renderAccountsList();
  }

  // --- 1. サイト一覧描画＆CRUD ---
  function renderSitesList() {
    adminSitesList.innerHTML = '';
    const sites = currentData.sites || [];
    if (adminSitesCount) adminSitesCount.textContent = `${sites.length}件`;

    if (sites.length === 0) {
      adminSitesList.innerHTML = '<div class="admin-empty">登録されたサイトはありません。</div>';
      return;
    }

    sites.forEach((site, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === sites.length - 1;
      const active = isActiveUrl(site.url);

      const item = document.createElement('div');
      item.className = `admin-list-item ${site.hidden ? 'is-hidden-item' : ''}`;
      item.innerHTML = `
        <div class="admin-item-left">
          <div class="admin-move-btns">
            <button type="button" class="btn-icon" ${isFirst ? 'disabled' : ''} onclick="window.moveSiteUp(${idx})" title="上へ移動">▲</button>
            <button type="button" class="btn-icon" ${isLast ? 'disabled' : ''} onclick="window.moveSiteDown(${idx})" title="下へ移動">▼</button>
          </div>
          <div class="admin-item-emoji">${escapeHtml(site.icon || '🌐')}</div>
          <div class="admin-item-info">
            <div class="admin-item-title-row">
              <strong class="admin-item-title">${escapeHtml(site.title)}</strong>
              ${site.featured ? '<span class="mini-badge badge-featured">★ メイン</span>' : ''}
              ${site.hidden ? '<span class="mini-badge badge-hidden">非表示</span>' : ''}
              ${!active ? '<span class="mini-badge badge-draft">準備中</span>' : ''}
            </div>
            <div class="admin-item-meta">${escapeHtml(site.url || 'URL未設定')}</div>
          </div>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.toggleSiteHidden('${escapeHtml(site.id)}')">${site.hidden ? '表示' : '隠す'}</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.editSite('${escapeHtml(site.id)}')">編集</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="window.deleteSite('${escapeHtml(site.id)}')">削除</button>
        </div>
      `;
      adminSitesList.appendChild(item);
    });
  }

  window.moveSiteUp = function (idx) {
    if (idx <= 0 || idx >= currentData.sites.length) return;
    const temp = currentData.sites[idx];
    currentData.sites[idx] = currentData.sites[idx - 1];
    currentData.sites[idx - 1] = temp;
    saveData();
  };

  window.moveSiteDown = function (idx) {
    if (idx < 0 || idx >= currentData.sites.length - 1) return;
    const temp = currentData.sites[idx];
    currentData.sites[idx] = currentData.sites[idx + 1];
    currentData.sites[idx + 1] = temp;
    saveData();
  };

  window.toggleSiteHidden = function (id) {
    const site = currentData.sites.find(s => s.id === id);
    if (!site) return;
    site.hidden = !site.hidden;
    saveData();
    showToast(site.hidden ? 'サイトを非表示にしました' : 'サイトを表示に戻しました');
  };

  window.editSite = function (id) {
    const site = currentData.sites.find(s => s.id === id);
    if (!site) return;

    siteFormTitle.textContent = '✏️ 作ったサイトの編集';
    siteIdInput.value = site.id;
    siteTitleInput.value = site.title || '';
    siteIconInput.value = site.icon || '🌐';
    siteColorSelect.value = site.color || 'blue';
    siteUrlInput.value = site.url || '';
    siteDescInput.value = site.description || '';
    siteFeaturedCheckbox.checked = Boolean(site.featured);
    siteHiddenCheckbox.checked = Boolean(site.hidden);

    siteFormTitle.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  window.deleteSite = function (id) {
    const site = currentData.sites.find(s => s.id === id);
    if (!site) return;
    if (confirm(`「${site.title}」を削除してもよろしいですか？`)) {
      currentData.sites = currentData.sites.filter(s => s.id !== id);
      saveData();
      if (siteIdInput.value === id) resetSiteForm();
      showToast('サイトを削除しました');
    }
  };

  function resetSiteForm() {
    siteFormTitle.textContent = '🌐 作ったサイトの新規追加';
    siteIdInput.value = '';
    siteForm.reset();
    siteIconInput.value = '🌐';
    siteColorSelect.value = 'blue';
  }

  resetSiteFormBtn.addEventListener('click', resetSiteForm);

  siteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = siteIdInput.value || 'site-' + Date.now();
    const newSite = {
      id: id,
      title: siteTitleInput.value.trim(),
      icon: siteIconInput.value.trim() || '🌐',
      color: siteColorSelect.value || 'blue',
      url: siteUrlInput.value.trim(),
      description: siteDescInput.value.trim(),
      featured: siteFeaturedCheckbox.checked,
      hidden: siteHiddenCheckbox.checked
    };

    const existingIdx = currentData.sites.findIndex(s => s.id === id);
    if (existingIdx >= 0) {
      currentData.sites[existingIdx] = newSite;
      showToast('サイト情報を更新しました！');
    } else {
      currentData.sites.push(newSite);
      showToast('新しいサイトを追加しました！');
    }

    saveData();
    resetSiteForm();
  });

  // --- 2. アカウント一覧描画＆CRUD ---
  function renderAccountsList() {
    adminAccountsList.innerHTML = '';
    const accounts = currentData.accounts || [];
    if (adminAccountsCount) adminAccountsCount.textContent = `${accounts.length}件`;

    if (accounts.length === 0) {
      adminAccountsList.innerHTML = '<div class="admin-empty">登録されたアカウントはありません。</div>';
      return;
    }

    accounts.forEach((acc, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === accounts.length - 1;
      const active = isActiveUrl(acc.url);
      const iconLabel = ICON_LABELS[acc.icon] || 'Web';

      const item = document.createElement('div');
      item.className = `admin-list-item ${acc.hidden ? 'is-hidden-item' : ''}`;
      item.innerHTML = `
        <div class="admin-item-left">
          <div class="admin-move-btns">
            <button type="button" class="btn-icon" ${isFirst ? 'disabled' : ''} onclick="window.moveAccountUp(${idx})" title="上へ移動">▲</button>
            <button type="button" class="btn-icon" ${isLast ? 'disabled' : ''} onclick="window.moveAccountDown(${idx})" title="下へ移動">▼</button>
          </div>
          <div class="admin-item-info">
            <div class="admin-item-title-row">
              <span class="site-code-badge">${escapeHtml(iconLabel)}</span>
              <strong class="admin-item-title">${escapeHtml(acc.name)}</strong>
              ${acc.hidden ? '<span class="mini-badge badge-hidden">非表示</span>' : ''}
              ${!active ? '<span class="mini-badge badge-draft">仮枠・準備中</span>' : ''}
            </div>
            <div class="admin-item-meta">${escapeHtml(acc.url || 'URL未設定')}</div>
          </div>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.toggleAccountHidden('${escapeHtml(acc.id)}')">${acc.hidden ? '表示' : '隠す'}</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="window.editAccount('${escapeHtml(acc.id)}')">編集</button>
          <button type="button" class="btn btn-danger btn-sm" onclick="window.deleteAccount('${escapeHtml(acc.id)}')">削除</button>
        </div>
      `;
      adminAccountsList.appendChild(item);
    });
  }

  window.moveAccountUp = function (idx) {
    if (idx <= 0 || idx >= currentData.accounts.length) return;
    const temp = currentData.accounts[idx];
    currentData.accounts[idx] = currentData.accounts[idx - 1];
    currentData.accounts[idx - 1] = temp;
    saveData();
  };

  window.moveAccountDown = function (idx) {
    if (idx < 0 || idx >= currentData.accounts.length - 1) return;
    const temp = currentData.accounts[idx];
    currentData.accounts[idx] = currentData.accounts[idx + 1];
    currentData.accounts[idx + 1] = temp;
    saveData();
  };

  window.toggleAccountHidden = function (id) {
    const acc = currentData.accounts.find(a => a.id === id);
    if (!acc) return;
    acc.hidden = !acc.hidden;
    saveData();
    showToast(acc.hidden ? 'アカウントを非表示にしました' : 'アカウントを表示に戻しました');
  };

  window.editAccount = function (id) {
    const acc = currentData.accounts.find(a => a.id === id);
    if (!acc) return;

    accountFormTitle.textContent = '✏️ アカウントの編集';
    accountIdInput.value = acc.id;
    accountNameInput.value = acc.name || '';
    accountIconSelect.value = acc.icon || 'web';
    accountTagInput.value = acc.tag || '';
    accountUrlInput.value = acc.url || '';
    accountDescInput.value = acc.description || '';
    accountHiddenCheckbox.checked = Boolean(acc.hidden);

    accountFormTitle.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  window.deleteAccount = function (id) {
    const acc = currentData.accounts.find(a => a.id === id);
    if (!acc) return;
    if (confirm(`「${acc.name}」を削除してもよろしいですか？`)) {
      currentData.accounts = currentData.accounts.filter(a => a.id !== id);
      saveData();
      if (accountIdInput.value === id) resetAccountForm();
      showToast('アカウントを削除しました');
    }
  };

  function resetAccountForm() {
    accountFormTitle.textContent = '📱 アカウントの新規追加';
    accountIdInput.value = '';
    accountForm.reset();
    accountIconSelect.value = 'x';
  }

  resetAccountFormBtn.addEventListener('click', resetAccountForm);

  accountForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = accountIdInput.value || 'account-' + Date.now();
    const newAccount = {
      id: id,
      name: accountNameInput.value.trim(),
      icon: accountIconSelect.value || 'web',
      url: accountUrlInput.value.trim(),
      description: accountDescInput.value.trim(),
      tag: accountTagInput.value.trim(),
      hidden: accountHiddenCheckbox.checked
    };

    const existingIdx = currentData.accounts.findIndex(a => a.id === id);
    if (existingIdx >= 0) {
      currentData.accounts[existingIdx] = newAccount;
      showToast('アカウント情報を更新しました！');
    } else {
      currentData.accounts.push(newAccount);
      showToast('新しいアカウントを追加しました！');
    }

    saveData();
    resetAccountForm();
  });

  // --- 3. プロフィール編集 ---
  function initProfileForm() {
    const p = currentData.profile || {};
    profileSiteTitleInput.value = p.siteTitle || '';
    profileEmojiInput.value = p.logoEmoji || '';
    profileNameInput.value = p.name || '';
    profileBadgeInput.value = p.badge || '';
    profileBioInput.value = p.bio || '';
    profileFooterInput.value = p.footerText || '';
  }

  saveProfileBtn.addEventListener('click', () => {
    currentData.profile = {
      siteTitle: profileSiteTitleInput.value.trim(),
      logoEmoji: profileEmojiInput.value.trim() || '🍞',
      name: profileNameInput.value.trim(),
      badge: profileBadgeInput.value.trim(),
      bio: profileBioInput.value.trim(),
      footerText: profileFooterInput.value.trim()
    };
    saveData();
    showToast('プロフィール情報を保存しました！');
  });

  // --- 5. 🌐 ネット公開用 data.js ワンボタン保存（ローカルサーバー直接保存 + IndexedDBフォルダ記憶 + ダウンロード） ---
  const IDB_NAME = 'bpb5_admin_db';
  const IDB_STORE = 'handles';
  const IDB_DIR_KEY = 'projectDir';

  let isLocalServerAvailable = false;
  let cachedDirHandle = null;

  function openHandleDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveDirHandleToDb(handle) {
    try {
      const db = await openHandleDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(handle, IDB_DIR_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (e) {
      console.warn('Could not save directory handle to IndexedDB:', e);
    }
  }

  async function loadDirHandleFromDb() {
    try {
      const db = await openHandleDb();
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(IDB_DIR_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch (e) {
      return null;
    }
  }

  function updateSaveModeUI() {
    if (!saveModeBadge) return;
    if (isLocalServerAvailable) {
      saveModeBadge.className = 'save-mode-badge is-connected';
      saveModeBadge.textContent = '🟢 ワンボタン直接保存（ローカルサーバー接続中）';
      if (changeDirBtn) changeDirBtn.style.display = 'none';
    } else if (cachedDirHandle) {
      saveModeBadge.className = 'save-mode-badge is-remembered';
      saveModeBadge.textContent = `🟡 フォルダ記憶済み（${cachedDirHandle.name}）`;
      if (changeDirBtn) changeDirBtn.style.display = 'inline-flex';
    } else if ('showDirectoryPicker' in window) {
      saveModeBadge.className = 'save-mode-badge is-manual';
      saveModeBadge.textContent = '⚪ 初回のみフォルダ選択（次回から自動記憶）';
      if (changeDirBtn) changeDirBtn.style.display = 'none';
    } else {
      saveModeBadge.className = 'save-mode-badge is-manual';
      saveModeBadge.textContent = '⚪ ダウンロード保存モード';
      if (changeDirBtn) changeDirBtn.style.display = 'none';
    }
  }

  async function initSaveMode() {
    // 1. ローカル管理サーバー（管理画面を開く.bat）との接続確認
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      try {
        const res = await fetch('/api/ping', { cache: 'no-store' });
        if (res.ok) {
          const info = await res.json();
          if (info && info.app === 'bpb5-admin') {
            isLocalServerAvailable = true;
            updateSaveModeUI();
            return;
          }
        }
      } catch (e) {
        // ローカルサーバー未起動時は次へ
      }
    }

    // 2. IndexedDBに前回選択したフォルダハンドルがあれば復元
    if ('showDirectoryPicker' in window) {
      cachedDirHandle = await loadDirHandleFromDb();
    }
    updateSaveModeUI();
  }

  async function writeDataJsToDirHandle(dirHandle, jsContent) {
    let perm = await dirHandle.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted') {
      perm = await dirHandle.requestPermission({ mode: 'readwrite' });
    }
    if (perm !== 'granted') {
      throw new Error('PERMISSION_DENIED');
    }

    const jsDirHandle = await dirHandle.getDirectoryHandle('js', { create: true });
    const dataJsFileHandle = await jsDirHandle.getFileHandle('data.js', { create: true });
    const writable = await dataJsFileHandle.createWritable();
    await writable.write(jsContent);
    await writable.close();
  }

  function flashExportSuccess() {
    const originalText = exportDataJsBtn.textContent;
    exportDataJsBtn.textContent = '✅ js/data.js を保存しました！';
    exportDataJsBtn.disabled = true;
    setTimeout(() => {
      exportDataJsBtn.textContent = originalText;
      exportDataJsBtn.disabled = false;
    }, 1800);
  }

  async function executeSaveDataJs(forcePickDirectory) {
    const jsContent = `// 炊きパン’s リンクまとめ (BPB5) データファイル (管理画面より生成)\nconst PORTAL_DATA = ${JSON.stringify(currentData, null, 2)};\n`;

    // 1. ローカル管理サーバー経由：完全ワンボタン直接上書き保存（ダイアログゼロ）
    if (isLocalServerAvailable && !forcePickDirectory) {
      try {
        const res = await fetch('/api/save-datajs', {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          body: jsContent
        });
        if (res.ok) {
          const result = await res.json();
          const savedJson = JSON.stringify(currentData);
          localStorage.setItem(STORAGE_KEY, savedJson);
          localStorage.setItem(SNAPSHOT_KEY, savedJson);
          flashExportSuccess();
          showToast(`✨ js/data.js をワンボタン保存しました！（${result.savedAt || ''}）`);
          return;
        }
      } catch (err) {
        console.warn('Local server save failed, falling back:', err);
        isLocalServerAvailable = false;
        updateSaveModeUI();
      }
    }

    // 2. Chrome / Edge File System Access API + IndexedDB フォルダ記憶
    if ('showDirectoryPicker' in window) {
      try {
        let dirHandle = forcePickDirectory ? null : cachedDirHandle;
        if (!dirHandle) {
          dirHandle = await window.showDirectoryPicker({ id: 'bpb5-root', mode: 'readwrite' });
          cachedDirHandle = dirHandle;
          await saveDirHandleToDb(dirHandle);
          updateSaveModeUI();
        }

        await writeDataJsToDirHandle(dirHandle, jsContent);
        const savedJson = JSON.stringify(currentData);
        localStorage.setItem(STORAGE_KEY, savedJson);
        localStorage.setItem(SNAPSHOT_KEY, savedJson);
        flashExportSuccess();
        showToast('✨ js/data.js に直接上書き保存しました！');
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') {
          return;
        }
        // 記憶していたフォルダが無効になっていた場合は再選択を試行
        if (cachedDirHandle && !forcePickDirectory) {
          cachedDirHandle = null;
          updateSaveModeUI();
          try {
            const picked = await window.showDirectoryPicker({ id: 'bpb5-root', mode: 'readwrite' });
            cachedDirHandle = picked;
            await saveDirHandleToDb(picked);
            updateSaveModeUI();
            await writeDataJsToDirHandle(picked, jsContent);
            flashExportSuccess();
            showToast('✨ js/data.js に直接上書き保存しました！');
            return;
          } catch (retryErr) {
            if (retryErr && retryErr.name === 'AbortError') return;
            console.warn('Retry directory picker failed:', retryErr);
          }
        }
        console.warn('DirectoryPicker failed or declined, falling back to download:', err);
      }
    }

    // 3. フォールバック: ブラウザダウンロード
    const blob = new Blob([jsContent], { type: 'text/javascript;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'data.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('📥 data.js をダウンロードしました（js/data.js へ上書きしてください）');
  }

  exportDataJsBtn.addEventListener('click', () => executeSaveDataJs(false));

  if (changeDirBtn) {
    changeDirBtn.addEventListener('click', () => executeSaveDataJs(true));
  }

  // --- 6. バックアップ (JSON) エクスポート ---
  exportJsonBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(currentData, null, 2)], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bpb5-data.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('バックアップJSONを出力しました');
  });

  // --- 7. データ復元 (JSON / data.js) ---
  importJsonFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      try {
        let content = event.target.result;
        if (content.includes('const PORTAL_DATA')) {
          content = content.replace(/^[\s\S]*?const\s+PORTAL_DATA\s*=\s*/, '').replace(/;\s*$/, '');
        }
        const imported = JSON.parse(content);
        if (imported && Array.isArray(imported.sites) && Array.isArray(imported.accounts)) {
          currentData = {
            profile: imported.profile || PORTAL_DATA.profile,
            sites: imported.sites,
            accounts: imported.accounts
          };
          saveData();
          initProfileForm();
          resetSiteForm();
          resetAccountForm();
          alert('データの復元・読み込みが完了しました！');
        } else {
          alert('無効なデータ形式のファイルです。BPB5の data.js または JSON を選択してください。');
        }
      } catch (err) {
        alert('ファイルの読み込みエラー: ' + err.message);
      } finally {
        importJsonFile.value = '';
      }
    };
    reader.readAsText(file);
  });

  // --- 8. ローカルデータ リセット ---
  resetDataBtn.addEventListener('click', () => {
    if (confirm('ローカルの変更データをクリアして js/data.js の内容に戻しますか？\n（未出力の下書き変更は破棄されます）')) {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(SNAPSHOT_KEY);
      location.reload();
    }
  });

  // --- 9. テーマ切替（デフォルト：ダークモード） ---
  function initThemeToggle() {
    const btn = document.getElementById('theme-toggle-btn');
    const saved = localStorage.getItem('bpb5_theme') || 'dark';
    applyTheme(saved);

    if (btn) {
      btn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const next = isDark ? 'light' : 'dark';
        applyTheme(next);
        localStorage.setItem('bpb5_theme', next);
      });
    }
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      document.body.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.body.removeAttribute('data-theme');
    }
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.title = theme === 'dark' ? 'ライトモードに切替' : 'ダークモードに切替';
    }
  }

  // --- 初期化実行 ---
  initThemeToggle();
  initSaveMode();
  initProfileForm();
  renderSitesList();
  renderAccountsList();

  if (syncedNewItemsCount === -1) {
    showToast('🔄 js/data.js の最新内容に自動同期しました');
  } else if (syncedNewItemsCount > 0) {
    showToast(`🔄 js/data.js から新規項目 ${syncedNewItemsCount} 件を自動同期しました`);
  }
})();
