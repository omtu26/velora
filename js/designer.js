// VELORA – designeren
// Kategori → skabelon → tekster, format, retning, papir og tilbehør. Produktet tegnes
// i kode (ingen fotos), så navne og størrelser kan ændres frit.
// Sikkerhed: brugerens tekst sættes altid med textContent. Et uploadet billede vises
// kun lokalt (blob:-adresse) og sendes ingen steder hen.

(() => {
  // ---------- Formater ----------
  const A = {
    a7:     { label: 'A7 · 7,4 × 10,5 cm',        k: 7.4,  l: 10.5 },
    a6:     { label: 'A6 · 10,5 × 14,8 cm',       k: 10.5, l: 14.8 },
    a5:     { label: 'A5 · 14,8 × 21 cm',         k: 14.8, l: 21 },
    halva4: { label: 'Halv A4 · 10,5 × 29,7 cm',  k: 10.5, l: 29.7 },
    a4:     { label: 'A4 · 21 × 29,7 cm',         k: 21,   l: 29.7 },
  };

  const KATEGORIER = {
    bordkort: {
      titel: 'Bordkort', papir: true, retning: true,
      formater: ['a7', 'a6', 'a5', 'halva4', 'a4'].map(id => ({ id, ...A[id] })),
      skabeloner: ['klassisk', 'kina', 'henna', 'bryllup'],
      anbefaling: 'Vi anbefaler 300 GSM til bordkort.',
    },
    fad: {
      titel: 'Forlovelsesfad', papir: false, retning: false,
      formater: [
        { id: '30', label: 'Rundt · 30 cm', k: 30, l: 30 },
        { id: '40', label: 'Rundt · 40 cm', k: 40, l: 40 },
        { id: 'oval', label: 'Ovalt · 32 × 45 cm', k: 32, l: 45, oval: true },
      ],
      skabeloner: ['spejl'],
    },
    ringbaand: {
      titel: 'Ringbånd', papir: false, retning: false,
      formater: [
        { id: '15', label: 'Bånd 15 mm', bredde: 1.5 },
        { id: '25', label: 'Bånd 25 mm', bredde: 2.5 },
        { id: '38', label: 'Bånd 38 mm', bredde: 3.8 },
      ],
      skabeloner: ['satin'],
    },
    henna: {
      titel: 'Hennagaver', papir: true, retning: false,
      formater: [
        { id: '6', label: 'Æske 6 × 6 cm', k: 6, l: 6 },
        { id: '8', label: 'Æske 8 × 8 cm', k: 8, l: 8 },
        { id: '10', label: 'Æske 10 × 10 cm', k: 10, l: 10 },
      ],
      skabeloner: ['aeske'],
    },
    gave: {
      titel: 'Bryllupsgaver', papir: true, retning: false,
      formater: [
        { id: 's', label: 'Kort 4 × 6 cm', k: 4, l: 6 },
        { id: 'm', label: 'Kort 4,5 × 7 cm', k: 4.5, l: 7 },
        { id: 'l', label: 'Kort 5,5 × 9 cm', k: 5.5, l: 9 },
      ],
      skabeloner: ['krukke'],
    },
  };

  const PERLER = { id: 'perler', type: 'tjek', label: 'Perler' };
  const BLONDE = { id: 'blonde', type: 'valg', valg: [[0, 'Ingen blonde'], [3, 'Blonde 3 mm'], [4, 'Blonde 4 mm']] };

  const SKABELONER = {
    klassisk: {
      navn: 'Klassisk', retning: 'liggende', foto: true,
      felter: [{ id: 'navn', label: 'Gæstens navn', std: 'Sofie Hansen', maks: 40 }, { id: 'tekst', label: 'Bord eller tekst', std: 'Bord 4', maks: 40 }],
      tilbehoer: [PERLER, BLONDE], std: { perler: false, blonde: 0 },
    },
    kina: {
      navn: 'Kına hatırası', retning: 'staaende',
      felter: [
        { id: 'titel', label: 'Titel', std: 'Kına Hatırası', maks: 30 },
        { id: 'citat', label: 'Citat', std: '“Hepiniz birer incisiniz, kullandığınız her seferde beni hatırlamanız dileğiyle”', maks: 140, lang: true },
        { id: 'under', label: 'Undertekst', std: 'Bir gözümde yaş, bir gözümde aşk', maks: 60 },
        { id: 'dato', label: 'Dato', std: '15.01.2027', maks: 20 },
      ],
      tilbehoer: [PERLER, BLONDE], std: { perler: true, blonde: 4 },
    },
    henna: {
      navn: 'Henna-velkomst', retning: 'staaende',
      felter: [
        { id: 'overskrift', label: 'Overskrift', std: 'Welcome to the henna of', maks: 40 },
        { id: 'navne', label: 'Navne', std: 'Ayşe & Emre', maks: 30 },
        { id: 'dato', label: 'Dato', std: '07.10.2026', maks: 20 },
      ],
      tilbehoer: [], std: {},
    },
    bryllup: {
      navn: 'Bryllup med foto', retning: 'staaende', foto: true,
      felter: [
        { id: 'overskrift', label: 'Overskrift', std: 'Welcome to our wedding', maks: 40 },
        { id: 'navn1', label: 'Første navn', std: 'Sofie', maks: 16 },
        { id: 'navn2', label: 'Andet navn', std: 'Mikkel', maks: 16 },
        { id: 'dato', label: 'Dato', std: '09.10.2026', maks: 20 },
      ],
      tilbehoer: [], std: {},
    },
    spejl: {
      navn: 'Spejl med perleroser',
      felter: [
        { id: 'navne', label: 'Parrets navne', std: 'Ayşe & Emre', maks: 30 },
        { id: 'dato', label: 'Dato', std: '26.12.2026', maks: 20 },
        { id: 'i1', label: 'Initial på første æske', std: 'A', maks: 2 },
        { id: 'i2', label: 'Initial på anden æske', std: 'E', maks: 2 },
      ],
      tilbehoer: [
        { id: 'perleroser', type: 'tjek', label: 'Kant af perleroser' },
        { id: 'roser', type: 'tjek', label: 'Hvide roser' },
        { id: 'aesker', type: 'tjek', label: 'Ringæsker med initialer' },
      ],
      std: { perleroser: true, roser: true, aesker: true },
    },
    satin: {
      navn: 'Satinbånd',
      felter: [
        { id: 'navn1', label: 'Første navn', std: 'Ayşe', maks: 16 },
        { id: 'navn2', label: 'Andet navn', std: 'Emre', maks: 16 },
        { id: 'dato', label: 'Dato', std: '19. 12. 2026', maks: 20 },
      ],
      tilbehoer: [], std: {},
    },
    aeske: {
      navn: 'Æske med mærke', foto: true,
      felter: [{ id: 'navn', label: 'Navn', std: 'Ayşe', maks: 24 }, { id: 'tekst', label: 'Tekst', std: 'Kına gecesi', maks: 30 }],
      tilbehoer: [PERLER, BLONDE], std: { perler: false, blonde: 0 },
    },
    krukke: {
      navn: 'Krukke med bordkort', foto: true,
      felter: [{ id: 'navn', label: 'Gæstens navn', std: 'Mikkel', maks: 24 }, { id: 'tekst', label: 'Hilsen eller bord', std: 'Tak fordi du kom', maks: 30 }],
      tilbehoer: [PERLER, BLONDE], std: { perler: false, blonde: 0 },
    },
  };

  const PAPIRVALG = [['220', '220 GSM'], ['250', '250 GSM'], ['300', '300 GSM'], ['foto', 'Fotopapir']];
  const UNDERLAG = [['hvid', 'Hvidt bord'], ['trae', 'Lyst træ'], ['linned', 'Linned']];
  const MAKS_BILLEDE = 10 * 1024 * 1024;

  // ---------- Tilstand ----------
  const kat = {}; // pr. kategori: valgt skabelon og format
  for (const [id, k] of Object.entries(KATEGORIER)) kat[id] = { skabelon: k.skabeloner[0], format: k.formater[0].id };
  const skab = {}; // pr. skabelon: tekster, tilbehør, retning
  for (const [id, s] of Object.entries(SKABELONER)) {
    skab[id] = { tekst: Object.fromEntries(s.felter.map(f => [f.id, f.std])), tb: { ...s.std }, retning: s.retning || 'staaende' };
  }
  const T = { kategori: 'bordkort', papir: '300', underlag: 'hvid', foto: null };

  const $ = id => document.getElementById(id);
  const form = $('valg');
  const scene = $('scene');
  const produktEl = $('produkt');

  const el = (tag, klasse, stil) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (stil) Object.assign(e.style, stil); return e; };
  const tekst = (tag, klasse, t, stil) => { const e = el(tag, klasse, stil); e.textContent = t; return e; };
  const px = v => v + 'px';
  const nu = () => { const k = kat[T.kategori]; return { K: KATEGORIER[T.kategori], S: SKABELONER[k.skabelon], s: skab[k.skabelon], sid: k.skabelon, f: KATEGORIER[T.kategori].formater.find(x => x.id === k.format) }; };

  // ---------- Små byggeklodser ----------
  function perle(x, y, d, roset) {
    return el('span', roset ? 'perle perlerose' : 'perle', { left: px(x), top: px(y), width: px(d), height: px(d) });
  }
  function ring(f, cx, cy, rx, ry, afstand, lav) {
    const omkreds = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    const n = Math.min(160, Math.max(8, Math.round(omkreds / afstand)));
    for (let i = 0; i < n; i++) { const v = (i / n) * Math.PI * 2; f.append(lav(cx + Math.cos(v) * rx, cy + Math.sin(v) * ry)); }
  }
  function foto(klasse) {
    const f = el('div', klasse);
    if (T.foto) f.style.backgroundImage = `url("${T.foto}")`; // blob:-adresse lavet af browseren
    else f.append(tekst('span', 'foto-tom', 'Dit billede'));
    return f;
  }
  function navnePaaToLinjer(t, klasse) { // "Ayşe & Emre" → Ayşe / & / Emre
    const p = el('p', klasse);
    const dele = t.split('&').map(x => x.trim()).filter(Boolean);
    if (dele.length === 2) p.append(dele[0], ' ', tekst('span', 'og', '&'), ' ', dele[1]);
    else p.textContent = t;
    return p;
  }

  // Et stykke papir i den valgte størrelse, papirtype og med blonde
  function papir(wCm, hCm, k, klasse, tb = {}) {
    const holder = el('div', 'papir-holder');
    const ark = el('div', `ark5 ${klasse} gsm-${T.papir}`, { width: px(wCm * k), height: px(hCm * k) });
    if (tb.blonde) {
      const b = (tb.blonde / 10) * k * 2.4;            // blonden vist lidt tydeligere end målestok
      const r = el('div', 'blonde-ramme', { inset: px(-b) });
      r.style.setProperty('--s', px(Math.max(4, b * 0.55)));
      holder.append(r);
    }
    holder.append(ark);
    if (T.papir === 'foto') ark.append(el('span', 'glans5'));
    return { holder, ark };
  }

  // ---------- Skabelonerne ----------
  const TEGN = {
    klassisk({ wCm, hCm, k, t, tb }) {
      const { holder, ark } = papir(wCm, hCm, k, 'sk-klassisk', {});
      ark.append(el('span', 'ramme-linje'));
      const ind = el('div', 'kl-ind');
      if (T.foto) ind.append(foto('kl-foto'));
      const tx = el('div', 'kl-tekst');
      tx.append(tekst('p', 'kl-navn', t.navn));
      if (t.tekst) tx.append(tekst('span', 'kl-bord', t.tekst));
      ind.append(tx);
      ark.append(ind);
      if (tb.blonde) {
        const bh = (tb.blonde / 10) * k * 1.6;
        const baand = el('div', 'blonde-baand', { bottom: '13%', height: px(bh) });
        baand.style.setProperty('--bh', px(bh));
        ark.append(baand);
      }
      if (tb.perler) {
        const d = Math.max(4, 0.35 * k), w = wCm * k, h = hCm * k;
        if (tb.blonde) { const y = h * 0.87 - ((tb.blonde / 10) * k * 1.6) / 2; [-2, -1, 0, 1, 2].forEach(i => ark.append(perle(w / 2 + i * d * 1.6, y, d))); }
        else [[0.88, 0.16, 1.15], [0.92, 0.24, 1], [0.83, 0.12, 1]].forEach(([x, y, s]) => ark.append(perle(w * x, h * y, d * s)));
      }
      return holder;
    },

    kina({ wCm, hCm, k, t, tb }) {
      const { holder, ark } = papir(wCm, hCm, k, 'sk-kina', tb);
      ark.insertAdjacentHTML('beforeend', AKVAREL); // fast, egen grafik (ingen brugerdata)
      const ind = el('div', 'kina-ind');
      ind.append(tekst('p', 'kina-titel', t.titel));
      if (tb.perler) { const p = el('div', 'kina-perler'); p.append(el('span', 'perle-fri'), el('span', 'perle-fri')); ind.append(p); }
      ind.append(tekst('p', 'kina-citat', t.citat), tekst('p', 'kina-under', t.under), tekst('p', 'kina-dato', t.dato));
      ark.append(ind);
      return holder;
    },

    henna({ wCm, hCm, k, t }) {
      const { holder, ark } = papir(wCm, hCm, k, 'sk-henna', {});
      ark.insertAdjacentHTML('beforeend', TAEPPE);
      const ind = el('div', 'henna-ind');
      ind.append(tekst('p', 'henna-over', t.overskrift), navnePaaToLinjer(t.navne, 'henna-navne'), tekst('p', 'henna-dato', t.dato));
      ark.append(ind);
      return holder;
    },

    bryllup({ wCm, hCm, k, t }) {
      const { holder, ark } = papir(wCm, hCm, k, 'sk-bryllup', {});
      ark.append(
        tekst('p', 'br-over', t.overskrift),
        tekst('p', 'br-navn1', t.navn1),
        tekst('p', 'br-og', '&'),
        tekst('p', 'br-navn2', t.navn2),
        foto('br-foto'),
        tekst('p', 'br-dato', t.dato),
      );
      return holder;
    },

    spejl({ f, k, t, tb }) {
      const w = f.k * k, h = f.l * k;
      const fad = el('div', 'spejl', { width: px(f.oval ? h : w), height: px(f.oval ? w : h) });
      const W = f.oval ? h : w, H = f.oval ? w : h;
      fad.append(el('span', 'spejl-glans'));
      const tx = el('div', 'spejl-tekst');
      tx.append(tekst('p', 'spejl-navne', t.navne), tekst('p', 'spejl-dato', t.dato));
      fad.append(tx);
      if (tb.aesker) {
        const a = el('div', 'aesker');
        a.append(tekst('span', 'aeske-ring', t.i1), tekst('span', 'aeske-ring', t.i2));
        fad.append(a);
      }
      if (tb.perleroser) {
        const d = Math.max(6, Math.min(W, H) * 0.055);
        ring(fad, W / 2, H / 2, W / 2 - d * 0.55, H / 2 - d * 0.55, d * 1.02, (x, y) => perle(x, y, d, true));
      }
      if (tb.roser) {
        const r = el('div', 'roser');
        [[0, 0, 1], [0.7, -0.35, 0.95], [1.3, 0.25, 1.05]].forEach(([x, y, s]) => r.append(el('span', 'rose', { left: `${x * 34}%`, top: `${y * 34 + 20}%`, scale: s })));
        fad.append(r);
      }
      return fad;
    },

    satin({ f, k, t }) {
      const holder = el('div', 'baand-holder');
      const b = f.bredde * k * 1.25;                    // båndbredde i px
      [[t.navn1, -1], [t.navn2, 1]].forEach(([navn, side]) => {
        const baand = el('div', 'satin', { height: px(b), marginTop: px(side === 1 ? b * 0.35 : 0) });
        baand.style.setProperty('--b', px(b));
        baand.append(tekst('span', 'satin-dato', t.dato), tekst('span', 'satin-navn', navn));
        holder.append(baand);
      });
      return holder;
    },

    aeske({ f, k, t, tb }) {
      const w = f.k * k;
      const aeske = el('div', 'aeske', { width: px(w), height: px(w) });
      aeske.append(el('span', 'baand-v'), el('span', 'baand-h'));
      const d = w * 0.62;
      const m = el('div', `maerke gsm-${T.papir}`, { width: px(d), height: px(d) });
      if (T.foto) m.append(foto('maerke-foto'));
      m.append(tekst('p', 'maerke-navn', t.navn));
      if (t.tekst) m.append(tekst('span', 'maerke-tekst', t.tekst));
      aeske.append(m);
      const c = w / 2, r = d / 2;
      if (tb.blonde) {
        const bh = (tb.blonde / 10) * k * 1.4;
        ring(aeske, c, c, r + bh * 0.2, r + bh * 0.2, bh * 0.8, (x, y) => el('span', 'blonde-bue', { left: px(x), top: px(y), width: px(bh), height: px(bh) }));
        m.style.zIndex = 2;
      }
      if (tb.perler) {
        const p = Math.max(5, 0.3 * k);
        const ud = tb.blonde ? (tb.blonde / 10) * k * 1.05 + p * 0.6 : p * 0.6;
        ring(aeske, c, c, r + ud, r + ud, p * 1.3, (x, y) => { const e = perle(x, y, p); e.style.zIndex = 3; return e; });
      }
      return aeske;
    },

    krukke({ f, k, t, tb }) {
      const gave = el('div', 'gave', { width: px(11 * k), height: px(14 * k) });
      const krukke = el('div', 'krukke', { width: px(8 * k), height: px(10 * k) });
      krukke.append(el('span', 'laag'), el('span', 'sloejfe'));
      gave.append(krukke);
      const kort = TEGN.klassisk({ wCm: f.l, hCm: f.k, k, t: { navn: t.navn, tekst: t.tekst }, tb });
      const haenger = el('div', 'haenger', { left: px(11 * k / 2 - f.l * k * 0.15), top: px(4.6 * k) });
      haenger.append(kort);
      gave.append(el('span', 'snor', { left: px(11 * k / 2), top: px(3.4 * k), height: px(1.6 * k) }), haenger);
      return gave;
    },
  };

  // Akvarelpletter til "Kına hatırası" (tegnet efter eksemplet, uden foto)
  const AKVAREL = `
    <svg class="akvarel" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <filter id="akv" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="7" result="st"/>
          <feDisplacementMap in="SourceGraphic" in2="st" scale="14"/>
          <feGaussianBlur stdDeviation="0.5"/>
        </filter>
        <filter id="korn"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -1.4 1"/><feComposite in2="SourceGraphic" operator="in"/></filter>
      </defs>
      <g filter="url(#akv)">
        <path d="M0 0 H62 C58 9 48 12 40 16 C30 21 34 30 22 34 C14 37 8 46 0 50 Z" fill="#A86A58" opacity=".55"/>
        <path d="M0 0 H48 C44 8 36 9 30 13 C22 18 24 24 14 27 C8 29 4 34 0 37 Z" fill="#8B4A3B" opacity=".75"/>
        <path d="M0 0 H30 C26 6 20 6 15 10 C10 14 6 18 0 21 Z" fill="#6E3428" opacity=".6"/>
        <path d="M100 140 H32 C38 128 50 126 56 118 C62 109 60 100 72 96 C82 92 90 86 100 80 Z" fill="#A86A58" opacity=".5"/>
        <path d="M100 140 H46 C52 130 60 130 66 123 C72 116 72 108 82 105 C90 102 95 98 100 94 Z" fill="#8B4A3B" opacity=".75"/>
        <path d="M100 140 H66 C70 134 76 133 80 128 C84 123 86 118 93 116 C96 115 98 113 100 111 Z" fill="#6E3428" opacity=".6"/>
      </g>
    </svg>`;

  // Tæppemønster til "Henna-velkomst"
  const TAEPPE = `
    <svg class="taeppe-svg" width="100%" height="100%" aria-hidden="true">
      <defs>
        <pattern id="tp1" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#3A1518"/>
          <circle cx="8" cy="8" r="3" fill="none" stroke="#6E2D2B" stroke-width=".7"/>
          <path d="M8 3.5 L9 8 L8 12.5 L7 8 Z M3.5 8 L8 7 L12.5 8 L8 9 Z" fill="#552224"/>
          <circle cx="0" cy="0" r="1.3" fill="#7A3B33"/><circle cx="16" cy="0" r="1.3" fill="#7A3B33"/>
          <circle cx="0" cy="16" r="1.3" fill="#7A3B33"/><circle cx="16" cy="16" r="1.3" fill="#7A3B33"/>
        </pattern>
        <pattern id="tp2" width="22" height="30" patternUnits="userSpaceOnUse">
          <rect width="22" height="30" fill="#2E1013"/>
          <path d="M11 2 C16 8 16 12 11 15 C6 12 6 8 11 2 Z" fill="#5A2325"/>
          <path d="M11 15 C16 21 16 25 11 28 C6 25 6 21 11 15 Z" fill="none" stroke="#7E3E33" stroke-width=".7"/>
          <circle cx="3" cy="15" r="1.4" fill="#8C4A3B"/><circle cx="19" cy="15" r="1.4" fill="#8C4A3B"/>
        </pattern>
        <pattern id="tp3" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#2A0E10"/><path d="M0 4 L4 0 L8 4 L4 8 Z" fill="none" stroke="#7A3B33" stroke-width=".6"/>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#tp1)"/>
      <rect x="35%" width="30%" height="100%" fill="url(#tp2)"/>
      <rect x="33.5%" width="1.5%" height="100%" fill="url(#tp3)"/><rect x="65%" width="1.5%" height="100%" fill="url(#tp3)"/>
      <rect x="0" y="33%" width="33.5%" height="1.4%" fill="url(#tp3)"/><rect x="66.5%" y="33%" width="33.5%" height="1.4%" fill="url(#tp3)"/>
      <rect x="0" y="66%" width="33.5%" height="1.4%" fill="url(#tp3)"/><rect x="66.5%" y="66%" width="33.5%" height="1.4%" fill="url(#tp3)"/>
      <rect x="1.5%" y="1%" width="97%" height="98%" fill="none" stroke="#6E2D2B" stroke-width="1"/>
    </svg>`;

  // Tegneren kan også bruges uden designeren (fx i kollektionen på forsiden)
  window.VeloraTegn = (sid, args, papirtype = '300') => { T.papir = papirtype; return TEGN[sid](args); };
  if (!form) return;

  // ---------- Tegning ----------
  function tegn() {
    const { K, S, s, sid, f } = nu();
    const boks = scene.getBoundingClientRect();
    const maxW = boks.width * 0.74, maxH = boks.height * 0.74;
    let k, args = { f, t: s.tekst, tb: s.tb };

    if (f.l && K.papir && sid !== 'aeske' && sid !== 'krukke') {
      const liggende = K.retning && s.retning === 'liggende';
      const wCm = liggende ? f.l : f.k, hCm = liggende ? f.k : f.l;
      const luft = s.tb.blonde ? 0.86 : 1;
      k = Math.min(maxW / wCm, maxH / hCm) * luft;     // formatet fylder scenen; målet står under
      Object.assign(args, { wCm, hCm, k });
    } else if (sid === 'spejl') {
      k = Math.min(maxW / (f.oval ? f.l : f.k), maxH / (f.oval ? f.k : f.l)) * 0.95;
      args.k = k;
    } else if (sid === 'satin') {
      args.k = Math.min(maxW, maxH) / 14;
    } else if (sid === 'aeske') {
      args.k = Math.min(maxW, maxH) / 12;
    } else {
      args.k = Math.min(maxW / 15, maxH / 17);
    }
    produktEl.replaceChildren(TEGN[sid](args));
    $('maal').textContent = f.label + (K.retning ? (s.retning === 'liggende' ? ' · liggende' : ' · stående') : '');
    opsummer();
  }

  function opsummer() {
    const { K, S, s, f } = nu();
    const dele = [S.navn, f.label];
    if (K.retning) dele.push(s.retning === 'liggende' ? 'Liggende' : 'Stående');
    if (K.papir) dele.push(PAPIRVALG.find(p => p[0] === T.papir)[1]);
    for (const t of S.tilbehoer) {
      const v = s.tb[t.id];
      if (t.type === 'tjek' && v) dele.push(t.label);
      if (t.type === 'valg' && v) dele.push(t.valg.find(x => x[0] === v)[1]);
    }
    if (S.foto && T.foto) dele.push('Med billede');
    $('ops-titel').textContent = K.titel;
    $('ops-tekst').textContent = dele.join(' · ');
  }

  // ---------- Formularen bygges ud fra kategori og skabelon ----------
  function chip(type, name, value, label, checked, ekstra) {
    const l = el('label');
    const i = el('input'); Object.assign(i, { type, name, value, checked });
    const sp = el('span'); sp.textContent = label;
    if (ekstra) sp.prepend(ekstra);
    l.append(i, sp);
    return l;
  }

  function byggFormular() {
    const { K, S, s, sid } = nu();
    const k = kat[T.kategori];

    $('skabeloner').replaceChildren(...K.skabeloner.map(id => chip('radio', 'skabelon', id, SKABELONER[id].navn, id === sid)));
    $('skabelon-blok').hidden = K.skabeloner.length < 2;

    $('felter').replaceChildren(...S.felter.map(f => {
      const d = el('div', 'felt' + (f.lang ? ' lang' : ''));
      const lab = tekst('label', '', f.label); lab.htmlFor = 'f-' + f.id;
      const inp = el(f.lang ? 'textarea' : 'input');
      Object.assign(inp, { id: 'f-' + f.id, maxLength: f.maks, value: s.tekst[f.id], autocomplete: 'off' });
      inp.dataset.felt = f.id;
      if (f.lang) inp.rows = 3;
      d.append(lab, inp);
      return d;
    }));

    $('foto-blok').hidden = !S.foto;
    $('formater').replaceChildren(...K.formater.map(f => chip('radio', 'format', f.id, f.label, f.id === k.format)));
    $('retning-blok').hidden = !K.retning;
    $('retninger').replaceChildren(chip('radio', 'retning', 'staaende', 'Stående', s.retning !== 'liggende', el('i', 'ikon-staaende')), chip('radio', 'retning', 'liggende', 'Liggende', s.retning === 'liggende', el('i', 'ikon-liggende')));
    $('papir-blok').hidden = !K.papir;
    $('papirer').replaceChildren(...PAPIRVALG.map(([v, l]) => chip('radio', 'papir', v, l, v === T.papir)));
    $('anbefaling').textContent = K.anbefaling || '';
    $('anbefaling').hidden = !K.anbefaling;

    const tb = $('tilbehoer');
    tb.replaceChildren();
    for (const t of S.tilbehoer) {
      const raekke = el('div', 'chips');
      if (t.type === 'tjek') raekke.append(chip('checkbox', 'tb-' + t.id, '1', t.label, !!s.tb[t.id]));
      else t.valg.forEach(([v, l]) => raekke.append(chip('radio', 'tb-' + t.id, String(v), l, s.tb[t.id] === v)));
      tb.append(raekke);
    }
    $('tilbehoer-blok').hidden = S.tilbehoer.length === 0;
  }

  function skiftKategori(id) {
    T.kategori = id;
    document.querySelectorAll('#faner button').forEach(b => b.setAttribute('aria-selected', b.dataset.kategori === id));
    byggFormular();
    produktEl.classList.add('skifter');
    setTimeout(() => { tegn(); produktEl.classList.remove('skifter'); }, 160);
  }

  // ---------- Hændelser ----------
  document.querySelectorAll('#faner button').forEach(b => b.addEventListener('click', () => skiftKategori(b.dataset.kategori)));
  $('underlag').replaceChildren(...UNDERLAG.map(([v, l]) => chip('radio', 'underlag', v, l, v === T.underlag, el('i', 'prik-' + v))));
  scene.dataset.underlag = T.underlag;
  $('underlag').addEventListener('change', e => { T.underlag = e.target.value; scene.dataset.underlag = e.target.value; });

  form.addEventListener('input', e => {
    const t = e.target, { s } = nu(), k = kat[T.kategori];
    if (t.dataset.felt) s.tekst[t.dataset.felt] = t.value;
    else if (t.name === 'skabelon') { k.skabelon = t.value; byggFormular(); }
    else if (t.name === 'format') k.format = t.value;
    else if (t.name === 'retning') s.retning = t.value;
    else if (t.name === 'papir') T.papir = t.value;
    else if (t.name && t.name.startsWith('tb-')) {
      const id = t.name.slice(3);
      s.tb[id] = t.type === 'checkbox' ? t.checked : +t.value;
    } else return;
    tegn();
  });

  const fil = $('foto-felt'), status = $('foto-status'), fjern = $('foto-fjern');
  fil.addEventListener('change', () => {
    const f = fil.files[0];
    status.classList.remove('fejl');
    if (!f) return;
    if (!f.type.startsWith('image/')) { status.textContent = 'Vælg en billedfil (JPG, PNG eller lignende).'; status.classList.add('fejl'); fil.value = ''; return; }
    if (f.size > MAKS_BILLEDE) { status.textContent = 'Billedet er for stort. Højst 10 MB.'; status.classList.add('fejl'); fil.value = ''; return; }
    if (T.foto) URL.revokeObjectURL(T.foto);
    T.foto = URL.createObjectURL(f);
    status.textContent = 'Billedet vises kun på din skærm.';
    fjern.hidden = false;
    tegn();
  });
  fjern.addEventListener('click', () => {
    if (T.foto) URL.revokeObjectURL(T.foto);
    T.foto = null; fil.value = ''; fjern.hidden = true;
    status.textContent = 'Valgfrit. Billedet vises kun på din skærm.';
    tegn();
  });

  let vent;
  addEventListener('resize', () => { clearTimeout(vent); vent = setTimeout(tegn, 120); });
  skiftKategori('bordkort');
})();
