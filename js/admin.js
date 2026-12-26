// VELORA – studio (admin for kollektionen)
// Online: log ind med en GitHub-adgangsnøgle (fine-grained, kun Contents på hjemmesidens repository).
//   "Gem" laver ét commit med data/kollektion.js og nye billeder; GitHub Pages udgiver det selv.
// Lokalt: arbejd i Velora-mappen via File System Access API (Chrome/Edge).
// Sikkerhed: nøglen gemmes kun i denne browser (localStorage/sessionStorage) og sendes kun til
// api.github.com. Al tekst sættes med textContent/value. Siden har en streng CSP.

(() => {
  // ---------- Opsætning ----------
  const GITHUB = { ejer: 'omtu26', repo: 'velora', gren: 'main' };
  const BASE = '../';                                            // studio ligger i /studio/
  const DATA_FIL = 'data/kollektion.js';
  const BILLED_MAPPE = 'assets/arbejde';
  const NOEGLE = 'velora-studio-noegle';
  const FORHOLD = { staaende: 5 / 4, liggende: 4 / 5, kvadrat: 1 };   // højde / bredde
  const STR_TEKST = { A7: 'A7 · 10,5 × 7,4 cm', A6: 'A6 · 10,5 × 14,8 cm', A5: 'A5 · 14,8 × 21 cm', 'Halv A4': 'Halv A4 · 10,5 × 29,7 cm', A4: 'A4 · 21 × 29,7 cm' };

  const $ = id => document.getElementById(id);
  const el = (tag, klasse, txt) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (txt != null) e.textContent = txt; return e; };
  const sikkerSti = s => typeof s === 'string' && /^assets\/[\w\-/.]+$/.test(s) && !s.includes('..');

  // ---------- Tilstand ----------
  let data = [];
  let gamleFotos = new Set();      // billeder i den senest gemte udgave (til oprydning)
  let valgtId = null;
  let tilstand = null;             // 'github' | 'mappe'
  let token = null, rod = null;
  let aendret = false;

  const nytBillede = sti => ({ sti, url: null, fil: null, img: null, rot: 0, fin: 0, zoom: 1, px: 0, py: 0, bredde: 1000, redigeret: false });
  const nu = () => data.find(v => v.id === valgtId);
  function indlaes(liste) {
    data = liste.filter(v => v && v.id);
    data.forEach(v => { v._b = nytBillede(v.foto); });
    gamleFotos = new Set(data.map(v => v.foto).filter(sikkerSti));
    valgtId = data[0] && data[0].id;
  }
  const fraTekst = txt => JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
  function markerAendret() { aendret = true; $('gem').disabled = false; status('Ændringer er ikke gemt.'); }
  function status(t, fejl) { const s = $('status'); s.textContent = t; s.classList.toggle('fejl', !!fejl); }

  // ---------- GitHub ----------
  const API = 'https://api.github.com';
  const repoSti = () => `/repos/${encodeURIComponent(GITHUB.ejer)}/${encodeURIComponent(GITHUB.repo)}`;
  async function gh(sti, valg = {}) {
    const r = await fetch(API + sti, {
      ...valg,
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(valg.body ? { 'Content-Type': 'application/json' } : {}) },
    });
    if (!r.ok) {
      const t = await r.json().catch(() => ({}));
      if (r.status === 401) throw new Error('Adgangsnøglen virker ikke (forkert eller udløbet).');
      if (r.status === 403 || r.status === 404) throw new Error('Nøglen har ikke adgang til hjemmesiden. Tjek at Contents står til "Read and write".');
      throw new Error(`GitHub svarede ${r.status}${t.message ? ': ' + t.message : ''}`);
    }
    return r.status === 204 ? null : r.json();
  }
  const tilBase64 = blob => new Promise((ok, nej) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1]); l.onerror = () => nej(l.error); l.readAsDataURL(blob); });
  const fraBase64 = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\n/g, '')), c => c.charCodeAt(0)));

  async function logIndGithub(noegle, husk) {
    token = noegle;
    await gh(repoSti());                                                   // tjekker adgang
    const f = await gh(`${repoSti()}/contents/${DATA_FIL}?ref=${encodeURIComponent(GITHUB.gren)}`);
    indlaes(fraTekst(fraBase64(f.content)));
    (husk ? localStorage : sessionStorage).setItem(NOEGLE, noegle);
    tilstand = 'github';
    aabn('Logget ind. Ændringer gemmes direkte på hjemmesiden.');
  }

  async function gemGithub(nyeFiler, slet, tekst) {
    const R = repoSti();
    const ref = await gh(`${R}/git/ref/heads/${encodeURIComponent(GITHUB.gren)}`);
    const forrige = await gh(`${R}/git/commits/${ref.object.sha}`);
    const tree = [];
    for (const [sti, blob] of nyeFiler) {
      const b = await gh(`${R}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: await tilBase64(blob), encoding: 'base64' }) });
      tree.push({ path: sti, mode: '100644', type: 'blob', sha: b.sha });
    }
    tree.push({ path: DATA_FIL, mode: '100644', type: 'blob', content: tekst });
    slet.forEach(sti => tree.push({ path: sti, mode: '100644', type: 'blob', sha: null }));
    const t = await gh(`${R}/git/trees`, { method: 'POST', body: JSON.stringify({ base_tree: forrige.tree.sha, tree }) });
    const c = await gh(`${R}/git/commits`, { method: 'POST', body: JSON.stringify({ message: 'Kollektion opdateret fra studio', tree: t.sha, parents: [ref.object.sha] }) });
    await gh(`${R}/git/refs/heads/${encodeURIComponent(GITHUB.gren)}`, { method: 'PATCH', body: JSON.stringify({ sha: c.sha }) });
  }

  // ---------- Lokal mappe ----------
  async function mappeFil(sti) {
    const dele = sti.split('/'); let d = rod;
    for (const del of dele.slice(0, -1)) d = await d.getDirectoryHandle(del);
    return (await d.getFileHandle(dele.at(-1))).getFile();
  }
  async function mappeSkriv(sti, indhold) {
    const dele = sti.split('/'); let d = rod;
    for (const del of dele.slice(0, -1)) d = await d.getDirectoryHandle(del, { create: true });
    const w = await (await d.getFileHandle(dele.at(-1), { create: true })).createWritable();
    await w.write(indhold); await w.close();
  }
  async function mappeSlet(sti) {
    const dele = sti.split('/'); let d = rod;
    try { for (const del of dele.slice(0, -1)) d = await d.getDirectoryHandle(del); await d.removeEntry(dele.at(-1)); } catch { /* findes ikke */ }
  }
  async function brugMappe() {
    try {
      const h = await window.showDirectoryPicker({ id: 'velora', mode: 'readwrite' });
      try { await h.getFileHandle('index.html'); await h.getDirectoryHandle('data'); }
      catch { $('login-fejl').textContent = 'Det er ikke Velora-mappen. Vælg mappen med index.html og data.'; return; }
      rod = h;
      indlaes(fraTekst(await (await mappeFil(DATA_FIL)).text()));
      tilstand = 'mappe';
      aabn('Arbejder i mappen på denne computer. Husk at lægge filerne op bagefter.');
    } catch (e) { if (e.name !== 'AbortError') $('login-fejl').textContent = 'Kunne ikke åbne mappen: ' + e.message; }
  }

  // ---------- Login-skærmen ----------
  function aabn(besked) {
    $('login').hidden = true;
    $('arbejde').hidden = false;
    $('gem').hidden = false; $('gem').disabled = true;
    $('logud').hidden = tilstand !== 'github';
    status(besked);
    tegnListe(); visEditor();
  }
  const githubKlar = !!GITHUB.ejer;
  const lokalMulig = 'showDirectoryPicker' in window && (location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname));
  $('lokal').hidden = !lokalMulig;
  $('lokal').addEventListener('click', brugMappe);
  if (!githubKlar) {
    $('login-fejl').textContent = lokalMulig ? 'Online-login er ikke sat op endnu. Brug mappen på denne computer.' : 'Online-login er ikke sat op endnu.';
    $('login-form').querySelectorAll('input, button[type=submit]').forEach(x => { x.disabled = true; });
  }
  $('login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const noegle = $('noegle').value.trim();
    if (!noegle) return;
    $('login-fejl').textContent = 'Logger ind …';
    try { await logIndGithub(noegle, $('husk').checked); $('noegle').value = ''; }
    catch (err) { token = null; $('login-fejl').textContent = err.message; }
  });
  $('logud').addEventListener('click', () => {
    if (aendret && !confirm('Der er ændringer, som ikke er gemt. Log ud alligevel?')) return;
    localStorage.removeItem(NOEGLE); sessionStorage.removeItem(NOEGLE);
    token = null; aendret = false; location.reload();
  });
  // Husket nøgle: log ind automatisk
  const husket = localStorage.getItem(NOEGLE) || sessionStorage.getItem(NOEGLE);
  if (githubKlar && husket) logIndGithub(husket, !!localStorage.getItem(NOEGLE)).catch(err => { localStorage.removeItem(NOEGLE); sessionStorage.removeItem(NOEGLE); $('login-fejl').textContent = err.message; });

  // ---------- Billeder ----------
  const laerred = $('laerred');

  async function hentBillede(v) {
    const b = v._b;
    if (b.img) return b.img;
    if (!b.url && sikkerSti(b.sti)) {
      try {
        const blob = tilstand === 'mappe' ? await mappeFil(b.sti) : await (await fetch(BASE + b.sti, { cache: 'no-store' })).blob();
        if (blob.type.startsWith('image/')) b.url = URL.createObjectURL(blob);
      } catch { /* billedet findes ikke (endnu) */ }
    }
    if (!b.url) return null;
    const img = new Image();
    img.src = b.url;
    try { await img.decode(); } catch { return null; }
    return (b.img = img);
  }

  // Drejning, zoom og flytning; ved zoom 1 dækker billedet altid hele rammen
  function tegnBillede(c, img, b) {
    const W = c.width, H = c.height, g = c.getContext('2d');
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
    if (!img) return;
    const a = (b.rot + b.fin) * Math.PI / 180, cos = Math.abs(Math.cos(a)), sin = Math.abs(Math.sin(a));
    const s = Math.max((W * cos + H * sin) / img.naturalWidth, (W * sin + H * cos) / img.naturalHeight) * b.zoom;
    g.save();
    g.translate(W / 2 + b.px * W, H / 2 + b.py * H);
    g.rotate(a); g.scale(s, s);
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    g.restore();
  }

  async function opdaterForhaand() {
    const v = nu(); if (!v) return;
    laerred.width = 400; laerred.height = Math.round(400 * (FORHOLD[v.format] || FORHOLD.staaende));
    const img = await hentBillede(v);
    if (v !== nu()) return;
    tegnBillede(laerred, img, v._b);
    $('tom-billede').hidden = !!img;
    $('billede-hint').textContent = img ? 'Træk i billedet for at flytte det.' : 'Vælg et billede.';
  }
  function billedeAendret() { nu()._b.redigeret = true; markerAendret(); opdaterForhaand(); tegnListe(); }
  const harBillede = () => !!nu()._b.img;

  $('fil').addEventListener('change', e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (!f.type.startsWith('image/')) return status('Vælg en billedfil.', true);
    if (f.size > 30 * 1024 * 1024) return status('Billedet er for stort (højst 30 MB).', true);
    const v = nu();
    if (v._b.url) URL.revokeObjectURL(v._b.url);
    Object.assign(v._b, nytBillede(v._b.sti), { fil: f, url: URL.createObjectURL(f), bredde: v._b.bredde });
    visBilledKontroller();
    billedeAendret();
  });
  const drej = d => () => { if (!harBillede()) return; const b = nu()._b; b.rot = (b.rot + d + 360) % 360; billedeAendret(); };
  $('venstre').addEventListener('click', drej(-90));
  $('hoejre').addEventListener('click', drej(90));
  $('vinkel').addEventListener('input', e => { if (!harBillede()) return; nu()._b.fin = +e.target.value; $('vinkel-ud').textContent = `${e.target.value}°`; billedeAendret(); });
  $('zoom').addEventListener('input', e => { if (!harBillede()) return; nu()._b.zoom = +e.target.value; $('zoom-ud').textContent = `${Math.round(e.target.value * 100)} %`; billedeAendret(); });
  $('nulstil').addEventListener('click', () => { Object.assign(nu()._b, { rot: 0, fin: 0, zoom: 1, px: 0, py: 0 }); visBilledKontroller(); billedeAendret(); });
  document.querySelectorAll('input[name=format]').forEach(r => r.addEventListener('change', () => { nu().format = r.value; if (harBillede()) nu()._b.redigeret = true; markerAendret(); opdaterForhaand(); }));
  $('bredde').addEventListener('change', () => { nu()._b.bredde = +$('bredde').value; if (harBillede()) { nu()._b.redigeret = true; markerAendret(); } });

  let traek = null;
  laerred.addEventListener('pointerdown', e => { if (!harBillede()) return; traek = { x: e.clientX, y: e.clientY, px: nu()._b.px, py: nu()._b.py }; laerred.setPointerCapture(e.pointerId); });
  laerred.addEventListener('pointermove', e => {
    if (!traek) return;
    const r = laerred.getBoundingClientRect(), b = nu()._b;
    b.px = traek.px + (e.clientX - traek.x) / r.width;
    b.py = traek.py + (e.clientY - traek.y) / r.height;
    b.redigeret = true; markerAendret(); opdaterForhaand();
  });
  laerred.addEventListener('pointerup', () => { traek = null; });

  function visBilledKontroller() {
    const v = nu(), b = v._b;
    $('vinkel').value = b.fin; $('vinkel-ud').textContent = `${b.fin}°`;
    $('zoom').value = b.zoom; $('zoom-ud').textContent = `${Math.round(b.zoom * 100)} %`;
    document.querySelector(`input[name=format][value="${v.format || 'staaende'}"]`).checked = true;
    $('bredde').value = String(b.bredde || 1000);
  }

  // ---------- Listen ----------
  function tegnListe() {
    $('liste').replaceChildren(...data.map((v, i) => {
      const li = el('li', v.id === valgtId ? 'valgt' : '');
      const knap = el('button', 'a-punkt'); knap.type = 'button';
      const t = el('span', 'a-thumb');
      const src = v._b.url || (sikkerSti(v._b.sti) ? BASE + v._b.sti : '');
      if (src) t.style.backgroundImage = `url("${src}")`;
      const navn = el('span', 'a-navn'); navn.append(el('b', '', v.titel || 'Uden navn'), el('small', '', v.kategori || ''));
      knap.append(t, navn);
      knap.addEventListener('click', () => { valgtId = v.id; tegnListe(); visEditor(); });
      const op = el('button', 'a-flyt op'), ned = el('button', 'a-flyt ned');
      op.type = ned.type = 'button'; op.title = 'Flyt op'; ned.title = 'Flyt ned';
      op.setAttribute('aria-label', 'Flyt op'); ned.setAttribute('aria-label', 'Flyt ned');
      op.disabled = i === 0; ned.disabled = i === data.length - 1;
      op.addEventListener('click', () => flyt(i, -1)); ned.addEventListener('click', () => flyt(i, 1));
      li.append(knap, op, ned);
      return li;
    }));
    $('kategorier').replaceChildren(...[...new Set(data.map(v => v.kategori).filter(Boolean))].map(k => { const o = el('option'); o.value = k; return o; }));
  }
  function flyt(i, d) { const [v] = data.splice(i, 1); data.splice(i + d, 0, v); markerAendret(); tegnListe(); }

  // ---------- Editoren ----------
  const FELTER = ['titel', 'kategori', 'tekst', 'alt'];
  function visEditor() {
    const v = nu();
    $('editor').hidden = !v;
    if (!v) return;
    FELTER.forEach(f => { $(f).value = v[f] || ''; });
    document.querySelectorAll('input[name=type]').forEach(r => { r.checked = r.value === (v.type || 'papir'); });
    $('str').value = v.str && STR_TEKST[v.str] ? v.str : '';
    $('papir').value = v.papir || '';
    $('stoerrelser').value = (v.stoerrelser || []).join(', ');
    $('dato').checked = !!v.dato;
    $('egetBillede').checked = !!v.egetBillede;
    visType(); tegnSpecs(); visBilledKontroller(); opdaterForhaand();
  }
  function visType() {
    const papir = (nu().type || 'papir') === 'papir';
    $('blok-papirtype').hidden = !papir;
    $('blok-stoerrelser').hidden = papir;
  }
  FELTER.forEach(f => $(f).addEventListener('input', () => { nu()[f] = $(f).value; markerAendret(); if (f === 'titel' || f === 'kategori') tegnListe(); }));
  document.querySelectorAll('input[name=type]').forEach(r => r.addEventListener('change', () => { nu().type = r.value; visType(); markerAendret(); }));
  $('str').addEventListener('change', () => { nu().str = $('str').value; markerAendret(); });
  $('papir').addEventListener('change', () => { nu().papir = $('papir').value; markerAendret(); });
  $('stoerrelser').addEventListener('input', () => {
    const liste = $('stoerrelser').value.split(',').map(s => s.trim()).filter(Boolean);
    nu().stoerrelser = liste; nu().str = liste[0] || ''; markerAendret();
  });
  $('dato').addEventListener('change', () => { nu().dato = $('dato').checked; markerAendret(); });
  $('egetBillede').addEventListener('change', () => { nu().egetBillede = $('egetBillede').checked; markerAendret(); });

  function tegnSpecs() {
    const v = nu(); v.specs = v.specs || [];
    $('specs').replaceChildren(...v.specs.map((s, i) => {
      const r = el('div', 'a-spec');
      const k = el('input'); k.value = s[0]; k.placeholder = 'Fx Papir'; k.maxLength = 30; k.setAttribute('aria-label', 'Overskrift');
      const val = el('input'); val.value = s[1]; val.placeholder = 'Fx 300 GSM'; val.maxLength = 60; val.setAttribute('aria-label', 'Værdi');
      const x = el('button', 'a-fjern', '×'); x.type = 'button'; x.title = 'Fjern linje'; x.setAttribute('aria-label', 'Fjern linje');
      k.addEventListener('input', () => { s[0] = k.value; markerAendret(); });
      val.addEventListener('input', () => { s[1] = val.value; markerAendret(); });
      x.addEventListener('click', () => { v.specs.splice(i, 1); markerAendret(); tegnSpecs(); });
      r.append(k, val, x);
      return r;
    }));
  }
  $('ny-spec').addEventListener('click', () => { nu().specs.push(['', '']); markerAendret(); tegnSpecs(); $('specs').lastElementChild.querySelector('input').focus(); });

  $('ny').addEventListener('click', () => {
    const id = 'p' + Date.now().toString(36);
    data.push({ id, titel: 'Nyt produkt', kategori: 'Bordkort', tekst: '', alt: '', foto: '', format: 'staaende', type: 'papir', str: 'A6', papir: '300', dato: true, egetBillede: false, specs: [['Størrelse', STR_TEKST.A6], ['Papir', '300 GSM']], _b: nytBillede('') });
    valgtId = id; markerAendret(); tegnListe(); visEditor();
    $('titel').focus(); $('titel').select();
  });
  $('slet').addEventListener('click', () => {
    const v = nu();
    if (!confirm(`Slet "${v.titel}" fra kollektionen?`)) return;
    data = data.filter(x => x !== v);
    valgtId = data[0] && data[0].id;
    markerAendret(); tegnListe(); visEditor();
  });

  // ---------- Gem ----------
  async function lavBilledfil(v) {
    const img = await hentBillede(v);
    if (!img) throw new Error(`Billedet til "${v.titel}" kunne ikke læses.`);
    const c = document.createElement('canvas');
    c.width = v._b.bredde || 1000; c.height = Math.round(c.width * (FORHOLD[v.format] || FORHOLD.staaende));
    tegnBillede(c, img, v._b);
    return new Promise((ok, nej) => c.toBlob(b => b ? ok(b) : nej(new Error('Billedet kunne ikke gemmes.')), 'image/webp', 0.82));
  }
  const filnavn = v => `${BILLED_MAPPE}/${(v.id || 'billede').replace(/[^\w-]/g, '')}-${Date.now().toString(36)}.webp`;
  const dataTekst = () => `// VELORA – kollektionen. Denne fil skrives af studio (/studio); ret den helst derfra.\nwindow.VELORA_KOLLEKTION = ${JSON.stringify(data.map(({ _b, ...v }) => v), null, 2)};\n`;

  $('gem').addEventListener('click', async () => {
    const mangler = data.filter(v => !v.titel || !(v.foto || v._b.fil));
    if (mangler.length) return status(`Mangler navn eller billede: ${mangler.map(v => v.titel || 'uden navn').join(', ')}`, true);
    $('gem').disabled = true;
    status('Gemmer …');
    try {
      const nyeFiler = [];
      for (const v of data) {
        if (!v._b.redigeret) continue;
        const blob = await lavBilledfil(v);
        v.foto = filnavn(v);
        nyeFiler.push([v.foto, blob]);
      }
      const brugte = new Set(data.map(v => v.foto));
      const slet = [...gamleFotos].filter(s => !brugte.has(s) && s.startsWith(BILLED_MAPPE + '/'));
      if (tilstand === 'github') {
        await gemGithub(nyeFiler, slet, dataTekst());
        status(`Gemt ${new Date().toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })}. Hjemmesiden er opdateret om ca. et minut.`);
      } else {
        for (const [sti, blob] of nyeFiler) await mappeSkriv(sti, blob);
        await mappeSkriv(DATA_FIL, new Blob([dataTekst()], { type: 'text/javascript' }));
        for (const sti of slet) await mappeSlet(sti);
        status(`Gemt ${new Date().toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })} i mappen. Læg filerne op for at vise ændringerne.`);
      }
      data.forEach(v => { v._b.sti = v.foto; v._b.redigeret = false; });
      gamleFotos = brugte;
      aendret = false;
      tegnListe();
    } catch (e) {
      status('Kunne ikke gemme: ' + e.message, true);
      $('gem').disabled = false;
    }
  });

  addEventListener('beforeunload', e => { if (aendret) { e.preventDefault(); e.returnValue = ''; } });
})();
