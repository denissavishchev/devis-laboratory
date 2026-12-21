(() => {
  const projects = {
    'deep-scan': {
      name: 'Deep Scan',
      type: 'Gra eksploracyjna · W produkcji',
      story: 'Stacja KITEŻ zamilkła dziewięć dni temu. Za sterami małego batyskafu o nazwie Kropla ruszasz śladem jej ostatniego sygnału.',
      detail: 'Skanuj stworzenia, badaj wraki i obserwuj, jak mieszkańcy głębin reagują na światło. Niektóre wyjdą z ukrycia dopiero wtedy, gdy zgasisz reflektor.',
      links: [['Zagraj w przeglądarce', 'https://devis-laboratory.itch.io/deep-scan']]
    },
    orbyrinth: {
      name: 'Orbyrinth',
      type: 'Gra zręcznościowa · iOS i Android',
      story: 'Przechyl telefon, żeby potoczyć kulkę przez labirynt. Otwórz bramy i dotrzyj do złotej gwiazdy w samym środku.',
      detail: 'W lesie śpi wilk. Im szybciej toczy się kulka, tym większy robi hałas. Gdy wilk otworzy oczy, spróbuj na chwilę znieruchomieć.',
      links: [['App Store', 'https://apps.apple.com/pl/app/orbyrinth/id6827088524'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.devislaboratory.orbyrinth']]
    },
    'family-pact': {
      name: 'Family Pact',
      type: 'Aplikacja rodzinna · iOS i Android',
      story: '„Przeczytamy razem sto stron w tydzień?” W Family Pact także dziecko może zaproponować wyzwanie całej rodzinie.',
      detail: 'Wspólnie ustalacie cel i nagrodę. Każdy dopisuje swój wynik, a razem widzicie, ile jeszcze zostało do wspólnego wyjścia na pizzę.',
      links: [['App Store', 'https://apps.apple.com/pl/app/family-pact/id6802198939'], ['Google Play', 'https://play.google.com/store/apps/details?id=com.devislaboratory.for_children']]
    }
  };

  const modal = document.createElement('dialog');
  modal.className = 'dl-dialog';
  modal.setAttribute('aria-labelledby', 'dl-heading');
  document.body.append(modal);

  function link([title, href]) {
    return `<a class="dl-action" href="${href}" target="_blank" rel="noopener noreferrer">${title}</a>`;
  }

  function display(type, heading, content, image = '') {
    modal.innerHTML = `
      <button type="button" class="dl-close" aria-label="Zamknij" autofocus>
        <svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>
      </button>
      ${image}
      <div class="dl-inner">
        <p class="dl-eyebrow">${type}</p>
        <h2 class="dl-title" id="dl-heading">${heading}</h2>
        ${content}
      </div>`;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    modal.querySelector('.dl-close').focus({preventScroll: true});
  }

  function project(id) {
    const item = projects[id];
    if (!item) return;
    display(item.type, item.name,
      `<p class="dl-copy">${item.story}</p>
       <p class="dl-copy">${item.detail}</p>
       <div class="dl-actions">${item.links.map(link).join('')}</div>`,
      `<img class="dl-cover" alt="" src="assets/${id}.webp">`);
  }

  function about() {
    display('O studiu', 'Devis Laboratory.dev', `
      <p class="dl-copy">Jesteśmy niezależnym studiem gier i aplikacji mobilnych. Nasze pomysły często zaczynają się od pytania „A co, jeśli…?”</p>
      <p class="dl-copy">Co odkryjesz, gdy zgasisz światło na dnie oceanu? Czy przejdziesz labirynt, nie budząc wilka? A gdyby to dziecko rzuciło wyzwanie rodzicom?</p>
      <p class="dl-copy">Z tych trzech pytań powstały dwie gry i jedna aplikacja dla rodzin.</p>
      <div class="dl-actions">${Object.entries(projects).map(([key, item]) =>
        `<button class="dl-action" data-project="${key}">${item.name}</button>`).join('')}</div>`);
  }

  function contact() {
    display('Devis Laboratory.dev', 'Kontakt', `
      <p class="dl-copy">Masz pytanie, pomysł na współpracę albo uwagi po rozgrywce? Napisz do nas.</p>
      <a class="dl-email" href="mailto:devis.laboratory@gmail.com">devis.laboratory@gmail.com</a>
      <div class="dl-actions">
        ${link(['YouTube','https://www.youtube.com/@DevisLaboratoryDev'])}
        ${link(['Instagram','https://www.instagram.com/devislaboratory.dev/'])}
      </div>`);
  }

  document.addEventListener('click', event => {
    const target = event.target.closest('[data-project], [data-studio], [data-contact], .dl-close');
    if (!target) return;
    event.preventDefault();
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
    if (document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      move(e.key === 'ArrowRight' ? 1 : -1);
      if (picks.includes(document.activeElement)) picks[chosen].focus();
    }
    if (e.key === 'Escape') show(-1);
  });
})();
