type Lang = 'en' | 'ru';
type ConsentValue = 'accepted' | 'declined';

interface ToastTexts {
    badge: string;
    askTitle: string;
    askText: string;
    accept: string;
    decline: string;
    statusBadge: string;
    confirmedTitle: string;
    confirmedText: string;
    declinedTitle: string;
    declinedText: string;
}

interface ToastOptions {
    lang?: Lang;
    askDuration?: number;
    feedbackDuration?: number;
}

class CookieToast {
    private static readonly CONSENT_KEY = 'evaCookieConsent';

    private static readonly TEXTS: Record<Lang, ToastTexts> = {
        en: {
            badge: 'SYSTEM NOTIFICATION',
            askTitle: 'We use Cookies',
            askText: 'Confirm Cookie usage to save your data and profile in your browser.',
            accept: 'Confirm and save',
            decline: 'Without Cookies',
            statusBadge: 'COOKIE STATUS',
            confirmedTitle: 'Confirmed',
            confirmedText: 'Cookies confirmed — profile data will be saved.',
            declinedTitle: 'Not confirmed',
            declinedText: 'Cookies declined.'
        },
        ru: {
            badge: 'СИСТЕМНОЕ УВЕДОМЛЕНИЕ',
            askTitle: 'Мы используем cookie',
            askText: 'Подтвердите использование cookie, чтобы сохранить ваши данные и профиль в браузере.',
            accept: 'Подтвердить и сохранить',
            decline: 'Без cookie',
            statusBadge: 'СТАТУС COOKIE',
            confirmedTitle: 'Подтверждено',
            confirmedText: 'Cookie подтверждены — данные профиля будут сохранены.',
            declinedTitle: 'Не подтверждено',
            declinedText: 'Cookie отклонены.'
        }
    };

    private static readonly ICON_ASK = '🍪';

    private static readonly ICON_OK = `
        <svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true">
            <circle cx="22" cy="22" r="17" fill="rgba(74, 222, 128, 0.14)" stroke="#4ade80" stroke-width="2" />
            <path d="M13 23L19.5 29.5L31.5 16" fill="none" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
            <path d="M13 23L19.5 29.5L31.5 16" fill="none" stroke="#ff5c77" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="4 4" />
        </svg>`;

    private static readonly ICON_SAD = `
        <svg viewBox="0 0 44 44" width="34" height="34" aria-hidden="true">
            <circle cx="22" cy="22" r="17" fill="#c67d43" stroke="#7c471e" stroke-width="2" />
            <circle cx="22" cy="22" r="13.5" fill="none" stroke="#fff3e0" stroke-width="1.6" stroke-dasharray="3 3" opacity="0.7" />
            <circle cx="16.5" cy="19" r="2" fill="#2b1608" />
            <circle cx="27.5" cy="19" r="2" fill="#2b1608" />
            <path d="M16 28.5Q22 23.5 28 28.5" fill="none" stroke="#2b1608" stroke-width="2.2" stroke-linecap="round" />
        </svg>`;

