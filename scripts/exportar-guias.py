#!/usr/bin/env python3
"""Exporta guías, algoritmos y páginas de lectura a un JSON estructurado para la app
nativa de Android. Lee el HTML del servidor local (DEC_SIN_MURO=1 npm run dev), así
que Android muestra exactamente el texto de la web: una sola redacción que revisar.

Uso: python3 scripts/exportar-guias.py <salida.json> [http://localhost:3000]
De las calculadoras exporta solo tablas, notas y fuentes (el cálculo va en Kotlin).
Bloques: h (título), p, tabla, aviso (info|warn|danger|ok), paso, lista, fuente.
Negrita marcada como **texto**.
"""
import json, pathlib, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser

SALIDA, BASE = pathlib.Path(sys.argv[1]), (sys.argv[2] if len(sys.argv) > 2 else "http://localhost:3000")
RAIZ = pathlib.Path(__file__).resolve().parent.parent / "src/app"
VOID = {"br", "img", "hr", "input", "meta", "link", "path", "circle", "rect", "line", "polyline", "polygon", "use", "stop", "ellipse"}
BLOQUE = {"p", "div", "table", "ul", "ol", "section", "header", "h1", "h2", "h3", "h4", "details", "summary", "article", "li", "figure", "dl", "dt", "dd", "blockquote"}
ICONO = {"ℹ": "info", "⚠": "warn", "⛔": "danger", "✓": "ok"}
OMITIR = {"script", "style", "svg", "nav", "button", "input", "select", "footer", "label", "textarea"}

class N:
    def __init__(self, t, a): self.t, self.a, self.c = t, dict(a), []
class P(HTMLParser):
    def __init__(self): super().__init__(); self.r = N("root", {}); self.st = [self.r]
    def handle_starttag(self, t, a):
        n = N(t, a); self.st[-1].c.append(n)
        if t not in VOID: self.st.append(n)
    def handle_startendtag(self, t, a): self.st[-1].c.append(N(t, a))
    def handle_endtag(self, t):
        for i in range(len(self.st) - 1, 0, -1):
            if self.st[i].t == t: del self.st[i:]; break
    def handle_data(self, d): self.st[-1].c.append(d)

def busca(n, t):
    for c in n.c:
        if isinstance(c, N):
            r = c if c.t == t else busca(c, t)
            if r: return r
def marca(n):
    if isinstance(n, str): return n
    if n.t in OMITIR: return ""
    if n.t == "br": return "\n"
    s = "".join(marca(c) for c in n.c)
    if n.t in ("b", "strong") and s.strip():
        return re.sub(r"^(\s*)(.*?)(\s*)$", r"\1**\2**\3", s.replace("**", ""), flags=re.S)
    return s
def limpia(s): return re.sub(r" *\n *", "\n", re.sub(r"[ \t\r\f\v]+", " ", s)).replace("****", "").strip()
def texto(n): return limpia(marca(n))
def liso(n): return texto(n).replace("**", "")
def clase(n): return (n.a.get("class") or "").split()
def tiene_bloque(n): return any(isinstance(c, N) and c.t not in OMITIR and (c.t in BLOQUE or tiene_bloque(c)) for c in n.c)

def tabla(n):
    filas = []
    def rec(x):
        for c in x.c:
            if isinstance(c, N):
                if c.t == "tr": filas.append([k for k in c.c if isinstance(k, N) and k.t in ("td", "th")])
                else: rec(c)
    rec(n)
    cab = [liso(c) for c in filas[0]] if filas and all(c.t == "th" for c in filas[0]) else []
    return {"t": "tabla", "cab": cab, "filas": [[texto(c) for c in f] for f in (filas[1:] if cab else filas)]}

def bloques(n, out):
    suelto = []
    def vacia():
        s = limpia("".join(marca(c) for c in suelto)); suelto.clear()
        if s: out.append({"t": "p", "x": s})
    for c in n.c:
        if isinstance(c, str) or (c.t not in BLOQUE and not tiene_bloque(c)):
            if not (isinstance(c, N) and c.t in OMITIR): suelto.append(c)
            continue
        vacia()
        if c.t in OMITIR or "miga" in clase(c): continue
        st = c.a.get("style") or ""
        if c.t in ("h1", "h2", "h3", "h4"): out.append({"t": "h", "n": int(c.t[1]), "x": liso(c)})
        elif c.t == "table": out.append(tabla(c))
        elif c.t in ("ul", "ol"):
            it = [texto(x) for x in c.c if isinstance(x, N) and x.t == "li"]
            out.append({"t": "lista", "orden": c.t == "ol", "items": [i for i in it if i]})
        elif "panel" in clase(c):
            hijos = [x for x in c.c if isinstance(x, N)]
            cuerpo = hijos[0] if len(hijos) == 1 else c
            h = [x for x in cuerpo.c if isinstance(x, N)]
            ico = liso(h[0]) if h and h[0].t == "span" else ""
            if ico in ICONO: 
                sub = []; bloques(N("x", {}) if len(h) < 2 else h[1], sub); out.append({"t": "aviso", "v": ICONO[ico], "b": sub})
            elif ico and len(ico) <= 3 and len(h) > 1:
                sub = []; [bloques(x, sub) for x in h[1:]]; out.append({"t": "paso", "n": ico, "b": sub})
            else:
                sub = []; bloques(c, sub); out.append({"t": "caja", "b": sub})
        elif not tiene_bloque(c):
            s = texto(c)
            if not s: continue
            hs = [x for x in c.c if isinstance(x, N)]
            if hs and all("tag" in clase(x) for x in hs): out.append({"t": "etiquetas", "items": [liso(x) for x in hs]})
            elif "mono" in clase(c) and "--text-3" in st: out.append({"t": "fuente", "x": s.replace("**", "")})
            elif re.search(r"font-weight:[6-9]00", st) and len(s) < 140: out.append({"t": "h", "n": 4, "x": s.replace("**", "")})
            else: out.append({"t": "p", "x": s})
        else: bloques(c, out)
    vacia()

