"""Build the play/ UI icon set and SVG ornaments (no text in any image).

python3 tools/ui_svg.py

Writes play/ui-icons.js (sprite + helper) and refreshes the block between
`@svg-begin` and `@svg-end` in play/ui-kit.css (CSS custom properties holding
data-URI SVGs). Edit the drawings here, not in the generated outputs.
All artwork is original vector work drawn for this repo (no third-party assets).
"""
import json
import math
import re
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1] / 'play'
INK = '#4a2a14'          # walnut outline
DEFS = {
    'gold': "<linearGradient id='ui-g-gold' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff3b0'/><stop offset='.45' stop-color='#f7c948'/><stop offset='1' stop-color='#c07c10'/></linearGradient>",
    'jade': "<linearGradient id='ui-g-jade' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#8ff0be'/><stop offset='.5' stop-color='#22a26a'/><stop offset='1' stop-color='#0d5c3c'/></linearGradient>",
    'ruby': "<linearGradient id='ui-g-ruby' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ff9a8a'/><stop offset='.5' stop-color='#e2463f'/><stop offset='1' stop-color='#8e1b26'/></linearGradient>",
    'sky': "<linearGradient id='ui-g-sky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#e6f8ff'/><stop offset='.45' stop-color='#6cc7ff'/><stop offset='1' stop-color='#2559c4'/></linearGradient>",
    'cream': "<linearGradient id='ui-g-cream' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ffffff'/><stop offset='1' stop-color='#efe0c2'/></linearGradient>",
}


def gear(cx=12, cy=12, r1=9.6, r2=7.2, teeth=8):
    pts = []
    for i in range(teeth * 4):
        a = math.pi * 2 * i / (teeth * 4) - math.pi / 2
        r = r1 if i % 4 in (0, 1) else r2
        pts.append(f'{cx + r * math.cos(a):.2f},{cy + r * math.sin(a):.2f}')
    return 'M' + 'L'.join(pts) + 'Z'


def star_path(cx=12, cy=12.6, ro=9.6, ri=4.4):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        r = ro if i % 2 == 0 else ri
        pts.append(f'{cx + r * math.cos(a):.2f},{cy + r * math.sin(a):.2f}')
    return 'M' + 'L'.join(pts) + 'Z'


