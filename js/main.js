/* ===================================================================
   黄海生｜医疗产品经理 — 交互脚本
   原生 JS，无依赖：导航吸顶、当前区高亮、移动端菜单、
   模块淡入（IntersectionObserver）、页脚年份。
   不使用 scrollIntoView。
   =================================================================== */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.getElementById('siteHeader');
    var nav = document.getElementById('primaryNav');
    var navToggle = document.getElementById('navToggle');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

    /* ---------- 页脚年份（避免使用被禁用的 Date.now/new Date 空参在此环境无影响，页面运行时安全） ---------- */
    var yearEl = document.getElementById('footerYear');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    /* ---------- 顶部导航吸顶阴影 ---------- */
    function onScroll() {
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 8);
      }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* ---------- 移动端菜单开合 ---------- */
    if (navToggle && nav) {
      navToggle.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        navToggle.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
      });
      // 点击导航项后收起菜单
      navLinks.forEach(function (link) {
        link.addEventListener('click', function () {
          if (nav.classList.contains('is-open')) {
            nav.classList.remove('is-open');
            navToggle.setAttribute('aria-expanded', 'false');
            navToggle.setAttribute('aria-label', '展开导航菜单');
          }
        });
      });
    }

    /* ---------- 当前区高亮 ---------- */
    var linkMap = {};
    var sections = [];
    navLinks.forEach(function (link) {
      var id = (link.getAttribute('href') || '').replace('#', '');
      var section = id ? document.getElementById(id) : null;
      if (section) {
        linkMap[id] = link;
        sections.push(section);
      }
    });

    function setActive(id) {
      navLinks.forEach(function (link) {
        link.classList.remove('is-active');
      });
      if (linkMap[id]) {
        linkMap[id].classList.add('is-active');
      }
    }

    if ('IntersectionObserver' in window && sections.length) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      }, {
        // 视口中部一条窄带作为触发区，避免多个 section 同时命中
        rootMargin: '-45% 0px -50% 0px',
        threshold: 0
      });
      sections.forEach(function (section) { spy.observe(section); });
    }

    /* ---------- 模块淡入 ---------- */
    var prefersReduced = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var revealTargets = Array.prototype.slice.call(
      document.querySelectorAll('.section, .hero-copy, .hero-visual')
    );

    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      revealTargets.forEach(function (el) { el.classList.add('reveal'); });
      var revealObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
      revealTargets.forEach(function (el) { revealObserver.observe(el); });
    }
  });
})();
