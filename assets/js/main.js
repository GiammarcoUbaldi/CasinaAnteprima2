// La Cucina: si passa da Menu a Vini e Spumanti; all'apertura si vede il Menu
const switcher = document.querySelector('.switch');
if (switcher) {
    const tabs = [...switcher.querySelectorAll('button')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
    const show = (index) => tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
        panels[i].hidden = i !== index;
    });
    switcher.setAttribute('role', 'tablist');
    tabs.forEach((tab, i) => {
        tab.setAttribute('role', 'tab');
        panels[i].setAttribute('role', 'tabpanel');
        panels[i].setAttribute('aria-labelledby', tab.id);
        tab.addEventListener('click', () => {
            show(i);
            history.replaceState(null, '', '#' + panels[i].id);
        });
        tab.addEventListener('keydown', (event) => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            const other = tabs[(i + 1) % tabs.length];
            other.click();
            other.focus();
        });
    });
    switcher.hidden = false;
    // un link che finisce con #vini apre direttamente i vini
    show(location.hash === '#vini' ? 1 : 0);
}

// Banner: scorrendo diventa una barra a tutta larghezza; compare mentre si scorre, poi si nasconde
const header = document.querySelector('.header');
if (header) {
    const burger = header.querySelector('.burger');
    let timer;
    const hideLater = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            // resta se la si sta usando (mouse sopra, tastiera o menu aperto)
            if (burger.open || header.querySelector('.navbar:hover, .navbar :focus-visible')) return hideLater();
            header.classList.add('is-hidden');
        }, 1500);
    };
    const update = () => {
        const limit = header.classList.contains('is-stuck') ? parseFloat(header.style.height) : header.offsetHeight;
        if (window.scrollY > limit) {
            if (!header.classList.contains('is-stuck')) {
                header.style.height = header.offsetHeight + 'px'; // la pagina non deve saltare
                header.classList.add('is-stuck');
            }
            header.classList.remove('is-hidden');
            hideLater();
        } else {
            clearTimeout(timer);
            header.classList.remove('is-stuck', 'is-hidden');
            header.style.height = '';
        }
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
}

// Aperto o chiuso in tempo reale, con l'ora italiana (stessa logica di src/schedule.php)
const today = document.querySelector('.today');
if (today) {
    const days = JSON.parse(today.dataset.orari);
    const names = [null, 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
    const clock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    const status = (day, time) => {
        for (let i = 0; i <= 7; i++) {
            const d = (day - 1 + i) % 7 + 1;
            for (const [from, to] of days[d]) {
                if (i === 0 && time >= from && time < to) return [true, `fino alle ${to}`];
                if (i > 0 || time < from) {
                    const when = i === 0 ? '' : i === 1 ? 'domani ' : `${names[d]} `;
                    return [false, `apre ${when}alle ${from}`];
                }
            }
        }
        return [false, ''];
    };
    const refresh = () => {
        const now = Object.fromEntries(clock.formatToParts(new Date()).map((p) => [p.type, p.value]));
        const day = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(now.weekday) + 1;
        const [open, detail] = status(day, `${now.hour}:${now.minute}`);
        today.querySelector('.today-status').classList.toggle('is-open', open);
        today.querySelector('[data-stato]').textContent = open ? 'Aperto ora' : 'Chiuso ora';
        today.querySelector('[data-dettaglio]').textContent = detail;
        today.querySelector('[data-oggi]').textContent = days[day].map(([a, b]) => `${a}\u00a0–\u00a0${b}`).join(' · ') || 'Chiuso';
    };
    refresh();
    setInterval(refresh, 15000);
}

// Home: i piatti scorrono dentro da sinistra quando la sezione arriva a schermo
const piatti = document.querySelector('.dishes');
if (piatti && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    piatti.classList.add('attesa');
    const guarda = new IntersectionObserver(([voce]) => {
        if (!voce.isIntersecting) return;
        piatti.classList.remove('attesa');
        guarda.disconnect();
    }, { rootMargin: '0px 0px -25% 0px' });
    guarda.observe(piatti);
}

// La Cucina: le schede con piatti e calici; senza JavaScript si vede tutta la carta
document.querySelectorAll('.portate').forEach((portate) => {
    const schede = [...portate.querySelectorAll('button')];
    const liste = schede.map((b) => document.getElementById(b.getAttribute('aria-controls')));
    const scegli = (n) => schede.forEach((b, i) => {
        b.setAttribute('aria-selected', String(i === n));
        b.tabIndex = i === n ? 0 : -1;
        liste[i].hidden = i !== n;
    });
    portate.setAttribute('role', 'tablist');
    schede.forEach((b, i) => {
        b.setAttribute('role', 'tab');
        liste[i].setAttribute('role', 'tabpanel');
        liste[i].setAttribute('aria-labelledby', b.id);
        liste[i].classList.add('a-schede');
        b.addEventListener('click', () => scegli(i));
        b.addEventListener('keydown', (event) => {
            const passo = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
            if (!passo) return;
            const altra = schede[(i + passo + schede.length) % schede.length];
            altra.click();
            altra.focus();
        });
    });
    portate.hidden = false;
    scegli(0);
});