    private static readonly STYLES = `
        .ck-toast {
            position: fixed;
            right: 20px;
            bottom: 20px;
            z-index: 9999;
            display: flex;
            align-items: flex-start;
            gap: 12px;
            width: min(360px, calc(100vw - 32px));
            padding: 14px 16px 14px 20px;
            overflow: hidden;
            border-radius: 6px;
            background: linear-gradient(135deg, rgba(24, 34, 56, 0.96) 0%, rgba(11, 16, 30, 0.98) 100%);
            border: 1px solid rgba(102, 192, 244, 0.45);
            box-shadow: 0 14px 35px rgba(0, 0, 0, 0.75), 0 0 24px rgba(102, 192, 244, 0.16);
            backdrop-filter: blur(10px);
            font-family: Arial, sans-serif;
            color: #f2f8ff;
            transform: translateX(calc(100% + 40px));
            opacity: 0;
            pointer-events: none;
            transition: transform 0.35s ease, opacity 0.35s ease;
        }
        .ck-toast.ck-visible {
            transform: translateX(0);
            opacity: 1;
            pointer-events: auto;
        }
        .ck-toast::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 4px;
            height: 100%;
            background: linear-gradient(180deg, #7fd1ff, #38bdf8);
            transform-origin: bottom;
            pointer-events: none;
        }
        .ck-toast.ck-confirmed::before { background: linear-gradient(180deg, #86efac, #4ade80); }
        .ck-toast.ck-declined::before { background: linear-gradient(180deg, #fdba74, #fb923c); }
        .ck-toast.ck-running::before { animation: ckBar var(--ck-duration, 4000ms) linear forwards; }
        .ck-icon {
            flex-shrink: 0;
            width: 42px;
            height: 42px;
            border-radius: 4px;
            display: grid;
            place-items: center;
            font-size: 22px;
            background: radial-gradient(circle at 30% 30%, rgba(102, 192, 244, 0.28), rgba(16, 28, 48, 0.9));
            border: 1px solid rgba(102, 192, 244, 0.35);
        }
        .ck-content { flex: 1; min-width: 0; }
        .ck-badge { font-size: 10px; letter-spacing: 1.1px; font-weight: bold; color: #66c0f4; margin-bottom: 2px; }
        .ck-title { font-size: 14px; font-weight: bold; color: #f2f8ff; margin-bottom: 4px; }
        .ck-text { font-size: 12px; line-height: 1.4; color: #b8cae0; margin: 0 0 10px; }
        .ck-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .ck-btn {
            border: none;
            border-radius: 4px;
            padding: 6px 11px;
            font-size: 12px;
            font-weight: bold;
            cursor: pointer;
            transition: transform 0.15s ease, background-color 0.2s ease, color 0.2s ease;
        }
        .ck-btn:active { transform: scale(0.97); }
        .ck-btn--primary { background: linear-gradient(90deg, #47bfff 0%, #1a9fff 100%); color: #06101d; }
        .ck-btn--primary:hover { background: linear-gradient(90deg, #6ed0ff 0%, #38b0ff 100%); }
        .ck-btn--ghost { background: rgba(255, 255, 255, 0.08); color: #c8d8ec; border: 1px solid rgba(255, 255, 255, 0.14); }
        .ck-btn--ghost:hover { background: rgba(255, 255, 255, 0.14); color: #fff; }
        @keyframes ckBar { from { transform: scaleY(1); } to { transform: scaleY(0); } }
        @media (prefers-reduced-motion: reduce) {
            .ck-toast { transition: none; }
            .ck-toast.ck-running::before { animation: none; }
        }`;

    private readonly texts: ToastTexts;
    private readonly askDuration: number;
    private readonly feedbackDuration: number;
    private readonly root: HTMLDivElement;
    private readonly icon: HTMLDivElement;
    private readonly badge: HTMLDivElement;
    private readonly title: HTMLDivElement;
    private readonly text: HTMLParagraphElement;
    private readonly actions: HTMLDivElement;
    private hideTimer: number | undefined;
    private readonly acceptHandlers: Array<() => void> = [];
    private readonly declineHandlers: Array<() => void> = [];

    constructor(options: ToastOptions = {}) {
        this.texts = CookieToast.TEXTS[options.lang ?? 'en'];
        this.askDuration = options.askDuration ?? 4000;
        this.feedbackDuration = options.feedbackDuration ?? 1200;

        CookieToast.injectStyles();

        this.root = document.createElement('div');
        this.root.className = 'ck-toast';
        this.root.setAttribute('role', 'dialog');
        this.root.setAttribute('aria-live', 'polite');
        this.root.innerHTML = `
            <div class="ck-icon"></div>
            <div class="ck-content">
                <div class="ck-badge"></div>
                <div class="ck-title"></div>
                <p class="ck-text"></p>
                <div class="ck-actions">
                    <button type="button" class="ck-btn ck-btn--primary" data-ck="accept"></button>
                    <button type="button" class="ck-btn ck-btn--ghost" data-ck="decline"></button>
                </div>
            </div>`;
        document.body.appendChild(this.root);

        this.icon = this.query<HTMLDivElement>('.ck-icon');
        this.badge = this.query<HTMLDivElement>('.ck-badge');
        this.title = this.query<HTMLDivElement>('.ck-title');
        this.text = this.query<HTMLParagraphElement>('.ck-text');
        this.actions = this.query<HTMLDivElement>('.ck-actions');

        const acceptBtn = this.query<HTMLButtonElement>('[data-ck="accept"]');
        const declineBtn = this.query<HTMLButtonElement>('[data-ck="decline"]');
        acceptBtn.textContent = this.texts.accept;
        declineBtn.textContent = this.texts.decline;
        acceptBtn.addEventListener('click', () => this.acceptHandlers.forEach(handler => handler()));
        declineBtn.addEventListener('click', () => this.declineHandlers.forEach(handler => handler()));
    }

