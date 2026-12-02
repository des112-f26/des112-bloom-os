# Builds site/index.html (GitHub Pages) from cyber.html:
# phone = full screen; desktop = the app at exactly 390x844, centred on a plain white page;
# Home Screen / full-screen tags + apple-touch-icon.
import os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(root, 'cyber.html')).read()

def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

rep('<meta name="theme-color" content="#E6E7E9">', '''<meta name="theme-color" content="#060607">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Bloom OS">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="icon" type="image/png" href="apple-touch-icon.png">''')
rep('<title>Bloom Clock Cyber</title>', '<title>Bloom OS</title>')
rep('</style>\n</head>', '''
/* ===== site: on a desktop the app sits at exactly 390x844 on a plain white page (easy to restyle later) ===== */
@media (min-width:521px){
  :root{--frame-h:844px;--app-h:844px;--page-bg:#ffffff}
  html,html[data-mode],html:has(body.cy-today){background:var(--page-bg)!important}
  body,body.cy-today{min-height:100vh;overflow:auto!important;padding:24px 0;background:var(--page-bg)!important}
  .device{width:390px;height:844px;border:0;border-radius:44px;background:#060607;
    box-shadow:0 30px 70px -24px rgba(0,0,0,.35),0 0 0 1px rgba(0,0,0,.06)}
  .device::after{display:none}
}
</style>
</head>''')
out = os.path.join(root, 'site', 'index.html')
open(out, 'w').write(s)
print('ok', out, len(s))
