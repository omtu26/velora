// VELORA – kollektion og forespørgsel
// Produkterne kommer fra data/kollektion.js (window.VELORA_KOLLEKTION), som studio (/studio) skriver.
// Formularen tilpasser sig produktet: papirprodukter får A-størrelser og papirvalg,
// fad og bånd får deres egne størrelser og intet papirvalg.
// Forespørgslen sendes via FormSubmit til MODTAGER, med billedet vedhæftet.
// Sikkerhed: al tekst sættes med textContent/value; billeder valideres (type og størrelse).

(() => {
  const MODTAGER = 'kontakt@veloradecor.dk';
  const MAKS_BILLEDE = 5 * 1024 * 1024;
  const ANDET = 'Andet / ved ikke';
  const A_STR = ['A7 · 10,5 × 7,4 cm', 'A6 · 10,5 × 14,8 cm', 'A5 · 14,8 × 21 cm', 'Halv A4 · 10,5 × 29,7 cm', 'A4 · 21 × 29,7 cm'];
  const STR_NAVN = { papir: 'Størrelse', fad: 'Størrelse på fadet', baand: 'Bredde på båndet', andet: 'Størrelse' };
  const FORMAT = { staaende: '4 / 5', liggende: '5 / 4', kvadrat: '1 / 1' };

  const VAERKER = (window.VELORA_KOLLEKTION || []).filter(v => v && v.id && v.titel);
  const $ = id => document.getElementById(id);
  const el = (tag, klasse, txt) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (txt != null) e.textContent = txt; return e; };
  const sikkerSti = s => typeof s === 'string' && /^assets\/[\w\-/.]+$/.test(s) && !s.includes('..');
  const gitter = $('vaerker');
  if (!gitter) return;

  // ---------- Kortene ----------
  VAERKER.forEach((v, i) => {
    const kort = el('article', 'vaerk afslor');
    kort.style.setProperty('--i', i % 3);
    const scene = el('div', 'scene5 vaerk-scene vaerk-foto');
    scene.style.aspectRatio = FORMAT[v.format] || FORMAT.staaende;
    if (sikkerSti(v.foto)) {
      const img = el('img');
      Object.assign(img, { src: v.foto, alt: v.alt || v.titel, loading: 'lazy', decoding: 'async' });
      scene.append(img);
    }
    const info = el('div', 'vaerk-info');
    const top = el('div', 'vaerk-top');
    top.append(el('span', 'label', v.kategori || ''), el('span', 'vaerk-nr', String(i + 1).padStart(2, '0')));
    info.append(top, el('h3', '', v.titel), el('p', 'vaerk-tekst', v.tekst || ''));
    const specs = (v.specs || []).filter(s => s[0] && s[1]);
    if (specs.length) {
      const dl = el('dl', 'vaerk-specs');
      specs.forEach(([k, val]) => { const r = el('div'); r.append(el('dt', '', k), el('dd', '', val)); dl.append(r); });
      info.append(dl);
    }
    const knap = el('button', 'vaerk-knap', 'Forespørg på dette design');
    knap.type = 'button';
    knap.addEventListener('click', () => vaelgDesign(v.id));
    info.append(knap);
    kort.append(scene, info);
    gitter.append(kort);
  });
  const egen = $('egen-ide');
  if (egen) { egen.style.setProperty('--i', VAERKER.length % 3); gitter.append(egen); }

  const roligt = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const obs = new IntersectionObserver(p => p.forEach(x => { if (x.isIntersecting) { x.target.classList.add('vist'); obs.unobserve(x.target); } }), { threshold: 0.15 });
  gitter.querySelectorAll('.vaerk').forEach(k => roligt ? k.classList.add('vist') : obs.observe(k));

  // ---------- Forespørgslen ----------
  const form = $('forespoergsel-form');
  if (!form) return;
  const valgDesign = $('f-design'), strValg = $('f-str'), papirValg = $('f-papir');
  const fil = $('f-billede'), filStatus = $('f-billede-status');
  VAERKER.forEach(v => { const o = el('option', '', `${v.titel} (${v.kategori || ''})`); o.value = v.id; valgDesign.append(o); });

  const fraBunden = () => form.elements.Type.value === 'Design fra bunden';
  const valgt = () => fraBunden() ? null : VAERKER.find(x => x.id === valgDesign.value) || null;

  function fyldStoerrelser(liste, foretrukket) {
    strValg.replaceChildren(...[...liste, ANDET].map(t => { const o = el('option', '', t); o.value = t; return o; }));
    const hit = foretrukket && [...strValg.options].find(o => o.value.startsWith(foretrukket));
    strValg.value = hit ? hit.value : strValg.options[0].value;
  }

  // Tilpas felterne til det valgte produkt
  function opdaterFelter() {
    const fb = fraBunden(), v = valgt();
    $('blok-design').hidden = fb;
    $('blok-bunden').hidden = !fb;
    valgDesign.required = !fb;
    $('f-ide').required = fb;
    $('valgt-design').textContent = v ? v.tekst || '' : '';

    const type = v ? v.type || 'papir' : 'papir';
    $('f-str-label').textContent = STR_NAVN[type] || STR_NAVN.papir;
    fyldStoerrelser(type === 'papir' ? A_STR : (v.stoerrelser || []), v ? v.str : null);

    const medPapir = type === 'papir';
    $('blok-papir').hidden = !medPapir;
    papirValg.disabled = !medPapir;            // skjulte felter sendes ikke med
    if (medPapir) {
      const p = v && v.papir;
      papirValg.value = !v ? '300 GSM' : !p ? ANDET : p === 'foto' ? 'Fotopapir' : `${p} GSM`;
      if (!papirValg.value) papirValg.value = ANDET;
    }

    const medDato = fb || !!(v && v.dato);
    $('blok-produktdato').hidden = !medDato;
    $('f-produktdato').disabled = !medDato;

    const medBillede = fb || !!(v && v.egetBillede);
    $('blok-billede').hidden = !medBillede;
    fil.disabled = !medBillede;
    $('f-billede-label').textContent = fb ? 'Vedhæft inspirationsbillede' : 'Vedhæft jeres billede til kortet';
  }

  form.addEventListener('change', e => { if (e.target.name === 'Type' || e.target === valgDesign) opdaterFelter(); });

  function vaelgDesign(id) {
    form.querySelector('input[name=Type][value="Et af vores designs"]').checked = true;
    valgDesign.value = id;
    opdaterFelter();
    $('forespoergsel').scrollIntoView({ behavior: roligt ? 'auto' : 'smooth' });
    setTimeout(() => $('f-antal').focus({ preventScroll: true }), 700);
  }
  document.querySelectorAll('[data-fra-bunden]').forEach(a => a.addEventListener('click', () => {
    form.querySelector('input[name=Type][value="Design fra bunden"]').checked = true;
    opdaterFelter();
  }));

  // Leveringsdatoen kan tidligst være i dag
  const nu = new Date();
  $('f-dato').min = new Date(nu.getTime() - nu.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const dk = iso => iso ? iso.split('-').reverse().join('.') : '';

  // Billede
  fil.addEventListener('change', () => {
    const f = fil.files[0];
    filStatus.classList.remove('fejl');
    if (!f) { filStatus.textContent = 'Valgfrit. JPG eller PNG, højst 5 MB.'; return; }
    if (!f.type.startsWith('image/')) return fejl('Vælg en billedfil (JPG, PNG eller lignende).');
    if (f.size > MAKS_BILLEDE) return fejl('Billedet er for stort. Højst 5 MB.');
    filStatus.textContent = `Valgt: ${f.name}`;
    function fejl(t) { filStatus.textContent = t; filStatus.classList.add('fejl'); fil.value = ''; }
  });

  const status = $('f-status');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (form.elements._honey.value) return;          // robotfælde
    if (!form.reportValidity()) return;
    const d = new FormData(form), v = valgt(), fb = fraBunden();
    const linjer = [
      `Type: ${d.get('Type')}`,
      fb ? `Idé: ${d.get('Idé')}` : `Design: ${v ? `${v.titel} (${v.kategori || ''})${(v.specs || []).length ? ' – ' + v.specs.map(s => s.join(': ')).join(', ') : ''}` : ''}`,
      `Antal: ${d.get('Antal')} stk.`,
      `${$('f-str-label').textContent}: ${d.get('Størrelse')}`,
      d.has('Papir') ? `Papir: ${d.get('Papir')}` : null,
      d.get('Dato på produktet') ? `Dato på produktet: ${dk(d.get('Dato på produktet'))}` : null,
      `Dato for levering/begivenhed: ${dk(d.get('Dato'))}`,
      '',
      `Navn: ${d.get('Navn')}`,
      `Mail: ${d.get('Mail')}`,
      d.get('Telefon') ? `Telefon: ${d.get('Telefon')}` : null,
      d.get('Besked') ? `\nBesked:\n${d.get('Besked')}` : null,
    ].filter(x => x !== null);
    const emne = `Forespørgsel: ${fb ? 'Design fra bunden' : v ? v.titel : ''} – ${d.get('Antal')} stk.`;

    if (MODTAGER) {
      form.action = `https://formsubmit.co/${encodeURIComponent(MODTAGER)}`;
      form.method = 'POST';
      form.enctype = 'multipart/form-data';
      form.elements._subject.value = emne;
      $('f-valgt').value = linjer[1];
      HTMLFormElement.prototype.submit.call(form);
      return;
    }
    location.href = `mailto:?subject=${encodeURIComponent(emne)}&body=${encodeURIComponent(linjer.join('\n'))}`;
    status.textContent = fil.files[0] ? 'Din mail er klar. Husk at vedhæfte billedet, før du sender.' : 'Din mail er klar i dit mailprogram – tryk send.';
  });

  opdaterFelter();
})();
