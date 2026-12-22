(() => {
    const KEY = 'evaTheme';
    const THEMES = ['dark', 'navy', 'light', 'autumn', 'spring', 'summer'];
    const PARTICLE_MAP = {
        autumn: {
            items: ['🍂', '🍁', '🍃'],
            count: 18
        },
        spring: {
            items: ['🌸', ' petals', '🌷'],
            count: 16
        },
        summer: {
            items: ['✨', '☀️', '🌼'],
            count: 14
        }
    };

    PARTICLE_MAP.spring.items = ['🌸', '🌺', '🌷'];

    function get() {
        try {
            const v = localStorage.getItem(KEY);
            if (THEMES.includes(v)) {
                return v;
            } else {
                return 'dark';
            }
        } catch {
            return 'dark';
        }
    }

    function clearParticles() {
        const old = document.getElementById('evaThemeParticles');
        if (old) {
            old.remove();
        }
    }

    function renderParticles(theme) {
        clearParticles();
        const cfg = PARTICLE_MAP[theme];
        if (!cfg) {
            return;
        }
        if (!document.body) {
            document.addEventListener('DOMContentLoaded', () => {
                renderParticles(theme);
            }, { once: true });
            return;
        }

        const wrap = document.createElement('div');
        wrap.id = 'evaThemeParticles';
        wrap.className = 'eva-particles';
        wrap.setAttribute('aria-hidden', 'true');

        for (let i = 0; i < cfg.count; i++) {
            const el = document.createElement('span');
            el.className = 'eva-particle eva-particle--' + theme;
            el.textContent = cfg.items[i % cfg.items.length];
            el.style.left = Math.random() * 100 + '%';
            el.style.fontSize = (14 + Math.random() * 14) + 'px';
            el.style.animationDuration = (7 + Math.random() * 8) + 's';
            el.style.animationDelay = (-Math.random() * 12) + 's';
            el.style.opacity = String(0.55 + Math.random() * 0.4);
            wrap.appendChild(el);
        }

        document.body.appendChild(wrap);
    }

    function apply(theme) {
        const next = THEMES.includes(theme) ? theme : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        renderParticles(next);
    }

    function set(theme) {
        try {
            localStorage.setItem(KEY, theme);
        } catch {}
        apply(theme);
    }

    apply(get());
    window.EvaTheme = { get, set, apply, THEMES };
})();