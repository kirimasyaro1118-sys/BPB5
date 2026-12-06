// =========================================================================
// 炊きパン’s リンクまとめ (BPB5) メインスクリプト
// =========================================================================

(function () {
  if (typeof PORTAL_DATA === 'undefined') {
    console.error('PORTAL_DATA が見つかりません。js/data.js を確認してください。');
    return;
  }

  // ローカル管理画面(admin.html)で編集された下書きデータがあれば読み込みつつ、js/data.jsの更新分を自動同期
  const STORAGE_KEY = 'bpb5_custom_data';
  const SNAPSHOT_KEY = 'bpb5_datajs_snapshot';
  const currentDataJsSnapshot = JSON.stringify(PORTAL_DATA);
  let currentData = PORTAL_DATA;

  const savedData = localStorage.getItem(STORAGE_KEY);
  const savedSnapshot = localStorage.getItem(SNAPSHOT_KEY);

  if (savedData) {
    try {
      const parsed = JSON.parse(savedData);
      if (parsed && typeof parsed === 'object') {
        if (savedSnapshot && savedData === savedSnapshot && savedSnapshot !== currentDataJsSnapshot) {
          currentData = JSON.parse(currentDataJsSnapshot);
          localStorage.setItem(STORAGE_KEY, currentDataJsSnapshot);
          localStorage.setItem(SNAPSHOT_KEY, currentDataJsSnapshot);
        } else {
          currentData = {
            profile: parsed.profile || PORTAL_DATA.profile,
            sites: Array.isArray(parsed.sites) ? parsed.sites : PORTAL_DATA.sites,
            accounts: Array.isArray(parsed.accounts) ? parsed.accounts : PORTAL_DATA.accounts
          };

          if (savedSnapshot !== currentDataJsSnapshot) {
            const existingSiteIds = new Set(currentData.sites.map(s => s.id));
            (PORTAL_DATA.sites || []).forEach(site => {
              if (!existingSiteIds.has(site.id)) {
                currentData.sites.push(JSON.parse(JSON.stringify(site)));
              }
            });
            const existingAccIds = new Set(currentData.accounts.map(a => a.id));
            (PORTAL_DATA.accounts || []).forEach(acc => {
              if (!existingAccIds.has(acc.id)) {
                currentData.accounts.push(JSON.parse(JSON.stringify(acc)));
              }
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData));
            localStorage.setItem(SNAPSHOT_KEY, currentDataJsSnapshot);
          }
        }
      }
    } catch (e) {
      console.warn('Failed to parse bpb5_custom_data, fallback to PORTAL_DATA', e);
    }
  } else {
    localStorage.setItem(SNAPSHOT_KEY, currentDataJsSnapshot);
  }

  // --- SNS・各種ブランドSVGアイコン ---
  const BRAND_ICONS = {
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>',
    twitch: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"/></svg>',
    discord: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h11.5L20 7.5V21H4V3zm2 2v14h12V8.5h-3.5V5H6zm2 6h8v2H8v-2zm0 4h8v2H8v-2zm0-8h4v2H8V7z"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    marshmallow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C7.03 3 3 6.58 3 11c0 2.07.89 3.95 2.34 5.36-.23 1.54-.89 2.91-1.68 3.92-.22.28-.02.7.34.67 2.08-.17 3.98-.88 5.29-1.73.86.2 1.77.31 2.71.31 4.97 0 9-3.58 9-8S16.97 3 12 3zm0 11.5c-2.21 0-4-1.12-4-2.5s1.79-2.5 4-2.5 4 1.12 4 2.5-1.79 2.5-4 2.5z"/></svg>',
    steam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658a3.387 3.387 0 0 1 1.912-.59c.064 0 .127.003.19.008l2.861-4.142V8.91a4.528 4.528 0 0 1 4.524-4.524c2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396a3.406 3.406 0 0 1-3.362-2.888L.453 15.134C1.842 20.237 6.473 24 11.979 24c6.627 0 12-5.373 12-12s-5.373-12-12-12z"/></svg>',
    web: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm6.93 6h-2.95a15.65 15.65 0 0 0-1.38-3.56A8.03 8.03 0 0 1 18.93 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2s.06 1.34.14 2H4.26zm.81 2h2.95c.32 1.25.78 2.45 1.38 3.56A7.987 7.987 0 0 1 5.07 16zm2.95-8H5.07a7.987 7.987 0 0 1 4.33-3.56A15.65 15.65 0 0 0 8.02 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2s.07-1.35.16-2h4.68c.09.65.16 1.32.16 2s-.07 1.34-.16 2zm.26 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8.03 8.03 0 0 1-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2s-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/></svg>'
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

  function formatNewlines(str) {
    return escapeHtml(str).replace(/\n/g, '<br>');
  }

  function simplifyUrl(url) {
    return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }

  function isActiveUrl(url) {
    return typeof url === 'string' && url.trim() !== '' && url.trim() !== '#';
  }

  // --- ヘッダー＆プロフィール描画 ---
  function renderProfile() {
    const p = currentData.profile || {};
    const headerTitle = document.getElementById('header-site-title');
    const headerIcon = document.getElementById('header-logo-icon');
    const heroSection = document.getElementById('hero-section');
    const footerText = document.getElementById('footer-text');

    if (headerTitle && p.siteTitle) headerTitle.textContent = p.siteTitle;
    if (headerIcon && p.logoEmoji) headerIcon.textContent = p.logoEmoji;
    if (footerText && p.footerText) footerText.textContent = p.footerText;
    if (p.siteTitle) {
      document.title = `${p.siteTitle} - 作ったサイト・各種アカウント`;
    }

    if (heroSection) {
      heroSection.innerHTML = `
        <div class="hero-avatar" aria-hidden="true">${escapeHtml(p.logoEmoji || '🍞')}</div>
        <div class="hero-body">
          <div class="hero-name-row">
            <h1 class="hero-title">${escapeHtml(p.name || '炊きパン')}</h1>
            ${p.badge ? `<span class="hero-badge">${escapeHtml(p.badge)}</span>` : ''}
          </div>
          <p class="hero-bio">${formatNewlines(p.bio || '')}</p>
        </div>
      `;
    }
  }

  // --- 作ったサイト一覧描画 ---
  function renderSites() {
    const grid = document.getElementById('sites-grid');
    const countEl = document.getElementById('sites-count');
    if (!grid) return;

    const sites = (currentData.sites || []).filter(s => !s.hidden);
    if (countEl) countEl.textContent = `${sites.length} サイト`;

    grid.innerHTML = sites.map(site => {
      const color = escapeHtml(site.color || 'blue');
      const active = isActiveUrl(site.url);
      const tagOpen = active
        ? `<a href="${escapeHtml(site.url)}" target="_blank" rel="noopener noreferrer" class="site-card" data-color="${color}">`
        : `<div class="site-card is-placeholder" data-color="${color}">`;
      const tagClose = active ? '</a>' : '</div>';

      return `
        ${tagOpen}
          <div class="site-card-top">
            <div class="site-icon-box" aria-hidden="true">${escapeHtml(site.icon || '🌐')}</div>
            <div class="site-badges">
              ${site.featured ? '<span class="site-featured-badge">★ メイン</span>' : ''}
            </div>
          </div>
          <h3 class="site-title">${escapeHtml(site.title)}</h3>
          <p class="site-description">${formatNewlines(site.description || '')}</p>
          <div class="site-footer">
            <span class="site-url-preview">${active ? escapeHtml(simplifyUrl(site.url)) : 'URL未設定'}</span>
            <span class="site-open-label">${active ? 'サイトを開く ↗' : '準備中'}</span>
          </div>
        ${tagClose}
      `;
    }).join('');
  }

  // --- 各種アカウント一覧描画 ---
  function renderAccounts() {
    const grid = document.getElementById('accounts-grid');
    const countEl = document.getElementById('accounts-count');
    if (!grid) return;

    const accounts = (currentData.accounts || []).filter(a => !a.hidden);
    const activeCount = accounts.filter(a => isActiveUrl(a.url)).length;
    const draftCount = accounts.length - activeCount;

    if (countEl) {
      countEl.textContent = draftCount > 0
        ? `公開 ${activeCount} / 仮枠 ${draftCount}`
        : `${activeCount} アカウント`;
    }

    grid.innerHTML = accounts.map(acc => {
      const brand = escapeHtml(acc.icon || 'web');
      const iconSvg = BRAND_ICONS[acc.icon] || BRAND_ICONS.web;
      const active = isActiveUrl(acc.url);

      const tagOpen = active
        ? `<a href="${escapeHtml(acc.url)}" target="_blank" rel="noopener noreferrer" class="account-card" data-brand="${brand}">`
        : `<div class="account-card is-placeholder" data-brand="${brand}">`;
      const tagClose = active ? '</a>' : '</div>';

      const tagLabel = active ? (acc.tag || 'リンク ↗') : (acc.tag || '準備中');

      return `
        ${tagOpen}
          <div class="account-icon-box" aria-hidden="true">${iconSvg}</div>
          <div class="account-body">
            <div class="account-header-row">
              <h3 class="account-name">${escapeHtml(acc.name)}</h3>
              <span class="account-tag ${active ? '' : 'is-draft'}">${escapeHtml(tagLabel)}</span>
            </div>
            <p class="account-desc">${formatNewlines(acc.description || '')}</p>
          </div>
        ${tagClose}
      `;
    }).join('');
  }

  // --- ダークモード / ライトモード切替（デフォルト：ダークモード） ---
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

  // --- URLコピー機能＆トースト ---
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('visible'), 2400);
  }

  function initShareButton() {
    const shareBtn = document.getElementById('share-btn');
    if (!shareBtn) return;

    shareBtn.addEventListener('click', async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showToast('このページのURLをコピーしました！');
      } catch (e) {
        const temp = document.createElement('input');
        temp.value = url;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        showToast('このページのURLをコピーしました！');
      }
    });
  }

  // --- 🌟 世界累計来訪者カウンター機能 (BPB4共通: 二重API＋ローカルフォールバック対応) ---
  async function initGlobalCounter() {
    const BASE_COUNT = 1;
    const STORAGE_KEY = 'bpb5_visit_counter';

    // キャッシュがあれば即座に表示（チラつき防止）
    const cached = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
    if (cached >= BASE_COUNT) {
      updateGlobalCounterUI(cached);
    }

    // 1. メインAPI: CountAPI (Cloudflare高速キャッシュ・高安定)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const response = await fetch('https://countapi.mileshilliard.com/api/v1/hit/katad-bpb5-portal-visits', {
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (response.ok) {
        const data = await response.json();
        const count = typeof data.value === 'number' ? data.value : data.count;
        if (typeof count === 'number' && count > 0) {
          const finalCount = Math.max(BASE_COUNT, count);
          localStorage.setItem(STORAGE_KEY, finalCount.toString());
          updateGlobalCounterUI(finalCount);
          return;
        }
      }
    } catch (e) {
      console.warn('Primary counter API failed, trying secondary...', e);
    }

    // 2. サブAPI: Abacus Counter API (タイムアウト短縮対応)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const response = await fetch('https://abacus.jasoncameron.dev/hit/katad-bpb5-portal/pageviews', {
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      if (response.ok) {
        const data = await response.json();
        const count = data.value || data.count;
        if (typeof count === 'number' && count > 0) {
          const finalCount = Math.max(BASE_COUNT, count);
          localStorage.setItem(STORAGE_KEY, finalCount.toString());
          updateGlobalCounterUI(finalCount);
          return;
        }
      }
    } catch (e) {
      console.warn('Secondary counter API failed, fallback to local counter...', e);
    }

    // 3. ローカルフォールバック（オフライン・通信ブロック時）
    let localCount = parseInt(localStorage.getItem(STORAGE_KEY) || '0', 10);
    localCount = Math.max(BASE_COUNT, localCount) + 1;
    localStorage.setItem(STORAGE_KEY, localCount.toString());
    updateGlobalCounterUI(localCount);
  }

  function updateGlobalCounterUI(value) {
    const el = document.getElementById('global-counter-value');
    if (!el) return;

    if (typeof value === 'number') {
      const formatted = value.toLocaleString();
      const html = formatted.split('').map(char => {
        if (char === ',') {
          return '<span class="counter-comma">,</span>';
        }
        return `<span class="counter-digit">${char}</span>`;
      }).join('');
      el.innerHTML = html;
    } else {
      el.innerHTML = `<span class="counter-digit offline-dash">${escapeHtml(value)}</span>`;
    }
  }

  // --- 初期化 ---
  initThemeToggle();
  initShareButton();
  initGlobalCounter();
  renderProfile();
  renderSites();
  renderAccounts();
})();
