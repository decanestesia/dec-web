#!/usr/bin/env python3
"""ver-dosis.py CATEGORIA [CATEGORIA…] — imprime las dosis de una categoría en
una línea por fila, para leerlas de corrido durante una auditoría."""
import json, sys
d = json.load(open('public/drugs-full.json'))
for c in sys.argv[1:]:
    print('\n#####', c)
    for x in d['drugs']:
        if c.lower() not in x['category'].lower(): continue
        print('==', x['name'])
        seen = set()
        for q in d['detail'][str(x['id'])].get('dosing') or []:
            g = lambda k: '' if q.get(k) in (None, '') else str(q[k])
            s = f"{g('indication')}|{g('population')}|{g('route')}|{g('dose_min')}-{g('dose_max')} {g('dose_unit')}|{g('frequency')}|máx {g('max_daily_dose')} {g('max_daily_unit')}|{g('notes')}"
            if s not in seen: seen.add(s); print('  ', s[:300])