S = f"stroke='{INK}' stroke-width='1.5' stroke-linejoin='round'"
SHINE = "fill='#fff' opacity='.55'"
# Colour icons (rewards, currencies): gradients + walnut outline.
COLOR = {
    'coin': f"<circle cx='12' cy='12' r='9.6' fill='url(#ui-g-gold)' {S}/><circle cx='12' cy='12' r='6.6' fill='none' stroke='#b9770e' stroke-width='1.2'/><path d='{star_path(12, 12.3, 3.8, 1.8)}' fill='#b9770e'/><ellipse cx='8.6' cy='7.6' rx='2.6' ry='1.4' {SHINE} transform='rotate(-30 8.6 7.6)'/>",
    'gem': f"<path d='M12 21.2 2.6 9.3 6.6 3.8h10.8l4 5.5z' fill='url(#ui-g-sky)' {S}/><path d='M2.8 9.3h18.4M8.4 3.9 7 9.3l5 11.6 5-11.6-1.4-5.4M7 9.3l5-5.3 5 5.3' fill='none' stroke='#1d4aa8' stroke-width='.9' opacity='.7'/><path d='M6.9 4.9 4.6 8.4h3.2z' {SHINE}/>",
    'heart': f"<path d='M12 20.6s-8.2-5-8.2-10.9A4.5 4.5 0 0 1 12 7.1a4.5 4.5 0 0 1 8.2 2.6c0 5.9-8.2 10.9-8.2 10.9z' fill='url(#ui-g-ruby)' {S}/><ellipse cx='8' cy='9.4' rx='1.9' ry='1.2' {SHINE} transform='rotate(-35 8 9.4)'/>",
    'star': f"<path d='{star_path()}' fill='url(#ui-g-gold)' {S}/><path d='M12 5.6 10.7 9.6 8 9.9' fill='none' stroke='#fff' stroke-width='1.2' stroke-linecap='round' opacity='.7'/>",
    'trophy': f"<path d='M7 3.6h10v5.2a5 5 0 0 1-10 0z' fill='url(#ui-g-gold)' {S}/><path d='M7 5.4H3.9c0 3.3 1.6 5 3.8 5.3M17 5.4h3.1c0 3.3-1.6 5-3.8 5.3' fill='none' {S}/><path d='M10.6 13.6h2.8l.6 3.6h-4z' fill='url(#ui-g-gold)' {S}/><rect x='7.4' y='17.2' width='9.2' height='3.4' rx='1' fill='#8a5a2b' {S}/><path d='M9.2 5.2v3.6' stroke='#fff' stroke-width='1.3' stroke-linecap='round' opacity='.6'/>",
    'gift': f"<rect x='3.6' y='9.4' width='16.8' height='11.2' rx='1.6' fill='url(#ui-g-ruby)' {S}/><rect x='2.8' y='6.8' width='18.4' height='4' rx='1.2' fill='url(#ui-g-ruby)' {S}/><path d='M12 6.8v13.8' stroke='url(#ui-g-gold)' stroke-width='3.2'/><path d='M12 6.6c-1.8-3.6-5.6-3.4-5-1 .4 1.4 3 1.2 5 1zm0 0c1.8-3.6 5.6-3.4 5-1-.4 1.4-3 1.2-5 1z' fill='url(#ui-g-gold)' {S}/>",
    'chefhat': f"<path d='M6.6 14.6C3.4 14 2.8 9.4 6 8.4 6.4 4.8 10.4 3.6 12 6c1.6-2.4 5.6-1.2 6 2.4 3.2 1 2.6 5.6-.6 6.2V20H6.6z' fill='url(#ui-g-cream)' {S}/><path d='M6.6 16.8h10.8' stroke='{INK}' stroke-width='1.1' opacity='.55'/><path d='{star_path(12, 12.2, 2.6, 1.2)}' fill='url(#ui-g-gold)' stroke='#9a6514' stroke-width='.6'/>",
    'card': f"<rect x='5' y='2.8' width='14' height='18.4' rx='2.2' fill='url(#ui-g-cream)' {S}/><rect x='7' y='4.8' width='10' height='14.4' rx='1.2' fill='none' stroke='#c99a3d' stroke-width='.9'/><path d='M12 8c-1.4 1.8-3.4 2.7-3.4 4.5a1.8 1.8 0 0 0 3 1.3l-.5 2.1h1.8l-.5-2.1a1.8 1.8 0 0 0 3-1.3C15.4 10.7 13.4 9.8 12 8z' fill='#1e7a50'/>",
    'ticket': f"<path d='M3 7.2a1.6 1.6 0 0 1 1.6-1.6h14.8A1.6 1.6 0 0 1 21 7.2v2.2a2.6 2.6 0 0 0 0 5.2v2.2a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 16.8v-2.2a2.6 2.6 0 0 0 0-5.2z' fill='url(#ui-g-gold)' {S}/><path d='M15.2 6v12' stroke='#a8690c' stroke-width='1' stroke-dasharray='1.4 1.2'/><path d='{star_path(9.4, 12.3, 3.2, 1.5)}' fill='#fff7d6' stroke='#a8690c' stroke-width='.7'/>",
    'crown': f"<path d='M3.4 8.2 7.6 12 12 5.4l4.4 6.6 4.2-3.8-1.6 10.4H5z' fill='url(#ui-g-gold)' {S}/><path d='M5 18.2h14' stroke='{INK}' stroke-width='1.5'/><circle cx='12' cy='14' r='1.8' fill='url(#ui-g-jade)' stroke='{INK}' stroke-width='.9'/><circle cx='12' cy='5' r='1.3' fill='url(#ui-g-ruby)' stroke='{INK}' stroke-width='.8'/>",
    'lock': f"<path d='M7.6 10.6V8a4.4 4.4 0 0 1 8.8 0v2.6' fill='none' stroke='{INK}' stroke-width='3.6'/><path d='M7.6 10.6V8a4.4 4.4 0 0 1 8.8 0v2.6' fill='none' stroke='#c9ced6' stroke-width='1.8'/><rect x='5' y='10.4' width='14' height='10.4' rx='2' fill='url(#ui-g-gold)' {S}/><path d='M12 14v3' stroke='{INK}' stroke-width='2' stroke-linecap='round'/>",
    'medal': f"<path d='M7.6 2.8h3.2l2.2 6H9.8zm8.8 0h-3.2l-2.2 6h3.2z' fill='url(#ui-g-jade)' {S}/><circle cx='12' cy='14.6' r='6.4' fill='url(#ui-g-gold)' {S}/><path d='{star_path(12, 14.8, 3.6, 1.7)}' fill='#fff4c2' stroke='#a8690c' stroke-width='.7'/>",
    # Colour calendar for the 출석 tile (replaces art/ui/icon-calendar.webp, which had month letters drawn in).
    'daily': f"<rect x='3.4' y='4.6' width='17.2' height='16.4' rx='2.2' fill='url(#ui-g-cream)' {S}/><path d='M3.4 6.8a2.2 2.2 0 0 1 2.2-2.2h12.8a2.2 2.2 0 0 1 2.2 2.2v3H3.4z' fill='url(#ui-g-ruby)' {S}/><rect x='6.8' y='2.4' width='2.4' height='4.4' rx='1.2' fill='url(#ui-g-gold)' stroke='{INK}' stroke-width='1.1'/><rect x='14.8' y='2.4' width='2.4' height='4.4' rx='1.2' fill='url(#ui-g-gold)' stroke='{INK}' stroke-width='1.1'/><path d='M6.6 12.6h2.2m2.1 0h2.2m2.1 0h2.2M6.6 15.6h2.2m2.1 0h2.2' stroke='#c9a77a' stroke-width='1.6' stroke-linecap='round'/><path d='m14.2 15.8 1.8 1.8 3.4-3.6' fill='none' stroke='#1e7a50' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>",
    'chest': f"<path d='M3.6 10.4h16.8v9a1.4 1.4 0 0 1-1.4 1.4H5a1.4 1.4 0 0 1-1.4-1.4z' fill='#9a5b2a' {S}/><path d='M3.6 10.4a8.4 5.6 0 0 1 16.8 0z' fill='#b9733a' {S}/><path d='M3.6 10.4h16.8M8.4 5.6v15.2m7.2-15.2v15.2' stroke='url(#ui-g-gold)' stroke-width='1.6'/><rect x='10.4' y='9.2' width='3.2' height='4' rx='.8' fill='url(#ui-g-gold)' {S}/>",
}
# Glyphs (UI controls): single colour = currentColor, sit on buttons.
GLYPH = {
    'settings': f"<path fill-rule='evenodd' d='{gear()}M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z'/>",
    'sound': "<path d='M3.6 9.2h3.6L12 5v14l-4.8-4.2H3.6z'/><path d='M15.2 8.8a4.4 4.4 0 0 1 0 6.4M17.6 6.2a8 8 0 0 1 0 11.6' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'/>",
    'mute': "<path d='M3.6 9.2h3.6L12 5v14l-4.8-4.2H3.6z'/><path d='m15.4 9.4 5.2 5.2m0-5.2-5.2 5.2' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'/>",
    'music': "<path d='M9 17.4V5.6l10-2v11.6' fill='none' stroke='currentColor' stroke-width='2' stroke-linejoin='round'/><ellipse cx='6.6' cy='17.6' rx='3' ry='2.4'/><ellipse cx='16.6' cy='15.4' rx='3' ry='2.4'/>",
    'close': "<path d='M6.4 6.4l11.2 11.2m0-11.2L6.4 17.6' fill='none' stroke='currentColor' stroke-width='3.2' stroke-linecap='round'/>",
    'back': "<path d='M14.8 4.8 7.6 12l7.2 7.2' fill='none' stroke='currentColor' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/>",
    'next': "<path d='M9.2 4.8 16.4 12l-7.2 7.2' fill='none' stroke='currentColor' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/>",
    'play': "<path d='M7.4 4.6v14.8a.8.8 0 0 0 1.2.7l11.6-7.4a.8.8 0 0 0 0-1.4L8.6 3.9a.8.8 0 0 0-1.2.7z'/>",
    'pause': "<rect x='5.6' y='4.4' width='4.6' height='15.2' rx='1.2'/><rect x='13.8' y='4.4' width='4.6' height='15.2' rx='1.2'/>",
    'speed': "<path d='M2.8 5.6v12.8a.7.7 0 0 0 1.1.6L12 13.2v5.2a.7.7 0 0 0 1.1.6l9-6.4a.7.7 0 0 0 0-1.2l-9-6.4a.7.7 0 0 0-1.1.6v5.2L3.9 5a.7.7 0 0 0-1.1.6z'/>",
    'info': "<path fill-rule='evenodd' d='M12 2.6a9.4 9.4 0 1 1 0 18.8 9.4 9.4 0 0 1 0-18.8zm-1.4 8.2v6.8h2.8v-6.8zM12 6.2a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2z'/>",
    'help': "<path fill-rule='evenodd' d='M12 2.6a9.4 9.4 0 1 1 0 18.8 9.4 9.4 0 0 1 0-18.8zm0 13.4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm.1-10.2c-2.3 0-3.8 1.3-3.9 3.3h2.6c.1-.8.6-1.2 1.3-1.2s1.2.4 1.2 1c0 1.5-2.6 1.4-2.6 4.2h2.5c0-1.9 2.8-2 2.8-4.4 0-1.8-1.5-2.9-3.9-2.9z'/>",
    'mission': "<path fill-rule='evenodd' d='M8.4 3.2h7.2v1.6h2.6A1.6 1.6 0 0 1 19.8 6.4v13.4a1.6 1.6 0 0 1-1.6 1.6H5.8a1.6 1.6 0 0 1-1.6-1.6V6.4a1.6 1.6 0 0 1 1.6-1.6h2.6zm.2 9.4-1.6 1.6 3.4 3.4 6.4-6.4-1.6-1.6-4.8 4.8z'/>",
    'calendar': "<path fill-rule='evenodd' d='M7 2.6h2.2v2H14.8v-2H17v2h1.6a1.6 1.6 0 0 1 1.6 1.6v13.6a1.6 1.6 0 0 1-1.6 1.6H5.4a1.6 1.6 0 0 1-1.6-1.6V6.2a1.6 1.6 0 0 1 1.6-1.6H7zM6 9.4v10h12v-10zm2 2h3v3H8z'/>",
    'shop': "<path d='M3.2 9.2 4.8 4h14.4l1.6 5.2a2.6 2.6 0 0 1-4.4 1.6 2.6 2.6 0 0 1-4.4 0 2.6 2.6 0 0 1-4.4 0 2.6 2.6 0 0 1-4.4-1.6z'/><path fill-rule='evenodd' d='M5 12.4a4 4 0 0 0 2.2.2V20H11v-4.4h2V20h3.8v-7.4a4 4 0 0 0 2.2-.2V21.6H5z'/>",
    'plus': "<path d='M12 5v14M5 12h14' fill='none' stroke='currentColor' stroke-width='3.4' stroke-linecap='round'/>",
    'check': "<path d='m4.8 12.6 4.6 4.6 9.8-10' fill='none' stroke='currentColor' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/>",
    'swap': "<path d='M4 8.4h13.2m-3.6-3.8 3.8 3.8-3.8 3.8M20 15.6H6.8m3.6-3.8-3.8 3.8 3.8 3.8' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'/>",
    'refresh': "<path d='M19 8.4A7.6 7.6 0 0 0 5 9.6M5 15.6A7.6 7.6 0 0 0 19 14.4' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round'/><path d='M19.8 3.8v5.4h-5.4zM4.2 20.2v-5.4h5.4z'/>",
    'home': "<path d='M12 3.2 2.6 11.4h2.6v9.2h5v-6h3.6v6h5v-9.2h2.6z'/>",
    'book': "<path fill-rule='evenodd' d='M4 4.4c2.8-.6 5.6-.2 8 1.4 2.4-1.6 5.2-2 8-1.4v14.4c-2.8-.6-5.6-.2-8 1.4-2.4-1.6-5.2-2-8-1.4zm7 3c-1.6-.8-3.4-1-5-.8v9.6c1.6-.2 3.4 0 5 .8z'/>",
    'menu': "<path d='M4.4 6.4h15.2M4.4 12h15.2M4.4 17.6h15.2' fill='none' stroke='currentColor' stroke-width='2.6' stroke-linecap='round'/>",
}
# Ornaments for frames (gold/jade, fixed colours that sit well on every theme).
ORN = {
    'corner': f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><defs>{DEFS['gold']}{DEFS['jade']}</defs><path d='M4 36V14A10 10 0 0 1 14 4h22' fill='none' stroke='{INK}' stroke-width='6' stroke-linecap='round'/><path d='M4 36V14A10 10 0 0 1 14 4h22' fill='none' stroke='url(#ui-g-gold)' stroke-width='3.4' stroke-linecap='round'/><path d='M11 28c0-9 7-17 17-17' fill='none' stroke='url(#ui-g-gold)' stroke-width='1.8' stroke-linecap='round'/><path d='M16 30c2-3 1-6-2-7M30 16c-3 2-6 1-7-2' fill='none' stroke='url(#ui-g-gold)' stroke-width='1.6' stroke-linecap='round'/><circle cx='12' cy='12' r='5' fill='url(#ui-g-jade)' stroke='{INK}' stroke-width='1.4'/><circle cx='10.6' cy='10.4' r='1.6' fill='#d8ffe9'/></svg>",
    'cloud': "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 56'><g fill='none' stroke='#6b4a2e' stroke-width='1.6' stroke-linecap='round' opacity='.09'><path d='M6 40c0-7 9-9 13-4 1-8 14-9 15 0 5-3 11 0 10 6M28 46h-22'/><path d='M54 16c0-6 8-8 11-3 1-7 12-8 13 0 4-3 10 0 9 5M74 21H54'/><path d='M17 36c3-2 6 0 5 3M66 12c3-2 6 0 5 3'/></g></svg>",
    'diamond': f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 12'><defs>{DEFS['gold']}</defs><path d='M1 6h7M16 6h7' stroke='url(#ui-g-gold)' stroke-width='1.6' stroke-linecap='round'/><path d='M12 1.4 16.4 6 12 10.6 7.6 6z' fill='url(#ui-g-gold)' stroke='{INK}' stroke-width='1'/></svg>",
    'check': "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='m5 12.6 4.4 4.4L19 7.4' fill='none' stroke='#fffbe8' stroke-width='3.6' stroke-linecap='round' stroke-linejoin='round'/></svg>",
    'chevron': f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='m6 9 6 6 6-6' fill='none' stroke='{INK}' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/></svg>",
    'x': "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M6.6 6.6l10.8 10.8m0-10.8L6.6 17.4' fill='none' stroke='#3a2210' stroke-width='5' stroke-linecap='round' opacity='.45' transform='translate(0 1)'/><path d='M6.6 6.6l10.8 10.8m0-10.8L6.6 17.4' fill='none' stroke='#fff7e0' stroke-width='3.4' stroke-linecap='round'/></svg>",
    'stripes': "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><path d='M-4 20 20-4M4 20 20 4M-4 12 12-4' stroke='#fff' stroke-width='3' opacity='.18'/></svg>",
}
_C = ORN['corner']
for _k, _tf in {'corner-tl': '', 'corner-tr': 'translate(40 0) scale(-1 1)', 'corner-bl': 'translate(0 40) scale(1 -1)',
                'corner-br': 'translate(40 40) scale(-1 -1)'}.items():
    _head, _body = _C.split('</defs>', 1)
    ORN[_k] = _head + '</defs>' + (f"<g transform='{_tf}'>" + _body.replace('</svg>', '</g></svg>') if _tf else _body)
del ORN['corner']
# Emoji used as UI icons → icon name (helper swaps these in UI chrome only).
EMOJI = {
    '💰': 'coin', '🪙': 'coin', '💎': 'gem', '❤️': 'heart', '❤': 'heart', '⭐': 'star', '🌟': 'star',
    '⚙️': 'settings', '⚙': 'settings', '🔊': 'sound', '🔈': 'sound', '🔇': 'mute', '🎵': 'music', '🎶': 'music',
    '✕': 'close', '✖': 'close', '❌': 'close', '◀': 'back', '←': 'back', '▶': 'play', '⏸': 'pause',
    '⏩': 'speed', 'ℹ️': 'info', 'ℹ': 'info', '❓': 'help', '🛒': 'shop', '🏪': 'shop', '🎁': 'gift',
    '📜': 'mission', '📋': 'mission', '📅': 'calendar', '🗓': 'calendar', '🔒': 'lock', '🏆': 'trophy',
    '🃏': 'card', '👨‍🍳': 'chefhat', '🧑‍🍳': 'chefhat', '🎫': 'ticket', '🎟️': 'ticket', '🎟': 'ticket',
    '👑': 'crown', '🏅': 'medal', '🎖': 'medal', '🔄': 'swap', '🔁': 'refresh', '🏠': 'home', '📖': 'book', '📕': 'book',
}


def defs_for(markup):
    return ''.join(v for k, v in DEFS.items() if f'ui-g-{k}' in markup)


def svg(markup, color=None):
    style = f" fill='{color}'" if color else ''
    return f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'{style}><defs>{defs_for(markup)}</defs>{markup}</svg>"


def uri(s):
    return 'url("data:image/svg+xml,' + quote(s, safe=" ='/:,.-#()") .replace('#', '%23') + '")'


def build_css():
    lines = [' /* @svg-begin (generated by tools/ui_svg.py — do not edit by hand) */', ' :root {']
    for k, v in ORN.items():
        lines.append(f'  --ui-svg-{k}:{uri(v)};')
    for k, v in COLOR.items():
        lines.append(f'  --ui-i-{k}:{uri(svg(v))};')
    for k, v in GLYPH.items():  # glyphs as masks: paint with background-color
        lines.append(f'  --ui-i-{k}:{uri(svg(v, "#000"))};')
    lines += [' }', ' /* @svg-end */']
    return '\n'.join(lines)


def build_js():
    symbols = ''.join(f"<symbol id='ui-i-{k}' viewBox='0 0 24 24'>{v}</symbol>" for k, v in COLOR.items())
    symbols += ''.join(f"<symbol id='ui-i-{k}' viewBox='0 0 24 24' fill='currentColor'>{v}</symbol>" for k, v in GLYPH.items())
    sprite = f"<svg xmlns='http://www.w3.org/2000/svg' aria-hidden='true' style='position:absolute;width:0;height:0;overflow:hidden'><defs>{''.join(DEFS.values())}</defs>{symbols}</svg>"
    return f"""// Generated by tools/ui_svg.py — edit the drawings there. Original vector art, no text inside.
// API (see /mnt/project-files/ui-design/design-system.md):
//   nyamIcon('coin')                    -> '<svg class="ui-ico ui-ico--coin">…</svg>' string
//   nyamIcon.el('settings',{{label:'설정'}}) -> SVGElement (aria-hidden unless a label is given)
//   nyamIcon.names()                     -> list of icon names
//   nyamIcon.swap(root[, selector])      -> replace emoji used as UI icons inside UI chrome (buttons, title bands,
//                                          chips, tabs, [data-ui-icons]) with sprite icons; in-game text is skipped.
//   nyamIcon.emoji                       -> emoji → icon-name map
(()=>{{
 'use strict';
 const SPRITE={json.dumps(sprite, ensure_ascii=False)};
 const COLOR={json.dumps(sorted(COLOR))},GLYPH={json.dumps(sorted(GLYPH))};
 const EMOJI={json.dumps(EMOJI, ensure_ascii=False)};
 const CHROME='button,[role=button],[role=tab],.ui-btn,.ui-tab,.ui-chip,.ui-titlebar,.sheetHead h2,.collectionHead h2,#battleDialogTitle,[data-ui-icons]';
 const SKIP='#field,#slots,#log,.recipesall,.ranktable,.jokerchoice .options,[data-ui-icons=off],textarea,input';
 const keys=Object.keys(EMOJI).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${{}}()|[\\]\\\\]/g,'\\\\$&'));
 const pattern=new RegExp('('+keys.join('|')+')\\uFE0F?','g');
 function mount(){{
  if(document.getElementById('uiIconSprite'))return;
  const box=document.createElement('div');box.id='uiIconSprite';box.setAttribute('aria-hidden','true');box.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';box.innerHTML=SPRITE;
  (document.body||document.documentElement).prepend(box);
 }}
 function markup(name,opt={{}}){{
  const label=opt.label?` role="img" aria-label="${{String(opt.label).replace(/"/g,'&quot;')}}"`:' aria-hidden="true"';
  return `<svg class="ui-ico ui-ico--${{name}}${{opt.className?' '+opt.className:''}}"${{label}} focusable="false"><use href="#ui-i-${{name}}"/></svg>`;
 }}
 function nyamIcon(name,opt){{mount();return markup(name,opt)}}
 nyamIcon.el=(name,opt)=>{{const t=document.createElement('template');t.innerHTML=nyamIcon(name,opt);return t.content.firstElementChild}};
 nyamIcon.names=()=>COLOR.concat(GLYPH);
 nyamIcon.colour=name=>COLOR.includes(name);
 nyamIcon.emoji=EMOJI;
 nyamIcon.swap=(root=document,selector=CHROME)=>{{
  mount();let count=0;
  const hosts=[...(root.matches?.(selector)?[root]:[]),...root.querySelectorAll(selector)];
  for(const host of hosts){{
   if(host.closest(SKIP))continue;
   const walker=document.createTreeWalker(host,NodeFilter.SHOW_TEXT);const nodes=[];
   while(walker.nextNode())if(pattern.test(walker.currentNode.nodeValue)){{pattern.lastIndex=0;nodes.push(walker.currentNode)}}
   for(const node of nodes){{
    if(node.parentElement.closest('svg,'+SKIP))continue;
    const frag=document.createDocumentFragment();let last=0;const text=node.nodeValue;
    text.replace(pattern,(m,e,i)=>{{frag.append(text.slice(last,i),nyamIcon.el(EMOJI[e]));last=i+m.length;count++;return m}});
    frag.append(text.slice(last));node.replaceWith(frag);
   }}
  }}
  return count;
 }};
 window.nyamIcon=nyamIcon;
 if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{{once:true}});
}})();
"""


def main():
    (ROOT / 'ui-icons.js').write_text(build_js(), encoding='utf-8')
    css_path = ROOT / 'ui-kit.css'
    css = css_path.read_text(encoding='utf-8')
    block = build_css()
    new, n = re.subn(r' /\* @svg-begin.*?/\* @svg-end \*/', lambda m: block, css, flags=re.S)
    if not n:
        raise SystemExit('ui-kit.css has no @svg-begin/@svg-end block')
    css_path.write_text(new, encoding='utf-8')
    print('icons:', len(COLOR) + len(GLYPH), 'ornaments:', len(ORN))


if __name__ == '__main__':
    main()
