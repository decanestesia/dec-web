#!/usr/bin/env python3
"""auditar-datos.py — comprobaciones automáticas de public/drugs-full.json.
Uso: python3 scripts/auditar-datos.py [--json salida.json]
No corrige nada: lista hallazgos por tipo para revisión."""
import json, re, sys, collections
d = json.load(open('public/drugs-full.json'))
name = {str(x['id']): x['name'] for x in d['drugs']}
H = collections.defaultdict(list)
def add(t, i, m): H[t].append({'id': i, 'farmaco': name.get(i, i), 'detalle': m})
def f(x):
    try: return float(x)
    except (TypeError, ValueError): return None
ns = collections.Counter(re.sub(r'\W+', '', x['name'].lower()) for x in d['drugs'])
for x in d['drugs']:
    if ns[re.sub(r'\W+', '', x['name'].lower())] > 1: add('farmaco_repetido', str(x['id']), x['category'])
KEYS = {'pharmacology': ('property', 'value', 'details'), 'adverse_effects': ('effect', 'severity', 'frequency'),
        'warnings': ('type', 'description'), 'brands': ('brand_name', 'country', 'manufacturer'),
        'dosing': ('indication', 'population', 'route', 'dose_min', 'dose_max', 'dose_unit', 'frequency', 'notes'),
        'presentations': ('form', 'strength', 'volume', 'route', 'packaging')}
EN = re.compile(r'\b(the|and|with|patients?|should|dose|daily|every|weight|renal impairment|treatment|avoid|use with|increased|children|adults?|loading|maintenance|bolus dose)\b', re.I)
TILDE = re.compile(r'\b(infusion|administracion|precaucion|contraindicacion|dilucion|solucion|reaccion|hipotension|hipertension|depresion|sedacion|inyeccion|concentracion|eliminacion|absorcion|insuficiencia hepatica|insuficiencia cardiaca|rapida|rapido|maximo|maxima|minimo|via oral intravenosa|cronico|cronica|clinico|clinica|farmaco|pediatrico|pediatrica|segun|despues|tambien|mas de|dia|dias|razon|duracion|indicacion|induccion|perfusion|anestesico|analgesico|musculo|cardiaco|cardiaca|plasmatica|hepatico|hepatica)\b', re.I)
def walk(o, p=''):
    if isinstance(o, dict):
        for k, v in o.items(): yield from walk(v, f'{p}.{k}')
    elif isinstance(o, list):
        for n, v in enumerate(o): yield from walk(v, f'{p}[{n}]')
    elif isinstance(o, str): yield p, o
SKIP = re.compile(r'smiles|inchi|formula|manufacturer|brand_name|country|\.id$|drug_id|created|updated|url|severity|type$|category_icon')
core = {str(x['id']): x for x in d['drugs']}
for i, r in d['detail'].items():
    for k, cols in KEYS.items():
        seen = collections.Counter(tuple(str(q.get(c)) for c in cols) for q in r.get(k) or [])
        for key, n in seen.items():
            if n > 1: add('fila_duplicada', i, f'{k} x{n}: {key[0]}')
    for q in r.get('dosing') or []:
        lo, hi, mx = f(q.get('dose_min')), f(q.get('dose_max')), f(q.get('max_daily_dose'))
        tag = f"{q.get('indication')} | {q.get('population')} | {q.get('route')} | {lo}-{hi} {q.get('dose_unit')} | {q.get('frequency')} | max {mx} {q.get('max_daily_unit')}"
        if lo is not None and hi is not None and lo > hi: add('dosis_min_mayor_max', i, tag)
        if any(v is not None and v < 0 for v in (lo, hi, mx)): add('dosis_negativa', i, tag)
        if lo and hi and hi / lo >= 50: add('rango_x50', i, tag)
        if (lo or hi) and not q.get('dose_unit'): add('dosis_sin_unidad', i, tag)
        if mx and hi and q.get('dose_unit') == q.get('max_daily_unit') and hi > mx: add('dosis_supera_max_diario', i, tag)
        if lo is None and hi is None and not q.get('notes'): add('dosis_vacia', i, tag)
        if not q.get('route'): add('dosis_sin_via', i, tag)
    m = r.get('molecular')
    m = m[0] if isinstance(m, list) and m else m
    if m:
        pb = re.findall(r'\d+(?:\.\d+)?', str(m.get('protein_binding') or ''))
        if any(float(z) > 100 for z in pb): add('union_proteica_mayor_100', i, str(m.get('protein_binding')))
        A = dict(H=1.008,C=12.011,N=14.007,O=15.999,S=32.06,P=30.974,F=18.998,Cl=35.45,Br=79.904,I=126.904,Na=22.99,K=39.098,Ca=40.078,Mg=24.305,Fe=55.845,Zn=65.38,Li=6.94,Pt=195.084,B=10.81,Co=58.933,Al=26.982,Si=28.085,Se=78.971,Au=196.967,As=74.922,Gd=157.25,Xe=131.293,Ag=107.868,Bi=208.98,Mn=54.938,Cr=51.996,Cu=63.546,Ba=137.327,Tc=98,Sb=121.76,Lu=174.967)
        fo = (m.get('formula') or '').translate(str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789')).strip(); mw = f(m.get('molecular_weight'))
        if fo and mw and re.fullmatch(r'(?:[A-Z][a-z]?\d*)+', fo):
            p = re.findall(r'([A-Z][a-z]?)(\d*)', fo)
            if all(e in A for e, _ in p):
                calc = sum(A[e] * int(n or 1) for e, n in p)
                if abs(calc - mw) / mw > 0.01: add('peso_molecular_no_cuadra', i, f'{fo} = {calc:.1f}, ficha {mw}')
    for p, s in list(walk({k: v for k, v in r.items() if k != 'drug_id'})) + list(walk({k: core[i].get(k) for k in ('name','description','mechanism_of_action')})):
        if SKIP.search(p): continue
        if TILDE.search(s): add('tilde', i, f'{p}: …{s[max(0,TILDE.search(s).start()-25):TILDE.search(s).end()+25]}…')
        if len(EN.findall(s)) >= 2: add('texto_en_ingles', i, f'{p}: {s[:140]}')
        if re.search(r'\ufffd|Ã.|Â[^\w]|&\w+;|\bundefined\b|\bnull\b|\bNaN\b|TODO|lorem', s): add('texto_roto', i, f'{p}: {s[:120]}')
        if re.search(r'  |\s[,;.](?=\s|$)|\(\s|\s\)|,,|\.\.(?!\.)', s): add('espacios_puntuacion', i, f'{p}: {s[:120]}')
        if s.count('(') != s.count(')'): add('parentesis', i, f'{p}: {s[:160]}')
        if re.search(r'\b(\w{3,}) \1\b', s, re.I): add('palabra_repetida', i, f"{p}: {re.search(r'.{0,20}\b(\w{3,}) \1\b.{0,20}', s, re.I).group(0)}")
        if re.search(r'\d,\d{1,2}(?!\d)', s) and re.search(r'mg|mcg|µg|g/|mL|%', s): add('coma_decimal', i, f'{p}: {s[:110]}')
for x in r.get('interactions') or []: pass
sev = collections.Counter()
if '--json' in sys.argv: json.dump(H, open(sys.argv[sys.argv.index('--json') + 1], 'w'), ensure_ascii=False, indent=1)
for t, l in sorted(H.items(), key=lambda z: -len(z[1])):
    print(f'\n## {t}: {len(l)}')
    for q in l[:7]: print('  ', q['farmaco'], '—', q['detalle'][:230])
