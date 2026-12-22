(() => {
  const language = document.getElementById('language');
  const storageKey = 'devis-laboratory:language';
  const supported = new Set([...language.options].map(option => option.value));
  let copy;

  function initialLanguage() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (supported.has(saved)) return saved;
    } catch {
      // Storage may be disabled. The picker still works for this visit.
    }
    const preferred = navigator.languages?.length ? navigator.languages : [navigator.language];
    return preferred.map(locale => locale.toLowerCase().split('-')[0])
      .find(code => supported.has(code)) || 'en';
  }

  function applyLanguage(code) {
    copy = translations[code];
    language.value = code;
    document.documentElement.lang = code;
    document.getElementById('language-code').textContent = code.toUpperCase();

    document.title = copy.title;
    document.querySelector('meta[name="description"]').content = copy.description;
    document.querySelector('meta[property="og:locale"]').content = language.selectedOptions[0].lang.replace('-', '_');
    document.querySelector('meta[property="og:title"]').content = copy.title;
    document.querySelector('meta[property="og:description"]').content = copy.ogDescription;
    document.querySelector('meta[property="og:image:alt"]').content = copy.ogImageAlt;

    document.querySelectorAll('[data-i18n]').forEach(element => {
      element.textContent = copy[element.dataset.i18n];
    });
    document.querySelectorAll('[data-i18n-label]').forEach(element => {
      element.setAttribute('aria-label', copy[element.dataset.i18nLabel]);
    });
  }

  applyLanguage(initialLanguage());
  language.addEventListener('change', () => {
    applyLanguage(language.value);
    try {
      localStorage.setItem(storageKey, language.value);
    } catch {
      // The selected language remains active without persistent storage.
    }
  });

  const projects = {
    'deep-scan': {
      name: 'Deep Scan',
      key: 'deep',
      links: [['play', 'https://devis-laboratory.itch.io/deep-scan']]
    },
    orbyrinth: {
      name: 'Orbyrinth',
      key: 'orb',
      links: [['App Store', 'https://apps.apple.com/pl/app/orbyrinth/id6827088524'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.devislaboratory.orbyrinth']]
    },
    'family-pact': {
      name: 'Family Pact',
      key: 'family',
      links: [['App Store', 'https://apps.apple.com/pl/app/family-pact/id6802198939'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.devislaboratory.for_children']]
    }
  };

  const modal = document.querySelector('.dl-dialog');
  const closeButton = modal.querySelector('.dl-close');

  function link([title, href]) {
    const anchor = document.createElement('a');
    anchor.className = 'dl-action';
    anchor.href = href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.textContent = title === 'play' ? copy.play : title;
    return anchor;
  }

  function display(type, heading, paragraphs, actions, image) {
    const cover = modal.querySelector('.dl-cover');
    cover.hidden = !image;
    if (image) cover.src = image;
    modal.querySelector('.dl-eyebrow').textContent = type;
    modal.querySelector('.dl-title').textContent = heading;
    modal.querySelector('.dl-text').replaceChildren(...paragraphs.map(text => {
      const p = document.createElement('p');
      p.className = 'dl-copy';
      p.textContent = text;
      return p;
    }));
    modal.querySelector('.dl-actions').replaceChildren(...actions);
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    closeButton.focus({preventScroll: true});
  }

  function project(id) {
    const item = projects[id];
    if (!item) return;
    const {name, key, links} = item;
    display(copy[key + 'Type'], name, [copy[key + 'Story'], copy[key + 'Detail']],
      links.map(link), 'assets/' + id + '.webp');
  }

  function about() {
    const buttons = Object.entries(projects).map(([id, item]) => {
      const button = document.createElement('button');
      button.className = 'dl-action';
      button.dataset.project = id;
      button.textContent = item.name;
      return button;
    });
    display(copy.about, 'Devis Laboratory.dev', [copy.aboutIntro, copy.aboutQuestions, copy.aboutEnd], buttons);
  }

  function contact() {
    display('Devis Laboratory.dev', copy.contact, [copy.contactText], [
      link(['YouTube','https://www.youtube.com/@DevisLaboratoryDev']),
      link(['Instagram','https://www.instagram.com/devislaboratory.dev/'])
    ]);
    const email = document.createElement('a');
    email.className = 'dl-email';
    email.href = 'mailto:devis.laboratory@gmail.com';
    email.textContent = 'devis.laboratory@gmail.com';
    modal.querySelector('.dl-text').append(email);
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('[data-project], [data-studio], [data-contact], .dl-close');
    if (!target) return;
    if (target.hasAttribute('data-project')) project(target.dataset.project);
    else if (target.hasAttribute('data-studio')) about();
    else if (target.hasAttribute('data-contact')) contact();
    else modal.close();
  });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });
})();

(() => {
  const scenes = [...document.querySelectorAll('.scenes img')];
  const panels = [...document.querySelectorAll('.focus > div')];
  const picks = [...document.querySelectorAll('.thumbnails button')];
  const [prev, next] = document.querySelectorAll('.directions button');
  let chosen = -1;
  function show(index) {
    chosen = index;
    scenes.forEach((img, i) => img.classList.toggle('active', i === Math.max(0, index)));
    panels.forEach((div, i) => div.hidden = i !== index + 1);
    picks.forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
  }
  function move(delta) {
    if (chosen < 0) show(delta > 0 ? 0 : picks.length - 1);
    else show((chosen + delta + picks.length) % picks.length);
  }
  picks.forEach((btn, i) => btn.addEventListener('click', () => show(i)));
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  document.querySelectorAll('.logo,.back').forEach(button => button.addEventListener('click', () => show(-1)));
  document.addEventListener('keydown', e => {
    if (e.target.closest('select') || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      move(e.key === 'ArrowRight' ? 1 : -1);
      if (picks.includes(document.activeElement)) picks[chosen].focus();
    }
    if (e.key === 'Escape') show(-1);
  });
})();
