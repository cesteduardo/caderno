/* =====================================================================
   Nuvem: senha no lugar do token, e os arquivos junto
   ---------------------------------------------------------------------
   SENHA   O token do GitHub vai cifrado (AES-GCM, chave tirada da senha
           por PBKDF2-SHA256, 600 mil voltas) em data/chave.json, neste
           repositório. Qualquer aparelho baixa esse arquivo, pede a senha
           e decifra o token: nada de colar token em cada aparelho. Sem a
           senha, o arquivo não serve para nada; por isso a senha precisa
           ser longa (uma frase).
   DADOS   Rotina e estudo vão para o mesmo repositório, em estado/
           (rotina.js); o Gist antigo é lido uma vez, na migração.
   ARQUIVOS Livros (arq:), livros do leitor antigo (cont:) e áudio das
           aulas (aud:) vão para um repositório privado, <dono>/caderno-dados:
             livros/<id>.<ext>        arquivo do livro
             livros/<id>.cont.json    livro do leitor antigo
             aulas/<aula>/<ms>.<ext>  cada bloco de áudio
           Sobem em segundo plano depois de cada sincronização; descem
           quando são abertos (livro ou áudio que não está no aparelho).
           Livro ou aula apagados (lápide no estudo) saem da nuvem também.
   ===================================================================== */
'use strict';

const NUVEM_REPO_APP = 'cesteduardo/caderno';      // onde fica data/chave.json
const NUVEM_CHAVE = 'data/chave.json';
const NUVEM_ITER = 600000;
const NUVEM_MAX = 45 * 1024 * 1024;                 // acima disso a API do GitHub recusa

