"""Génère des représentations originales et simplifiées des pièces et billets suisses (CHF)."""
import math, os, sys

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
FONT = "Arial, Helvetica, sans-serif"


def wreath(cx, cy, r, color, n=7):
    """Deux branches de feuilles en bas de la pièce."""
    s = []
    for side in (-1, 1):
        for i in range(n):
            a = math.radians(90 + side * (25 + i * 15))
            x = cx + r * math.cos(a)
            y = cy + r * math.sin(a)
            rot = math.degrees(a) + 90 + side * 30
            s.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="4" ry="9" fill="{color}" transform="rotate({rot:.1f} {x:.1f} {y:.1f})"/>')
    return "".join(s)


def coin(fname, main, sub, metal, reeded):
    if metal == "or":
        g = ("#fff2b0", "#e6c34a", "#a9831c")
        ink = "#7a5a0e"
    else:
        g = ("#ffffff", "#c9ced4", "#7d858e")
        ink = "#4b535c"
    edge = ""
    if reeded:
        edge = f'<circle cx="100" cy="100" r="97" fill="none" stroke="{g[2]}" stroke-width="5" stroke-dasharray="2 2.2"/>'
    main_size = 92 if len(main) == 1 else 76
    if sub:
        txt = (f'<text x="100" y="{112 if len(main)==1 else 110}" text-anchor="middle" font-family="{FONT}" font-weight="bold" font-size="{main_size}" fill="{ink}">{main}</text>'
               f'<text x="100" y="148" text-anchor="middle" font-family="{FONT}" font-weight="bold" font-size="26" fill="{ink}">{sub}</text>')
    else:
        txt = f'<text x="100" y="{128}" text-anchor="middle" font-family="{FONT}" font-weight="bold" font-size="{main_size}" fill="{ink}">{main}</text>'
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
<defs>
<radialGradient id="m" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="{g[0]}"/><stop offset="0.55" stop-color="{g[1]}"/><stop offset="1" stop-color="{g[2]}"/></radialGradient>
<path id="arc" d="M 30 100 A 70 70 0 0 1 170 100"/>
</defs>
<circle cx="100" cy="100" r="99" fill="url(#m)"/>
{edge}
<circle cx="100" cy="100" r="86" fill="none" stroke="{ink}" stroke-opacity="0.45" stroke-width="2.5"/>
<text font-family="{FONT}" font-size="15" font-weight="bold" letter-spacing="3" fill="{ink}" fill-opacity="0.8"><textPath href="#arc" startOffset="50%" text-anchor="middle">HELVETIA</textPath></text>
{wreath(100, 100, 72, ink)}
{txt}
</svg>'''
    open(os.path.join(out, fname), "w").write(svg)


coin("5-centimes.svg", "5", "", "or", False)
coin("10-centimes.svg", "10", "", "argent", True)
coin("20-centimes.svg", "20", "", "argent", True)
coin("50-centimes.svg", "½", "FR.", "argent", True)
coin("1-franc.svg", "1", "FR.", "argent", True)
coin("2-francs.svg", "2", "FR.", "argent", True)
coin("5-francs.svg", "5", "FR.", "argent", True)


def motif(theme, x, y, c):
    """Petit dessin original évoquant le thème de chaque coupure."""
    if theme == "temps":  # horloge
        return (f'<circle cx="{x}" cy="{y}" r="48" fill="none" stroke="{c}" stroke-width="7"/>'
                + "".join(f'<line x1="{x+40*math.cos(math.radians(a)):.1f}" y1="{y+40*math.sin(math.radians(a)):.1f}" x2="{x+32*math.cos(math.radians(a)):.1f}" y2="{y+32*math.sin(math.radians(a)):.1f}" stroke="{c}" stroke-width="5"/>' for a in range(0, 360, 30))
                + f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y-30}" stroke="{c}" stroke-width="7" stroke-linecap="round"/>'
                  f'<line x1="{x}" y1="{y}" x2="{x+22}" y2="{y+10}" stroke="{c}" stroke-width="7" stroke-linecap="round"/>')
    if theme == "lumiere":  # prisme
        rays = "".join(f'<line x1="{x+10}" y1="{y}" x2="{x+70}" y2="{y-30+i*15}" stroke="{c}" stroke-width="5" stroke-linecap="round"/>' for i in range(5))
        return (f'<line x1="{x-80}" y1="{y+10}" x2="{x-20}" y2="{y}" stroke="{c}" stroke-width="6" stroke-linecap="round"/>'
                f'<polygon points="{x-15},{y+40} {x+35},{y+40} {x+10},{y-40}" fill="none" stroke="{c}" stroke-width="7" stroke-linejoin="round"/>' + rays)
    if theme == "vent":  # pissenlit
        s = f'<line x1="{x}" y1="{y}" x2="{x}" y2="{y+60}" stroke="{c}" stroke-width="5"/>'
        for a in range(0, 360, 24):
            ex = x + 40 * math.cos(math.radians(a)); ey = y + 40 * math.sin(math.radians(a))
            s += f'<line x1="{x}" y1="{y}" x2="{ex:.1f}" y2="{ey:.1f}" stroke="{c}" stroke-width="3"/><circle cx="{ex:.1f}" cy="{ey:.1f}" r="5" fill="{c}"/>'
        return s
    if theme == "eau":  # vagues et goutte
        s = f'<path d="M {x} {y-50} C {x+25} {y-15} {x+25} {y+5} {x} {y+5} C {x-25} {y+5} {x-25} {y-15} {x} {y-50} Z" fill="{c}"/>'
        for i in range(3):
            yy = y + 25 + i * 16
            s += f'<path d="M {x-60} {yy} q 15 -12 30 0 t 30 0 t 30 0 t 30 0" fill="none" stroke="{c}" stroke-width="6" stroke-linecap="round"/>'
        return s
    if theme == "matiere":  # atome
        s = f'<circle cx="{x}" cy="{y}" r="9" fill="{c}"/>'
        for rot in (0, 60, 120):
            s += f'<ellipse cx="{x}" cy="{y}" rx="55" ry="20" fill="none" stroke="{c}" stroke-width="5" transform="rotate({rot} {x} {y})"/>'
        return s
    if theme == "langage":  # bulles de dialogue
        return (f'<rect x="{x-70}" y="{y-45}" width="80" height="50" rx="14" fill="none" stroke="{c}" stroke-width="7"/>'
                f'<path d="M {x-50} {y+5} l -8 20 l 25 -20" fill="{c}"/>'
                f'<rect x="{x-5}" y="{y-5}" width="75" height="48" rx="14" fill="{c}"/>'
                f'<path d="M {x+50} {y+43} l 8 20 l -25 -20" fill="{c}"/>')
    return ""


def note(valeur, largeur_mm, fond, fonce, theme):
    W = largeur_mm * 4
    H = 280
    big = str(valeur)
    fs = 120 if len(big) <= 2 else (100 if len(big) == 3 else 82)
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="{fond}"/></linearGradient>
</defs>
<rect x="0" y="0" width="{W}" height="{H}" rx="10" fill="url(#g)"/>
<rect x="0" y="0" width="70" height="{H}" rx="10" fill="{fonce}"/>
<rect x="60" y="0" width="10" height="{H}" fill="{fonce}"/>
<text x="35" y="{H/2}" transform="rotate(-90 35 {H/2})" text-anchor="middle" dominant-baseline="central" font-family="{FONT}" font-weight="bold" font-size="40" fill="#ffffff">{big}</text>
<rect x="{W-62}" y="16" width="44" height="44" fill="#d52b1e"/>
<rect x="{W-45}" y="25" width="10" height="26" fill="#ffffff"/>
<rect x="{W-53}" y="33" width="26" height="10" fill="#ffffff"/>
<text x="90" y="{fs*0.85+10:.0f}" font-family="{FONT}" font-weight="bold" font-size="{fs}" fill="{fonce}">{big}</text>
<text x="92" y="{fs*0.85+48:.0f}" font-family="{FONT}" font-weight="bold" font-size="30" fill="{fonce}">francs</text>
<g opacity="0.85">{motif(theme, W-120, 165, fonce)}</g>
<text x="92" y="{H-22}" font-family="{FONT}" font-size="17" letter-spacing="2" fill="{fonce}">BILLET DE JEU</text>
<rect x="3" y="3" width="{W-6}" height="{H-6}" rx="8" fill="none" stroke="{fonce}" stroke-width="3"/>
</svg>'''
    open(os.path.join(out, f"{valeur}-francs.svg"), "w").write(svg)


# Largeurs réelles des billets de la 9e série (hauteur commune : 70 mm)
note(10, 126, "#f7d873", "#b78700", "temps")
note(20, 130, "#f3a3ad", "#b51f3a", "lumiere")
note(50, 137, "#a8d8a0", "#2f7d34", "vent")
note(100, 144, "#a6c8ee", "#1f5ea8", "eau")
note(200, 151, "#e0b48d", "#874b1b", "matiere")
note(1000, 158, "#cdb3e6", "#5f3591", "langage")
print("ok")
