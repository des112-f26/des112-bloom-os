"""Make the Artifact copy of index.html: strip the document wrapper (the host adds its own)."""
import sys, re, os
src, out = sys.argv[1], sys.argv[2]
s = open(src).read()
s = re.sub(r'<!doctype html>\s*<html[^>]*>\s*<head>\s*', '', s, flags=re.I)
s = s.replace('<meta charset="utf-8">\n', '').replace('<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n', '')
s = s.replace('<title>Bloom Clock</title>', '<title>Bloom Clock</title>\n<meta name="claude:viewport-fit-sides" content="cover">', 1)
s = s.replace('</head>\n<body>\n', '', 1)
s = re.sub(r'</body>\s*</html>\s*$', '', s)
assert '<html' not in s and '<body' not in s and '<head>' not in s and '</head>' not in s
os.makedirs(os.path.dirname(out), exist_ok=True)
open(out, 'w').write(s)
print('ok', len(s))