    static getConsent(): ConsentValue | null {
        try {
            const value = localStorage.getItem(CookieToast.CONSENT_KEY);
            return value === 'accepted' || value === 'declined' ? value : null;
        } catch {
            return null;
        }
    }

    static setConsent(value: ConsentValue): void {
        try {
            localStorage.setItem(CookieToast.CONSENT_KEY, value);
        } catch {
            return;
        }
        if (value === 'accepted') {
            const maxAge = 30 * 24 * 60 * 60;
            document.cookie = `${CookieToast.CONSENT_KEY}=${encodeURIComponent(JSON.stringify(value))}; max-age=${maxAge}; path=/; SameSite=Lax`;
        }
    }

    static autoStart(lang: Lang = 'ru'): void {
        if (CookieToast.getConsent() !== null) return;
        const toast = new CookieToast({ lang });
        toast.onAccept(() => {
            CookieToast.setConsent('accepted');
            toast.confirmed();
        });
        toast.onDecline(() => {
            CookieToast.setConsent('declined');
            toast.declined();
        });
        window.addEventListener('load', () => window.setTimeout(() => toast.ask(), 500));
    }

    onAccept(handler: () => void): void {
        this.acceptHandlers.push(handler);
    }

    onDecline(handler: () => void): void {
        this.declineHandlers.push(handler);
    }

    ask(): void {
        this.reset();
        this.root.classList.remove('ck-visible');
        void this.root.offsetWidth;
        this.root.classList.add('ck-visible');
        this.startTimer(this.askDuration);
    }

    confirmed(message?: string): void {
        this.showResult('ck-confirmed', 'ck-declined', CookieToast.ICON_OK, this.texts.confirmedTitle, message ?? this.texts.confirmedText);
    }

    declined(message?: string): void {
        this.showResult('ck-declined', 'ck-confirmed', CookieToast.ICON_SAD, this.texts.declinedTitle, message ?? this.texts.declinedText);
    }

    hide(): void {
        window.clearTimeout(this.hideTimer);
        this.root.classList.remove('ck-visible', 'ck-running', 'ck-confirmed', 'ck-declined');
    }

    private showResult(add: string, remove: string, icon: string, title: string, message: string): void {
        this.root.classList.remove(remove);
        this.root.classList.add(add, 'ck-visible');
        this.icon.innerHTML = icon;
        this.badge.textContent = this.texts.statusBadge;
        this.title.textContent = title;
        this.text.textContent = message;
        this.actions.style.display = 'none';
        this.startTimer(this.feedbackDuration);
    }

    private reset(): void {
        window.clearTimeout(this.hideTimer);
        this.root.classList.remove('ck-confirmed', 'ck-declined', 'ck-running');
        this.root.style.removeProperty('--ck-duration');
        this.icon.textContent = CookieToast.ICON_ASK;
        this.badge.textContent = this.texts.badge;
        this.title.textContent = this.texts.askTitle;
        this.text.textContent = this.texts.askText;
        this.actions.style.display = 'flex';
    }

    private startTimer(duration: number): void {
        window.clearTimeout(this.hideTimer);
        this.root.classList.remove('ck-running');
        this.root.style.setProperty('--ck-duration', `${duration}ms`);
        void this.root.offsetWidth;
        this.root.classList.add('ck-running');
        this.hideTimer = window.setTimeout(() => this.hide(), duration);
    }

    private query<T extends HTMLElement>(selector: string): T {
        const element = this.root.querySelector<T>(selector);
        if (!element) throw new Error(`CookieToast: не найден элемент ${selector}`);
        return element;
    }

    private static injectStyles(): void {
        if (document.getElementById('ckStyles')) return;
        const style = document.createElement('style');
        style.id = 'ckStyles';
        style.textContent = CookieToast.STYLES;
        document.head.appendChild(style);
    }
}