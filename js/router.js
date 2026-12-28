/* ==========================================================================
   SOLSTICE TRAVELS — Hybrid SPA Router
   Uses clean History API paths locally (/, /package, /hotels, /services,
   /booking, /chatbot, /payment, /admin) and automatic Hash Routing (#/...)
   on GitHub Pages (*.github.io) so refreshes never 404.
   ========================================================================== */

(function () {
  const routes = {};
  let currentPath = '/';
  const useHash = window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:';

  function normalize(path) {
    if (!path) return '/';
    const clean = path.split('?')[0].replace(/^#/, '').replace(/\/+$/, '');
    return clean === '' ? '/' : clean;
  }

  function register(path, handler) {
    routes[normalize(path)] = handler;
  }

  function getInitialPath() {
    if (useHash) {
      return normalize(window.location.hash || '/');
    }
    return normalize(window.location.pathname || '/');
  }

  function navigate(path, opts = {}) {
    const target = normalize(path);
    currentPath = target;

    // Hide floating chat button on dedicated studio & admin views
    document.body.classList.toggle('route-admin', target === '/admin');
    document.body.classList.toggle('route-chatbot', target === '/chatbot');

    if (useHash) {
      const nextHash = '#' + (target === '/' ? '/' : target);
      if (!opts.replace && window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      } else if (opts.replace && window.location.hash !== nextHash) {
        window.history.replaceState({ path: target }, '', nextHash);
      }
    } else {
      if (!opts.replace && window.location.pathname !== target) {
        window.history.pushState({ path: target }, '', target);
      } else if (opts.replace) {
        window.history.replaceState({ path: target }, '', target);
      }
    }

    // Update active nav links
    document.querySelectorAll('[data-route]').forEach((el) => {
      const r = normalize(el.getAttribute('data-route'));
      el.classList.toggle('active', r === target && el.classList.contains('nav-link'));
    });

    // Close mobile menu on navigate
    const mobileNav = document.getElementById('mobile-nav');
    if (mobileNav) mobileNav.classList.remove('open');

    const handler = routes[target] || routes['/'];
    if (handler) {
      const root = document.getElementById('app-root');
      root.style.animation = 'none';
      void root.offsetHeight;
      root.style.animation = '';
      handler(opts.params || {});
    }

    if (!opts.preserveScroll) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function start() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[data-route]');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate(link.getAttribute('data-route') || link.getAttribute('href'));
    });

    if (useHash) {
      window.addEventListener('hashchange', () => {
        navigate(window.location.hash || '/', { replace: true });
      });
    } else {
      window.addEventListener('popstate', () => {
        navigate(window.location.pathname, { replace: true });
      });
    }

    navigate(getInitialPath(), { replace: true });
  }

  window.SolsticeRouter = {
    register,
    navigate,
    start,
    getCurrentPath: () => currentPath
  };
})();