def pagina(ruta):
    p = P(); p.feed(urllib.request.urlopen(BASE + ruta, timeout=60).read().decode("utf-8")); m = busca(p.r, "main") or p.r
    B = []; bloques(m, B)
    # número de sección «01» suelto antes del h2: sobra en móvil
    B = [b for i, b in enumerate(B) if not (b["t"] == "p" and re.fullmatch(r"(\*\*)?\d{1,2}(\*\*)?", b["x"]))]
    i = next((k for k, b in enumerate(B) if b["t"] == "h" and b["n"] == 1), None)
    assert i is not None, ruta
    tit = B[i]["x"]; sub = ""; tags = []; B = B[i + 1:]
    while B and (B[0]["t"] == "etiquetas" or (not sub and B[0]["t"] == "fuente")):
        if B[0]["t"] == "etiquetas": tags += B[0]["items"]
        else: sub = B[0]["x"]
        B.pop(0)
    crudo = len(re.sub(r"\s", "", liso(m))); usado = len(re.sub(r"[\s*]", "", tit + sub + "".join(tags) + "".join(plano(b) for b in B)))
    return {"id": ruta.strip("/"), "titulo": tit, "sub": sub, "tags": tags, "bloques": B}, usado / crudo
def plano(b):
    if b["t"] == "tabla": return "".join(b["cab"]) + "".join("".join(f) for f in b["filas"])
    return b.get("x", "") + "".join(b.get("items", [])) + "".join(plano(x) for x in b.get("b", [])) + (b["n"] if b["t"] == "paso" else "")

rutas = [f"/{g}/{d.name}" for g in ("guias", "algoritmos") for d in sorted((RAIZ / g).iterdir()) if d.is_dir()]
def notas(ruta):
    """De una calculadora solo interesa lo que no se calcula: tablas, notas y fuentes."""
    p, _ = pagina(ruta); B = p["bloques"]; out = []; fuentes = False
    for b in B:
        x = b.get("x", "")
        if x.startswith("‹"): continue
        if b["t"] in ("p", "h") and x.strip("*").lower() in ("fuentes", "referencias", "fuente", "fuentes de los scores"): fuentes = True; out.append({"t": "h", "n": 3, "x": "Fuentes"}); continue
        if fuentes: out.append({"t": "fuente", "x": x} if x else b); continue
        if b["t"] == "caja" and b["b"]:
            tit = b["b"][0].get("x", "").strip("*"); resto = b["b"][1:]
            if len(tit) > 110: tit, resto = "", b["b"]
            hay = any(k["t"] in ("tabla", "lista", "aviso", "paso") or len(k.get("x", "")) > 160 for k in resto)
            if re.match(r"(fuentes|referencias)$", tit, re.I): hay = False
            if hay and not re.match(r"(par[áa]metros|datos|resultado|paciente|f[áa]rmaco y|bolo|infusi[óo]n)", tit, re.I):
                out += ([{"t": "h", "n": 3, "x": tit}] if tit else []) + resto
            elif re.match(r"(fuentes|referencias)$", tit, re.I):
                out += [{"t": "h", "n": 3, "x": "Fuentes"}] + [{"t": "fuente", "x": k["x"]} for k in resto if k.get("x")] + [{"t": "fuente", "x": i} for k in resto for i in k.get("items", [])]
        elif b["t"] == "fuente" and x.startswith("Fuentes:"): out += [{"t": "h", "n": 3, "x": "Fuentes"}, {"t": "fuente", "x": x[8:].strip()}]
        elif "PMID" in x: out.append({"t": "fuente", "x": x.lstrip("· ")})
        elif b["t"] in ("tabla", "lista", "aviso"): out.append(b)
    p["bloques"] = out; return p

rutas_calc = [f"/calculadoras/{d.name}" for d in sorted((RAIZ / "calculadoras").iterdir()) if d.is_dir()] + ["/calculadora", "/tci", "/valoracion"]
rutas += ["/eeg", "/legal/aviso-medico", "/legal/privacidad", "/legal/terminos"]
if __name__ == "__main__":
    R = list(ThreadPoolExecutor(3).map(pagina, rutas))
    C = list(ThreadPoolExecutor(3).map(notas, rutas_calc))
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    SALIDA.write_text(json.dumps({"paginas": [r[0] for r in R], "calculadoras": C}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    for r, c in R:
        if c < .97: print(f"cobertura {c:.0%} {r['id']}")
    for c in C:
        if not any(b["t"] == "fuente" for b in c["bloques"]): print("sin fuentes:", c["id"])
    print(len(R), "páginas ·", len(C), "calculadoras ·", SALIDA.stat().st_size // 1024, "KB")
