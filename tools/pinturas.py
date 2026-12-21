#!/usr/bin/env python3
"""Gera data/pinturas.json para a "Pintura do dia" do Hoje.

Lê o acervo do Paints (grbrands.com.br/paints/gallery.json: cada sala é um
quadro e uma peça de música, tudo em domínio público ou licença aberta do
Wikimedia Commons) e grava só o que o Caderno mostra, em chaves curtas.
O Caderno não lê o gallery.json direto porque o site não libera a leitura
de outro domínio (sem CORS); rode isto de novo quando o acervo crescer:

    python3 tools/pinturas.py

Obras de fora do Paints (as gravuras de Gustave Doré, por exemplo) ficam em
data/pinturas-extras.json, no mesmo formato, e entram no fim da lista.
"""
import json, pathlib, urllib.request

URL = 'https://grbrands.com.br/paints/gallery.json'
SAIDA = pathlib.Path(__file__).resolve().parent.parent / 'data' / 'pinturas.json'

with urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'Caderno'})) as r:
    acervo = json.load(r)

pinturas = []
for sala in acervo['rooms']:
    q, m = sala.get('painting') or {}, sala.get('track') or {}
    if not q.get('srcSmall') or not q.get('title'):
        continue
    p = {'id': sala['id'], 't': q['title'], 'a': q.get('artist', ''), 'y': q.get('year', ''),
         'm': q.get('museum', ''), 'n': q.get('note', ''), 'img': q['srcSmall'],
         'w': q.get('w'), 'h': q.get('h'), 'lic': q.get('license', ''), 'url': q.get('source', '')}
    if m.get('title'):   # a música que o Paints põe junto do quadro
        p['ouvir'] = {'t': m['title'], 'c': m.get('composer', ''), 'url': m.get('source', '')}
    pinturas.append(p)

EXTRAS = SAIDA.with_name('pinturas-extras.json')
if EXTRAS.exists():
    ids = {p['id'] for p in pinturas}
    pinturas += [p for p in json.loads(EXTRAS.read_text(encoding='utf-8')) if p['id'] not in ids]

SAIDA.write_text(json.dumps({'fonte': URL, 'pinturas': pinturas}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

# O Caderno lê em blocos de 50 (data/pinturas/0.json, 1.json...), mais o
# índice com o total: um dia baixa ~35 KB em vez do acervo inteiro.
POR = 50
pasta = SAIDA.with_name('pinturas')
pasta.mkdir(exist_ok=True)
for f in pasta.glob('*.json'):
    f.unlink()
for c in range(0, len(pinturas), POR):
    (pasta / f'{c // POR}.json').write_text(json.dumps(pinturas[c:c + POR], ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
(pasta / 'indice.json').write_text(json.dumps({'n': len(pinturas), 'por': POR}), encoding='utf-8')
print(f'{len(pinturas)} pinturas → {SAIDA} ({SAIDA.stat().st_size // 1024} KB)')
