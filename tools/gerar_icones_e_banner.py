#!/usr/bin/env python3
"""Gera favicon.svg, ícones PNG/ICO e o banner de compartilhamento (1200 × 630) a partir do logo oficial.

Fonte: assets/img/ardos_logo_branco.svg (logo vetorial ARDOS de 12/11/2026, sem alteração de geometria).
Uso (na raiz do repositório):  python3 tools/gerar_icones_e_banner.py
Requisitos: rsvg-convert, Pillow e Playwright (Chromium) para o banner.
"""
import os, re, subprocess, asyncio
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(RAIZ, 'assets', 'img')
NAVY, CYAN, BRILHO = '#0d152b', '#65e3df', '#07ddf4'

logo = open(os.path.join(IMG, 'ardos_logo_branco.svg'), encoding='utf-8').read()
vb = re.search(r'viewBox="([^"]+)"', logo).group(1)
corpo = logo[logo.index('<g id="ardos-logo"'):logo.rindex('</svg>')]
w, h = [float(v) for v in vb.split()[2:]]

# favicon.svg: quadrado azul profundo com o logo branco (o logo marinho some em abas escuras)
pad = 18; lado = 128; esc = min((lado - 2 * pad) / w, (lado - 2 * pad) / h)
fav = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {lado} {lado}"><title>ARDOS</title>'
       f'<rect width="{lado}" height="{lado}" rx="24" fill="{NAVY}"/>'
       f'<g transform="translate({(lado - w * esc) / 2:.3f} {(lado - h * esc) / 2:.3f}) scale({esc:.5f})">{corpo}</g></svg>\n')
open(os.path.join(IMG, 'favicon.svg'), 'w', encoding='utf-8').write(fav)

def png(nome, tam, svg_path=os.path.join(IMG, 'favicon.svg')):
    out = os.path.join(IMG, nome)
    subprocess.run(['rsvg-convert', '-w', str(tam), '-h', str(tam), svg_path, '-o', out], check=True)
    return out

# apple-touch-icon e ícones do manifesto: sem cantos arredondados (o sistema arredonda), margem segura
pad2 = 22; esc2 = min((lado - 2 * pad2) / w, (lado - 2 * pad2) / h)
quadrado = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {lado} {lado}"><rect width="{lado}" height="{lado}" fill="{NAVY}"/>'
            f'<g transform="translate({(lado - w * esc2) / 2:.3f} {(lado - h * esc2) / 2:.3f}) scale({esc2:.5f})">{corpo}</g></svg>')
tmp = os.path.join(IMG, '_quadrado.svg'); open(tmp, 'w').write(quadrado)
png('apple-touch-icon.png', 180, tmp); png('icon-192.png', 192, tmp); png('icon-512.png', 512, tmp)
os.remove(tmp)
p32 = png('favicon-32.png', 32)
ico = Image.open(png('_48.png', 48)).convert('RGBA')
ico.save(os.path.join(RAIZ, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
os.remove(os.path.join(IMG, '_48.png'))

# banner 1200 × 630 (Open Graph / X / WhatsApp)
html = f"""<!DOCTYPE html><html><head><meta charset="utf-8"><style>
html,body{{margin:0;width:1200px;height:630px}}
body{{position:relative;overflow:hidden;font-family:"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:#f2f5fb;
 background:radial-gradient(560px 560px at 72% 50%,rgba(7,221,244,.14),transparent 70%),{NAVY}}}
body::before{{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(101,227,223,.07) 1px,transparent 1px),
 linear-gradient(90deg,rgba(101,227,223,.07) 1px,transparent 1px);background-size:48px 48px;background-position:center;
 -webkit-mask-image:radial-gradient(closest-side,#000 35%,transparent 100%)}}
.logo{{position:absolute;left:96px;top:50%;transform:translateY(-50%);width:300px}}
.txt{{position:absolute;left:470px;right:80px;top:50%;transform:translateY(-50%)}}
.olho{{margin:0 0 18px;font-size:22px;font-weight:600;letter-spacing:.38em;color:#b9c3d6}}
h1{{margin:0;font-size:76px;line-height:1.02;font-weight:800;letter-spacing:.03em}}
.breve{{margin:22px 0 0;font-size:34px;font-weight:700;letter-spacing:.5em;color:{CYAN}}}
.ass{{position:absolute;left:0;right:0;bottom:30px;text-align:center;font-size:18px;letter-spacing:.12em;color:#8f9bb3}}
.barra{{position:absolute;left:0;right:0;bottom:0;height:8px;background:{BRILHO}}}
</style></head><body>
<img class="logo" src="file://{os.path.join(IMG, 'ardos_logo_branco.svg')}">
<div class="txt"><p class="olho">ARDOS SPORTSWEAR</p><h1>LOJA OFICIAL<br>ARDOS</h1><p class="breve">EM BREVE</p></div>
<div class="ass">Vestimos Identidades. Entregamos Confiança.</div><div class="barra"></div>
</body></html>"""
tmp_html = os.path.join(IMG, '_banner.html'); open(tmp_html, 'w', encoding='utf-8').write(html)
async def foto():
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        await pg.goto('file://' + tmp_html); await pg.wait_for_timeout(300)
        await pg.screenshot(path=os.path.join(IMG, 'banner_compartilhamento.png')); await b.close()
asyncio.run(foto()); os.remove(tmp_html)
jpg = Image.open(os.path.join(IMG, 'banner_compartilhamento.png')).convert('RGB')
jpg.save(os.path.join(IMG, 'banner_compartilhamento.jpg'), quality=88, optimize=True, progressive=True)
os.remove(os.path.join(IMG, 'banner_compartilhamento.png'))
print('ok')
