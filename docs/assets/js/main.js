/* ═══════════════════════════════════════════
   HHWSDC — Main JavaScript
   ═══════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── NAVBAR SCROLL ─── */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  /* ─── HAMBURGER MENU ─── */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const overlay   = document.getElementById('nav-overlay');

  function openMenu() {
    navLinks.classList.add('open');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');
    if (overlay) { overlay.classList.add('visible'); }
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    navLinks.classList.remove('open');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');
    if (overlay) { overlay.classList.remove('visible'); }
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    navLinks.classList.contains('open') ? closeMenu() : openMenu();
  });

  // 오버레이 클릭 시 닫기
  if (overlay) overlay.addEventListener('click', closeMenu);

  // 메뉴 항목 클릭 시 닫기
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // ESC 키 닫기
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeMenu();
  });


  /* ─── SCROLL REVEAL ─── */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });

  /* ─── COUNTER ANIMATION ─── */
  function animateCounter(el, target, suffix) {
    const duration = 2000;
    const start = performance.now();
    const isDecimal = target % 1 !== 0;

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4); // ease out quart
      const current = isDecimal
        ? (ease * target).toFixed(1)
        : Math.floor(ease * target).toLocaleString('ko-KR');

      el.textContent = current + (suffix || '');
      if (progress < 1) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseFloat(el.dataset.target);
          const suffix = el.dataset.suffix || '';
          animateCounter(el, target, suffix);
          counterObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('[data-target]').forEach(el => {
    counterObserver.observe(el);
  });

  /* ─── ACTIVE NAV LINK ─── */
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navItems.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${id}`) {
              link.classList.add('active');
            }
          });
        }
      });
    },
    { threshold: 0.35 }
  );

  sections.forEach(s => sectionObserver.observe(s));

  /* ─── SMOOTH SCROLL ─── */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* ─── CONTACT FORM ─── */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;

      // Update button state to sending
      btn.textContent = '⏳ 전송 중...';
      btn.disabled = true;

      // Convert Form data to JSON payload
      const formData = new FormData(form);
      const data = {};
      formData.forEach((value, key) => {
        data[key] = value;
      });

      // Send the request via FormSubmit AJAX endpoint
      fetch("https://formsubmit.co/ajax/hhwsdc@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(data)
      })
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(resData => {
        // Success
        btn.textContent = '✅ 제출 완료! 감사합니다';
        btn.style.background = '#16a34a';
        form.reset();
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      })
      .catch(error => {
        console.error('Submission error:', error);
        btn.textContent = '❌ 전송 실패 (다시 시도)';
        btn.style.background = '#dc2626';
        
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      });
    });
  }

  /* ─── HERO PARALLAX ─── */
  window.addEventListener('scroll', () => {
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
      const scrollY = window.scrollY;
      heroContent.style.transform = `translateY(${scrollY * 0.2}px)`;
      heroContent.style.opacity = Math.max(0, 1 - scrollY / 600);
    }
  }, { passive: true });

  /* ─── PROGRESS BARS ANIMATION ─── */
  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.bar-fill, .score-fill').forEach(bar => {
            const width = bar.style.width;
            bar.style.width = '0%';
            setTimeout(() => { bar.style.width = width; }, 100);
          });
          barObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll('.reason-card').forEach(card => {
    barObserver.observe(card);
  });

  /* ─── DYNAMIC YEAR ─── */
  document.querySelectorAll('.current-year').forEach(el => {
    el.textContent = new Date().getFullYear();
  });

  console.log('🛫 HHWSDC — 화성화옹지구 서부발전 협의회 (화서협) 웹사이트 로드 완료');
});

/* ═══════════════════════════════════════════
   SITE SEARCH — 우측 상단 전역 검색
   ═══════════════════════════════════════════ */
(function () {
  'use strict';

  // 검색 인덱스는 사이트 루트(/assets)에서 로드 (org 루트 사이트)
  var INDEX_URL = '/assets/search-index.json';
  var index = null, loading = null;
  var overlay, input, resultsEl, activeIdx = -1, current = [];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function loadIndex() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    loading = fetch(INDEX_URL, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (data) { index = data || []; return index; })
      .catch(function () { index = []; return index; });
    return loading;
  }

  function tokenize(q) {
    return q.toLowerCase().split(/\s+/).filter(function (t) { return t.length > 0; });
  }

  function score(entry, tokens) {
    var t = (entry.title || '').toLowerCase();
    var h = (entry.headings || '').toLowerCase();
    var d = (entry.desc || '').toLowerCase();
    var b = (entry.text || '').toLowerCase();
    var total = 0;
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      var inAny = false, s = 0;
      if (t.indexOf(tok) !== -1) { s += 12; inAny = true; }
      if (h.indexOf(tok) !== -1) { s += 6; inAny = true; }
      if (d.indexOf(tok) !== -1) { s += 5; inAny = true; }
      var bi = b.indexOf(tok);
      if (bi !== -1) { s += 2 + Math.min(3, (b.split(tok).length - 1) * 0.3); inAny = true; }
      if (!inAny) return 0; // 모든 토큰이 어디든 포함되어야 함 (AND)
      total += s;
    }
    return total;
  }

  function snippet(entry, tokens) {
    var text = entry.text || entry.desc || '';
    var low = text.toLowerCase();
    var pos = -1;
    for (var i = 0; i < tokens.length; i++) {
      var p = low.indexOf(tokens[i]);
      if (p !== -1 && (pos === -1 || p < pos)) pos = p;
    }
    var start = pos === -1 ? 0 : Math.max(0, pos - 50);
    var slice = text.substr(start, 160);
    var out = esc(slice);
    tokens.forEach(function (tok) {
      var re = new RegExp('(' + tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return (start > 0 ? '… ' : '') + out + ' …';
  }

  var CRUMB = {
    '/index.html': '홈', '/pages/intro.html': '협의회 소개', '/pages/why.html': '화옹지구 당위성',
    '/pages/impact.html': '경제적 효과', '/pages/noise.html': '소음·생태 공존',
    '/pages/winwin.html': '상생 윈윈 방안', '/pages/policy.html': '정책 제안',
    '/pages/press.html': '언론 및 연구', '/pages/documents.html': '자료실',
    '/pages/gallery.html': '갤러리', '/pages/calendar.html': '협회일정',
    '/pages/contact.html': '문의하기', '/pages/petition.html': '청원 참여',
    '/pages/vision.html': '위기와 비전', '/pages/whitepaper.html': '정책 백서',
    '/pages/strategy.html': '설득 전략'
  };

  function render(q) {
    var tokens = tokenize(q);
    if (!tokens.length) {
      resultsEl.innerHTML = '';
      current = []; activeIdx = -1;
      return;
    }
    var scored = [];
    (index || []).forEach(function (e) {
      var s = score(e, tokens);
      if (s > 0) scored.push({ e: e, s: s });
    });
    scored.sort(function (a, b) { return b.s - a.s; });
    scored = scored.slice(0, 12);
    current = scored.map(function (x) { return x.e; });
    activeIdx = -1;
    if (!scored.length) {
      resultsEl.innerHTML = '<div class="search-empty">\'' + esc(q) + '\'에 대한 검색 결과가 없습니다.</div>';
      return;
    }
    resultsEl.innerHTML = scored.map(function (x, i) {
      var e = x.e;
      var crumb = CRUMB[e.url] || '';
      return '<a class="search-result" href="' + esc(e.url) + '" data-i="' + i + '">' +
        (crumb ? '<div class="sr-crumb">' + esc(crumb) + '</div>' : '') +
        '<div class="sr-title">' + esc(e.title) + '</div>' +
        '<div class="sr-snippet">' + snippet(e, tokens) + '</div>' +
        '</a>';
    }).join('');
  }

  function setActive(i) {
    var nodes = resultsEl.querySelectorAll('.search-result');
    if (!nodes.length) return;
    if (i < 0) i = nodes.length - 1;
    if (i >= nodes.length) i = 0;
    activeIdx = i;
    nodes.forEach(function (n, k) { n.classList.toggle('active', k === i); });
    nodes[i].scrollIntoView({ block: 'nearest' });
  }

  function openSearch() {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    loadIndex().then(function () {
      if (input.value.trim()) render(input.value);
    });
    setTimeout(function () { input.focus(); }, 30);
  }

  function closeSearch() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function buildUI() {
    var navInner = document.querySelector('.nav-inner');
    if (!navInner || document.querySelector('.nav-search-btn')) return;

    var btn = document.createElement('button');
    btn.className = 'nav-search-btn';
    btn.setAttribute('aria-label', '검색');
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>';
    // 햄버거 다음에 삽입 (없으면 맨 끝)
    var ham = navInner.querySelector('.hamburger');
    if (ham && ham.nextSibling) navInner.insertBefore(btn, ham.nextSibling);
    else navInner.appendChild(btn);

    overlay = document.createElement('div');
    overlay.className = 'search-overlay';
    overlay.id = 'searchOverlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML =
      '<div class="search-panel">' +
        '<div class="search-box">' +
          '<span class="search-box-icon">🔍</span>' +
          '<input type="text" id="searchInput" placeholder="검색어 입력 (예: 소음, 경제, 청원, 공항)" autocomplete="off" />' +
          '<button class="search-close" id="searchClose" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="search-results" id="searchResults"></div>' +
        '<div class="search-hint">사이트 전체 페이지의 제목·본문을 검색합니다 · ESC 키로 닫기</div>' +
      '</div>';
    document.body.appendChild(overlay);

    input = overlay.querySelector('#searchInput');
    resultsEl = overlay.querySelector('#searchResults');

    btn.addEventListener('click', openSearch);
    overlay.querySelector('#searchClose').addEventListener('click', closeSearch);
    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) closeSearch(); });

    var debounce;
    input.addEventListener('input', function () {
      clearTimeout(debounce);
      debounce = setTimeout(function () { render(input.value); }, 110);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIdx + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(activeIdx - 1); }
      else if (e.key === 'Enter') {
        var nodes = resultsEl.querySelectorAll('.search-result');
        var target = activeIdx >= 0 ? nodes[activeIdx] : nodes[0];
        if (target) window.location.href = target.getAttribute('href');
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) closeSearch();
      // Ctrl/Cmd+K 로 검색 열기
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault(); openSearch();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUI);
  } else {
    buildUI();
  }
})();
