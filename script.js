(() => {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isFinePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------------------------------------------------------
     Tema claro / escuro
     - o <head> já aplica o tema salvo (ou o do sistema) antes de pintar
     - a chave troca, salva e anima com um círculo saindo do botão
  --------------------------------------------------------- */
  const themeToggle = document.getElementById("themeToggle");
  const metaTheme = document.getElementById("metaTheme");

  const currentTheme = () => (root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  const syncThemeUI = () => {
    const t = currentTheme();
    if (metaTheme) metaTheme.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    if (themeToggle) {
      themeToggle.setAttribute("aria-checked", String(t === "dark"));
      themeToggle.setAttribute("title", t === "dark" ? tLang("Mudar para o modo claro", "Switch to light mode") : tLang("Mudar para o modo escuro", "Switch to dark mode"));
    }
  };

  const applyTheme = (t, save) => {
    if (save) {
      delete root.dataset.skin;
      try { localStorage.removeItem('portfolioSkin'); } catch {}
    }
    root.setAttribute("data-theme", t);
    if (save) {
      try { localStorage.setItem("theme", t); } catch (e) { /* modo privado */ }
    }
    syncThemeUI();
  };

  syncThemeUI();

  let previousTheme = currentTheme();
  document.addEventListener('portfolio-skin', ({detail}) => {
    if (!root.dataset.skin) previousTheme = currentTheme();
    if (detail === 'reset') {
      delete root.dataset.skin;
      let saved;
      try {
        localStorage.removeItem('portfolioSkin');
        saved = localStorage.getItem('theme');
      } catch { saved = previousTheme; }
      applyTheme(saved || (systemDark.matches ? 'dark' : 'light'), false);
    } else {
      root.dataset.skin = detail;
      try { localStorage.setItem('portfolioSkin',detail); } catch {}
      applyTheme('dark',false);
    }
  });

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";

      if (!document.startViewTransition || prefersReducedMotion) {
        applyTheme(next, true);
        return;
      }

      const r = themeToggle.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

      const vt = document.startViewTransition(() => applyTheme(next, true));
      vt.ready.then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: "cubic-bezier(0.16, 0.8, 0.24, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(() => {});
    });
  }

  // Se a pessoa nunca escolheu, acompanha o tema do sistema
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const followSystem = (e) => {
    if (root.dataset.skin) return;
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (err) {}
    if (saved !== "light" && saved !== "dark") applyTheme(e.matches ? "dark" : "light", false);
  };
  if (systemDark.addEventListener) systemDark.addEventListener("change", followSystem);

  /* ---------------------------------------------------------
     Ano no rodapé
  --------------------------------------------------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------
     Página carregada (entrada da nav)
  --------------------------------------------------------- */
  document.querySelectorAll('.portrait-img, .about-photo img, .window-shot img').forEach(img => {
    if (img.complete) return;
    const frame = img.parentElement;
    frame.classList.add('loading-image');
    frame.setAttribute('aria-busy', 'true');
    const finish = () => {
      frame.classList.remove('loading-image');
      frame.removeAttribute('aria-busy');
    };
    img.addEventListener('load', finish, {once:true});
    img.addEventListener('error', finish, {once:true});
  });
  document.body.classList.add('loaded');
  root.classList.remove('starting');
  document.querySelectorAll('.hero [data-reveal]').forEach(el => el.classList.add('is-visible'));

  /* ---------------------------------------------------------
     Nav com fundo ao rolar + barra de progresso
  --------------------------------------------------------- */
  const navWrap = document.getElementById("navWrap");
  const progressBar = document.getElementById("scrollProgress");

  const onScroll = () => {
    const y = window.scrollY;
    navWrap.classList.toggle("is-scrolled", y > 24);
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    progressBar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------------------------------------------------
     Nav: vidro com refração nas bordas (estilo Liquid Glass)
     Só o Chromium aceita filtro SVG em backdrop-filter; nos outros
     navegadores fica o vidro simples definido no CSS.
  --------------------------------------------------------- */
  const glassNav = document.querySelector(".nav");
  const glassMap = document.getElementById("liquidGlassMap");
  const isChromium = !!(navigator.userAgentData &&
    navigator.userAgentData.brands.some((b) => b.brand === "Chromium"));

  if (glassNav && glassMap && isChromium) {
    const buildGlassMap = () => {
      const w = Math.round(glassNav.offsetWidth);
      const h = Math.round(glassNav.offsetHeight);
      if (!w || !h) return;
      const r = h / 2;
      const edge = Math.min(14, h * 0.28);
      // vermelho = deslocamento X, azul = deslocamento Y, cinza 50% no miolo = sem distorção
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <defs>
          <linearGradient id="gx" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="#f00"/></linearGradient>
          <linearGradient id="gy" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="#00f"/></linearGradient>
        </defs>
        <rect width="${w}" height="${h}" fill="#000"/>
        <rect width="${w}" height="${h}" rx="${r}" fill="url(#gx)"/>
        <rect width="${w}" height="${h}" rx="${r}" fill="url(#gy)" style="mix-blend-mode:difference"/>
        <rect x="${edge}" y="${edge}" width="${w - edge * 2}" height="${h - edge * 2}" rx="${r - edge}" fill="hsl(0 0% 50% / 0.95)" style="filter:blur(${edge / 2}px)"/>
      </svg>`;
      glassMap.setAttribute("width", w);
      glassMap.setAttribute("height", h);
      glassMap.setAttribute("href", "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg));
    };
    buildGlassMap();
    document.documentElement.classList.add("has-liquid-glass");
    new ResizeObserver(buildGlassMap).observe(glassNav);
  }

  /* ---------------------------------------------------------
     Menu mobile
  --------------------------------------------------------- */
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  const setMenu = (open) => {
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? tLang('Fechar menu','Close menu') : tLang('Abrir menu','Open menu'));
    mobileMenu.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  navToggle.addEventListener("click", () => {
    setMenu(navToggle.getAttribute("aria-expanded") !== "true");
  });
  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------------------------------------------------------
     Pílula da nav: indicador deslizante (ativo + hover)
  --------------------------------------------------------- */
  const navPill = document.getElementById("navPill");
  const indicator = navPill ? navPill.querySelector(".nav-indicator") : null;
  const navLinks = navPill ? Array.from(navPill.querySelectorAll("a")) : [];
  let activeLink = null;

  const moveIndicator = (link) => {
    if (!indicator) return;
    if (!link || !link.offsetWidth) { indicator.style.opacity = "0"; return; }
    indicator.style.opacity = "1";
    indicator.style.width = link.offsetWidth + "px";
    indicator.style.transform = `translateX(${link.offsetLeft}px)`;
  };

  navLinks.forEach((a) => {
    a.addEventListener("mouseenter", () => moveIndicator(a));
    a.addEventListener("focus", () => moveIndicator(a));
  });
  if (navPill) navPill.addEventListener("mouseleave", () => moveIndicator(activeLink));
  window.addEventListener("resize", () => moveIndicator(activeLink));
  document.fonts?.addEventListener("loadingdone", () => moveIndicator(activeLink));

  /* ---------------------------------------------------------
     Seção atual → link da nav + pontos laterais (00 … 06)
  --------------------------------------------------------- */
  const sdNum = document.getElementById("sdNum");
  const dotLinks = Array.from(document.querySelectorAll("#sdList a"));
  const sections = dotLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const setCurrent = (index) => {
    const id = sections[index] ? "#" + sections[index].id : null;

    dotLinks.forEach((a, i) => {
      a.classList.toggle("is-active", i === index);
      if (i === index) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    if (sdNum) sdNum.textContent = String(index).padStart(2, "0");   // 00 = início; 01–06 = número da seção

    activeLink = navLinks.find((a) => a.getAttribute("href") === id) || null;
    navLinks.forEach((a) => a.classList.toggle("is-active", a === activeLink));
    moveIndicator(activeLink);
  };

  if (sections.length) {
    const sectionIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(sections.indexOf(entry.target));
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => sectionIO.observe(s));
    setCurrent(0);
  }

  /* ---------------------------------------------------------
     Serviços: acordeão (um aberto por vez)
  --------------------------------------------------------- */
  const services = Array.from(document.querySelectorAll(".service"));
  services.forEach((item) => {
    const btn = item.querySelector(".service-head");
    btn.addEventListener("click", () => {
      const willOpen = !item.classList.contains("is-open");
      services.forEach((other) => {
        other.classList.remove("is-open");
        other.querySelector(".service-head").setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------------------------------------------------------
     Scroll reveal com stagger por seção
  --------------------------------------------------------- */
  const revealEls = document.querySelectorAll("[data-reveal]:not(.is-visible)");

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const groups = new Map();
    revealEls.forEach((el) => {
      const section = el.closest("section") || document.body;
      if (!groups.has(section)) groups.set(section, []);
      groups.get(section).push(el);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const siblings = groups.get(el.closest("section") || document.body) || [el];
          const delay = Math.min(siblings.indexOf(el), 7) * 80;
          setTimeout(() => el.classList.add("is-visible"), delay);
          io.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------
     Contadores numéricos
  --------------------------------------------------------- */
  const animateCounter = (el) => {
    const target = parseInt(el.dataset.counter, 10);
    if (Number.isNaN(target)) return;
    if (prefersReducedMotion) { el.textContent = target; return; }
    // anos (ex.: 2022) contam só os últimos passos
    const from = target > 100 ? target - 24 : 0;
    const duration = 1000;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (target - from) * eased);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const counterIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );
  document.querySelectorAll("[data-counter]").forEach((el) => counterIO.observe(el));

  /* ---------------------------------------------------------
     Janela de código: abas SQL / Python, digitação com realce
  --------------------------------------------------------- */
  const typeCodeEl = document.getElementById("typeCode");
  const codeWindow = document.querySelector(".code-window");

  if (typeCodeEl && codeWindow) {
    const SNIPPETS = {
      sql: {
        code: [
          tLang("SELECT nome, foco", "SELECT name, focus"),
          tLang("FROM candidato", "FROM candidate"),
          "WHERE stack IN ('Python','SQL','Power BI')",
          tLang("  AND objetivo = 'estágio em dados';", "  AND goal = 'data internship';"),
        ].join("\n"),
        keywords: ["SELECT", "FROM", "WHERE", "IN", "AND", "GROUP", "BY", "ORDER", "JOIN"],
        bars: [38, 62, 48, 81, 57, 94, 70],
        time: "0,04 s",
      },
      py: {
        code: [
          "import pandas as pd",
          "",
          "df = pd.read_csv('vendas.csv')",
          "kpi = df.groupby('mes')['receita'].sum()",
          tLang("print(kpi.tail(3))  # últimos 3 meses", "print(kpi.tail(3))  # last 3 months"),
        ].join("\n"),
        keywords: ["import", "as", "from", "def", "return", "for", "in", "if"],
        bars: [52, 44, 66, 58, 77, 93, 71],
        time: "0,31 s",
      },
    };

    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const TOKEN = /('[^'\n]*'?|"[^"\n]*"?)|(#[^\n]*|--[^\n]*)|\b(\d+(?:\.\d+)?)\b|([A-Za-zÀ-ú_]+)(?=\()|([A-Za-zÀ-ú_]+)/g;

    const highlight = (src, keywords) => {
      let out = "";
      let last = 0;
      src.replace(TOKEN, (m, str, com, num, fn, word, idx) => {
        out += esc(src.slice(last, idx));
        last = idx + m.length;
        if (str) out += `<span class="str">${esc(str)}</span>`;
        else if (com) out += `<span class="com">${esc(com)}</span>`;
        else if (num) out += `<span class="num">${num}</span>`;
        else if (fn) out += `<span class="fn">${esc(fn)}</span>`;
        else if (keywords.includes(word)) out += `<span class="kw">${word}</span>`;
        else out += esc(word);
        return m;
      });
      return out + esc(src.slice(last));
    };

    const cursor = '<span class="cursor-blink"></span>';
    const tabs = Array.from(codeWindow.querySelectorAll(".code-tab"));
    const bars = Array.from(codeWindow.querySelectorAll(".code-chart .bar"));
    const statusWrap = codeWindow.querySelector(".code-status");
    const statusEl = document.getElementById("codeStatus");
    const linesEl = document.getElementById("codeLines");
    const timeEl = document.getElementById("codeTime");
    let timer = 0;
    let runId = 0;

    const setBusy = (busy) => {
      if (statusWrap) statusWrap.classList.toggle("is-busy", busy);
      if (statusEl) statusEl.textContent = busy ? tLang("executando", "running") : tLang("pronto", "ready");
    };

    const run = (key) => {
      const s = SNIPPETS[key];
      const id = ++runId;
      clearTimeout(timer);
      bars.forEach((b, i) => b.style.setProperty("--h", s.bars[i] + "%"));
      if (linesEl) linesEl.textContent = s.code.split("\n").length + tLang(" linhas", " lines");
      if (timeEl) timeEl.textContent = s.time;

      if (prefersReducedMotion) {
        typeCodeEl.innerHTML = highlight(s.code, s.keywords) + cursor;
        return;
      }
      setBusy(true);
      let i = 0;
      const tick = () => {
        if (id !== runId) return;
        i++;
        typeCodeEl.innerHTML = highlight(s.code.slice(0, i), s.keywords) + cursor;
        if (i < s.code.length) {
          const pause = s.code[i - 1] === "\n" ? 160 : 16 + Math.random() * 24;
          timer = setTimeout(tick, pause);
        } else {
          setBusy(false);
        }
      };
      tick();
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        if (tab.classList.contains("is-active")) return;
        tabs.forEach((t) => {
          const on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", String(on));
        });
        run(tab.dataset.tab);
      });
    });

    const codeIO = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { run("sql"); codeIO.unobserve(entry.target); }
        });
      },
      { threshold: 0.4 }
    );
    codeIO.observe(codeWindow);
  }

  /* ---------------------------------------------------------
     Hero: cartões e anel acompanham levemente o cursor (parallax)
  --------------------------------------------------------- */
  const heroStage = document.getElementById("heroStage");
  if (heroStage && isFinePointer && !prefersReducedMotion) {
    const hero = document.getElementById("top");
    let raf = 0;
    hero.addEventListener("mousemove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = hero.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width) * 2 - 1;
        const my = ((e.clientY - r.top) / r.height) * 2 - 1;
        heroStage.style.setProperty("--mx", mx.toFixed(3));
        heroStage.style.setProperty("--my", my.toFixed(3));
      });
    });
    hero.addEventListener("mouseleave", () => {
      heroStage.style.setProperty("--mx", "0");
      heroStage.style.setProperty("--my", "0");
    });
  }

  /* ---------------------------------------------------------
     Hero: anel 3D girando em volta da foto
     Os cartões nascem dos dados abaixo. Cada um fica na camada de trás
     (.ring--back, atrás da foto) ou da frente (.ring--front) conforme o
     ângulo atual, e vira 180° quando está de costas para o leitor, então
     o texto nunca aparece espelhado.
  --------------------------------------------------------- */
  const portraitEl = document.querySelector(".portrait");
  const planeBack = document.querySelector(".ring--back .ring-plane");
  const planeFront = document.querySelector(".ring--front .ring-plane");
  const heroEl = document.getElementById("top");

  if (portraitEl && planeBack && planeFront && heroEl && heroStage) {
    const RING_SKILLS = [
      { n: "Python",        s: "Pandas, NumPy",  c: "lime",   i: "terminal" },
      { n: "SQL",           s: "JOIN, GROUP BY", c: "violet", i: "database" },
      { n: "Power BI",      s: tLang("KPIs e DAX", "KPIs and DAX"),     c: "peach",  i: "bars" },
      { n: "Excel",         s: tLang("Planilhas", "Spreadsheets"),      c: "green",  i: "table" },
      { n: "Node.js",       s: "Back-end",       c: "green",  i: "hexagon" },
      { n: "JavaScript",    s: "ES6+",           c: "peach",  i: "braces" },
      { n: "HTML/CSS",      s: "Layouts",        c: "blue",   i: "tags" },
      { n: "Git/GitHub",    s: tLang("Versionamento", "Version control"),  c: "violet", i: "branch" },
      { n: "APIs",          s: "Twilio, OpenAI", c: "blue",   i: "link" },
      { n: "SQLite",        s: tLang("Banco local", "Local database"),    c: "lime",   i: "file" },
      { n: "PostgreSQL",    s: tLang("Relacional", "Relational"),     c: "blue",   i: "server" },
      { n: "Express",       s: tLang("Rotas e API", "Routes and API"),    c: "peach",  i: "route" },
      { n: "TypeScript",    s: tLang("Tipagem", "Typing"),        c: "blue",   i: "type" },
      { n: "React",         s: "Interfaces",     c: "violet", i: "layers" },
      { n: "Stripe",        s: tLang("Pagamentos", "Payments"),     c: "violet", i: "card" },
      { n: tLang("Google Agenda", "Google Calendar"), s: tLang("Agendamentos", "Appointments"),   c: "lime",   i: "calendar" },
    ];
    const RING_ICONS = {
      terminal: '<path d="M4 17l6-5-6-5M12 19h8"/>',
      database: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
      bars: '<path d="M5 20V12M12 20V5M19 20v-9"/>',
      table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
      hexagon: '<path d="M12 2.5l8.5 4.9v9.2L12 21.5l-8.5-4.9V7.4z"/>',
      braces: '<path d="M8 4c-2 0-3 1-3 3v2c0 1.2-1 2.3-2 3 1 .7 2 1.8 2 3v2c0 2 1 3 3 3M16 4c2 0 3 1 3 3v2c0 1.2 1 2.3 2 3-1 .7-2 1.8-2 3v2c0 2-1 3-3 3"/>',
      tags: '<path d="M9 8l-4 4 4 4M15 8l4 4-4 4M13.5 6l-3 12"/>',
      branch: '<circle cx="6" cy="5.5" r="2.2"/><circle cx="6" cy="18.5" r="2.2"/><circle cx="18" cy="9" r="2.2"/><path d="M6 7.7v8.6M18 11.2c0 4-6 3.5-10.5 6"/>',
      link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
      file: '<path d="M6 3h8l4 4v14H6zM14 3v4h4"/>',
      server: '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
      route: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      type: '<path d="M5 6h14M12 6v13M9 19h6"/>',
      layers: '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
      card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    };
    const DECOS = ["moon", "term", "peak", "sun"];
    const DECO_HTML = {
      term: '<code>&gt; SELECT insight;</code><span class="oc-bars"><i style="--h:40%"></i><i style="--h:70%"></i><i style="--h:52%"></i><i style="--h:92%"></i></span>',
    };

    const RAD = Math.PI / 180;
    const SECONDS_PER_TURN = 48;
    const SWAP_DEPTH = -0.97;   // troca a skill do cartão quando ele está bem lá atrás
    const slots = [];
    let count = 0;
    let radius = 270;
    let spin = 0;
    let nextSkill = 0;

    const fillSkill = (slot, skill) => {
      slot.skill = skill;
      slot.el.innerHTML =
        `<span class="oc-icon oc-icon--${skill.c}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${RING_ICONS[skill.i]}</svg></span>` +
        `<span><b>${skill.n}</b><small>${skill.s}</small></span>`;
    };

    // próxima skill da lista que ainda não está em nenhum cartão
    const nextFreeSkill = () => {
      const shown = new Set(slots.map((s) => s.skill && s.skill.n));
      for (let k = 0; k < RING_SKILLS.length; k++) {
        const skill = RING_SKILLS[nextSkill % RING_SKILLS.length];
        nextSkill++;
        if (!shown.has(skill.n)) return skill;
      }
      return RING_SKILLS[0];
    };

    // quantos cartões cabem sem um entrar no outro: a corda entre dois vizinhos
    // precisa ser maior que a largura do cartão (156px, 0.78x no celular)
    const CARD_W = 156;
    const ringCount = () => {
      const small = window.innerWidth < 700;
      const w = CARD_W * (small ? 0.78 : 1) * 1.05;
      const fit = Math.floor(Math.PI / Math.asin(Math.min(1, w / (2 * radius))));
      return Math.max(6, Math.min(small ? 8 : 14, fit));
    };

    const build = (n) => {
      slots.forEach((s) => s.el.remove());
      slots.length = 0;
      count = n;
      nextSkill = 0;
      const decoCount = 0;                 // só cartões de skills, sem painéis decorativos
      const decoAt = new Set();
      for (let d = 0; d < decoCount; d++) decoAt.add(Math.round(((d + 0.5) * n) / decoCount) % n);

      let decoIdx = 0;
      for (let i = 0; i < n; i++) {
        const el = document.createElement("div");
        const slot = { el, a: (i * 360) / n, y: 0, front: null, swapped: false, skill: null };
        const wave = Math.sin(i * 2.4) * 8;
        if (decoAt.has(i)) {
          const type = DECOS[decoIdx++ % DECOS.length];
          el.className = `panel panel--${type}`;
          if (DECO_HTML[type]) el.innerHTML = DECO_HTML[type];
          slot.y = (i % 2 ? 18 : -22) + wave;
        } else {
          el.className = "panel panel--card";
          slot.y = wave * 0.65;
          fillSkill(slot, nextFreeSkill());
        }
        slots.push(slot);
      }
    };

    const readRadius = () => {
      radius = parseFloat(getComputedStyle(portraitEl).getPropertyValue("--R")) || 270;
    };

    const render = () => {
      const sway = parseFloat(getComputedStyle(portraitEl).getPropertyValue("--sway")) || 0;
      const tilt = sway;                   // mesmo giro que o CSS aplica no plano
      for (const s of slots) {
        const a = s.a + spin;
        const c = Math.cos((a + tilt) * RAD);
        const front = c > 0;
        if (front !== s.front) {
          s.front = front;
          (front ? planeFront : planeBack).appendChild(s.el);
          s.el.classList.toggle("is-back", !front);
        }
        s.el.style.transform =
          `translateY(${s.y.toFixed(1)}px) rotateY(${a.toFixed(2)}deg) translateZ(${radius}px)` + (front ? "" : " rotateY(180deg)");
        s.el.style.opacity = front ? "1" : (0.4 + 0.6 * (1 + c)).toFixed(3);

        if (s.skill) {
          if (c < SWAP_DEPTH && !s.swapped) {
            s.swapped = true;
            fillSkill(s, nextFreeSkill());
          } else if (c > -0.6) {
            s.swapped = false;
          }
        }
      }
    };

    // laço de animação: só roda com o hero na tela e a aba visível
    let raf = 0;
    let last = 0;
    let running = false;
    let speed = 1;
    const targetSpeed = 1;
    let inView = true;

    const tick = (t) => {
      if (!running) return;
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      speed += (targetSpeed - speed) * Math.min(1, dt * 6);
      spin = (spin + (360 / SECONDS_PER_TURN) * speed * dt) % 360;
      render();
      raf = requestAnimationFrame(tick);
    };
    const sync = () => {
      const shouldRun = inView && !document.hidden && !prefersReducedMotion;
      if (shouldRun && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    readRadius();
    build(ringCount());
    render();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(heroEl);
    }
    document.addEventListener("visibilitychange", sync);

    let resizeRaf = 0;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        readRadius();
        const n = ringCount();
        if (n !== count) build(n);
        render();
      });
    });
    sync();
  }

  /* ---------------------------------------------------------
     Bolha "Abrir ↗" seguindo o cursor sobre as janelas dos projetos
  --------------------------------------------------------- */
  const chip = document.getElementById("cursorChip");
  if (chip && isFinePointer) {
    let cx = 0, cy = 0, tx = 0, ty = 0, rafChip = 0;
    const loop = () => {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      chip.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) rafChip = requestAnimationFrame(loop);
      else rafChip = 0;
    };
    const follow = (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!chip.classList.contains("is-on")) { cx = tx; cy = ty; }
      if (!rafChip) rafChip = requestAnimationFrame(loop);
    };
    document.querySelectorAll(".window").forEach((w) => {
      w.addEventListener("mouseenter", (e) => { follow(e); chip.classList.add("is-on"); });
      w.addEventListener("mousemove", follow);
      w.addEventListener("mouseleave", () => chip.classList.remove("is-on"));
    });
  } else if (chip) {
    chip.remove();
  }

  /* ---------------------------------------------------------
     Botões magnéticos (leve atração ao cursor)
  --------------------------------------------------------- */
  if (isFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        btn.style.transform = `translate(${x * 0.14}px, ${y * 0.28}px)`;
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  }
})();