const NUVEM = (() => {
  const te = new TextEncoder(), td = new TextDecoder();
  const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const blobB64 = blob => new Promise((ok, erro) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).replace(/^data:[^,]*,/, ''));
    r.onerror = () => erro(r.error);
    r.readAsDataURL(blob);
  });

  /* ---------- cifra ---------- */
  async function chaveDe(senha, salt, iter){
    const base = await crypto.subtle.importKey('raw', te.encode(String(senha).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  async function cifra(senha, obj){
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const k = await chaveDe(senha, salt, NUVEM_ITER);
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, te.encode(JSON.stringify(obj))));
    return { v: 1, kdf: 'PBKDF2-SHA256', iter: NUVEM_ITER, salt: b64(salt), iv: b64(iv), ct: b64(ct), t: new Date().toISOString().slice(0, 10) };
  }
  async function decifra(senha, c){
    const k = await chaveDe(senha, unb64(c.salt), c.iter || NUVEM_ITER);
    try { return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(c.iv) }, k, unb64(c.ct)))); }
    catch (e) { throw new Error('senha'); }
  }

  /* ---------- GitHub ---------- */
  async function api(path, { token = sync.token, method = 'GET', body, raw } = {}){
    const r = await fetch('https://api.github.com' + path, {
      method, cache: 'no-store',
      headers: { Accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok){ const e = new Error(r.status === 401 ? 'token' : String(r.status)); e.status = r.status; throw e; }
    return raw ? r.blob() : r.status === 204 ? null : r.json();
  }
  const caminhoApi = p => p.split('/').map(encodeURIComponent).join('/');

  /* a chave pode vir pela API (na hora) ou pelo próprio site (o Pages
     demora um minuto para publicar) */
  async function lerChave(){
    try { return JSON.parse(await (await api(`/repos/${NUVEM_REPO_APP}/contents/${NUVEM_CHAVE}`, { token: null, raw: true })).text()); }
    catch (e) {}
    try { const r = await fetch(NUVEM_CHAVE + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) return await r.json(); } catch (e) {}
    return null;
  }
  async function gravarChave(token, c){
    let sha;
    try { sha = (await api(`/repos/${NUVEM_REPO_APP}/contents/${NUVEM_CHAVE}`, { token })).sha; } catch (e) { if (e.status !== 404) throw e; }
    await api(`/repos/${NUVEM_REPO_APP}/contents/${NUVEM_CHAVE}`, { token, method: 'PUT', body: {
      message: 'Caderno: chave da sincronização (token cifrado pela senha)',
      content: b64(te.encode(JSON.stringify(c, null, 1) + '\n')), ...(sha ? { sha } : {}) } });
  }

  /* Entrar num aparelho novo: só a senha */
  async function entrar(senha){
    const c = await lerChave();
    if (!c) throw new Error('sem-chave');
    const p = await decifra(senha, c);
    if (!p || !p.token) throw new Error('senha');
    return { token: p.token, dados: p.dados || null };
  }

  /* Configurar (ou trocar) a senha. Com token novo, confere se ele alcança
     o Gist, o repositório do app e o de arquivos (que é criado se o token
     puder). Sem token, recifra o token deste aparelho com a senha nova. */
  async function configurar(senha, tokenNovo){
    const token = tokenNovo || sync.token;
    if (!token) throw new Error('token');
    const login = (await api('/user', { token })).login;
    const dados = login + '/caderno-dados';
    try { await api('/repos/' + dados, { token }); }
    catch (e) {
      if (e.status !== 404) throw e;
      try { await api('/user/repos', { token, method: 'POST', body: { name: 'caderno-dados', private: true, auto_init: true, description: 'Arquivos do Caderno (livros e áudio das aulas). Não apagar.' } }); }
      catch (e2) { throw new Error('sem-repo'); }
    }
    try { await gravarChave(token, await cifra(senha, { token, dados })); }
    catch (e) { throw new Error(e.message === 'token' ? 'token' : 'sem-app'); }
    return { token, dados };
  }

  /* ---------- arquivos ---------- */
  const MIME = { epub: 'application/epub+zip', pdf: 'application/pdf', txt: 'text/plain', mobi: 'application/x-mobipocket-ebook', azw3: 'application/vnd.amazon.ebook', fb2: 'application/x-fictionbook+xml', cbz: 'application/vnd.comicbook+zip',
    webm: 'audio/webm', ogg: 'audio/ogg', m4a: 'audio/mp4', mp3: 'audio/mpeg', wav: 'audio/wav', aac: 'audio/aac', flac: 'audio/flac', bin: 'application/octet-stream' };
  const extDe = (nome, tipo) => {
    const m = /\.([a-z0-9]{2,5})$/i.exec(nome || '');
    if (m) return m[1].toLowerCase();
    const t = String(tipo || '').split(';')[0];
    return Object.keys(MIME).find(k => MIME[k] === t) || (/^audio\//.test(t) ? t.slice(6).replace(/[^a-z0-9]/g, '') || 'bin' : 'bin');
  };
  const ativo = () => !!(sync.token && sync.dados);

  /* chave local → caminho no repositório */
  async function caminho(k, v){
    let m;
    if ((m = /^arq:(.+)$/.exec(k))){ const b = E.books[m[1]] || {}; return `livros/${m[1]}.${extDe(b.file || (v && v.name), (v && v.type) || b.type && MIME[String(b.type).toLowerCase()])}`; }
    if ((m = /^cont:(.+)$/.exec(k))) return `livros/${m[1]}.cont.json`;
    if ((m = /^aud:([^:]+):(\d+)$/.exec(k))) return `aulas/${m[1]}/${m[2]}.${extDe(v && v.name, v && v.type)}`;
    return null;
  }
  /* de quem é o caminho (para saber se foi apagado) */
  const dono = p => { let m; return (m = /^livros\/([^/.]+)\./.exec(p)) ? ['books', m[1]] : (m = /^aulas\/([^/]+)\//.exec(p)) ? ['lessons', m[1]] : null; };

  let idx = null, idxT = 0;
  async function indice(fresco){
    if (!fresco && idx && Date.now() - idxT < 60e3) return idx;
    const m = new Map();
    try {
      const t = await api(`/repos/${sync.dados}/git/trees/HEAD?recursive=1`);
      for (const x of t.tree || []) if (x.type === 'blob') m.set(x.path, { sha: x.sha, size: x.size });
    } catch (e) { if (e.status !== 409 && e.status !== 404) throw e; }   // 409: repositório vazio
    idx = m; idxT = Date.now();
    return m;
  }

  /* estado para o cartão de sincronização */
  const est = { fila: 0, feito: 0, erro: null, grandes: [], ultimo: 0, total: 0 };
  let rodando = null, sujo = true;
  const avisa = () => { if (typeof currentView !== 'undefined' && currentView === 'progresso' && typeof renderSyncCard === 'function') renderSyncCard(); };

  /* Toda gravação no repositório vira um commit no mesmo ramo; duas ao
     mesmo tempo (rotina e um livro, ou dois aparelhos) e o GitHub recusa a
     segunda com 409. Por isso as gravações deste aparelho vão em fila, e um
     409 que ainda assim aconteça (outro aparelho) é tentado de novo. */
  let trava = Promise.resolve();
  function serial(fn){ const p = trava.then(fn, fn); trava = p.catch(() => {}); return p; }
  async function grava(fn){
    for (let i = 0; ; i++){
      try { return await serial(fn); }
      catch (e) { if (e.status !== 409 || i >= 5) throw e; await new Promise(r => setTimeout(r, 700 * (i + 1) + Math.random() * 500)); }
    }
  }

  async function envia(path, blob){
    const content = await blobB64(blob);
    try {
      await grava(() => api(`/repos/${sync.dados}/contents/${caminhoApi(path)}`, { method: 'PUT', body: { message: 'Caderno: ' + path, content } }));
    } catch (e) { if (e.status !== 422) throw e; }      // 422: outro aparelho já mandou o mesmo arquivo
  }

  /* Uma passada: sobe o que falta e tira o que foi apagado */
  async function passe(){
    if (!ativo() || rodando) return rodando;
    rodando = (async () => {
      sujo = false; est.erro = null; est.grandes = [];
      try {
        const remoto = await indice(true);
        const chaves = [...await DB.keys('arq:'), ...await DB.keys('cont:'), ...await DB.keys('aud:')];
        const subir = [];
        for (const k of chaves){
          const id = k.split(':')[1], col = k.startsWith('aud:') ? 'lessons' : 'books';
          if (!getI(col, id)) continue;                  // apagado ou de outro estado
          const v = await DB.get(k);
          if (v == null) continue;
          const p = await caminho(k, v);
          if (!p || remoto.has(p)) continue;
          const blob = v instanceof Blob ? v : new Blob([JSON.stringify(v)], { type: 'application/json' });
          if (blob.size > NUVEM_MAX){ est.grandes.push((E.books[id] && E.books[id].title) || p); continue; }
          subir.push([p, k]);
        }
        const tirar = [...remoto.keys()].filter(p => { const d = dono(p); return d && E[d[0]][d[1]] && E[d[0]][d[1]].del; });
        est.fila = subir.length + tirar.length; est.feito = 0; avisa();
        for (const [p, k] of subir){
          const v = await DB.get(k);
          if (v == null) continue;
          await envia(p, v instanceof Blob ? v : new Blob([JSON.stringify(v)], { type: 'application/json' }));
          remoto.set(p, {}); est.feito++; avisa();
        }
        for (const p of tirar){
          try { await grava(() => api(`/repos/${sync.dados}/contents/${caminhoApi(p)}`, { method: 'DELETE', body: { message: 'Caderno: apaga ' + p, sha: remoto.get(p).sha } })); } catch (e) { if (e.status !== 404) throw e; }
          remoto.delete(p); est.feito++; avisa();
        }
        est.total = [...remoto.keys()].filter(p => !p.startsWith('estado/')).length; est.ultimo = Date.now();
      } catch (e) {
        sujo = true;
        est.erro = e.message === 'token' ? 'O token não alcança o repositório de arquivos.' : e.status === 403 || e.status === 404 ? 'Sem permissão no repositório caderno-dados (o token precisa de Contents: leitura e escrita).' : navigator.onLine === false ? 'Sem internet.' : 'Falha ao enviar arquivos (' + e.message + ').';
      } finally {
        est.fila = 0; rodando = null; avisa();
      }
    })();
    return rodando;
  }
  /* depois de cada sincronização: passada se mudou algo ou a cada 10 min */
  function depois(){ if (ativo() && (sujo || Date.now() - est.ultimo > 10 * 60e3)) passe(); }

  /* o que muda no banco local marca a nuvem como pendente */
  const marca = k => { if (/^(arq|cont|aud):/.test(k)) sujo = true; };
  for (const f of ['set', 'del', 'delPrefix']){
    const o = DB[f].bind(DB);
    DB[f] = async (k, ...r) => { const x = await o(k, ...r); marca(String(k)); return x; };
  }

  async function baixa(path){ return api(`/repos/${sync.dados}/contents/${caminhoApi(path)}`, { raw: true }); }

  /* Livro que não está no aparelho: desce da nuvem. true se conseguiu. */
  async function baixaLivro(b){
    if (!ativo()) return false;
    const m = await indice();
    const paths = [...m.keys()].filter(p => p.startsWith(`livros/${b.id}.`));
    const arq = paths.find(p => !p.endsWith('.cont.json')), cont = paths.find(p => p.endsWith('.cont.json'));
    if (!arq && !cont) return false;
    if (arq){
      const blob = await baixa(arq), ext = arq.split('.').pop();
      await DB.set('arq:' + b.id, new File([blob], b.file || `${b.title || 'livro'}.${ext}`, { type: MIME[ext] || blob.type || '' }));
    }
    if (cont) await DB.set('cont:' + b.id, JSON.parse(await (await baixa(cont)).text()));
    return true;
  }
  /* Áudio de uma aula: desce todos os blocos. Quantos vieram. */
  async function baixaAula(l){
    if (!ativo()) return 0;
    const m = await indice();
    const paths = [...m.keys()].filter(p => p.startsWith(`aulas/${l.id}/`));
    let n = 0;
    for (const p of paths){
      const nome = p.split('/').pop(), ms = nome.split('.')[0], ext = nome.split('.').pop();
      if (await DB.get(`aud:${l.id}:${ms}`)) continue;
      const blob = await baixa(p);
      await DB.set(`aud:${l.id}:${ms}`, new Blob([blob], { type: MIME[ext] || 'audio/' + ext }));
      n++;
    }
    return n;
  }

  return { entrar, configurar, lerChave, passe, depois, ativo, baixaLivro, baixaAula, serial, est, get rodando(){ return !!rodando; } };
})();
