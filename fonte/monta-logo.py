import base64, json, sys
w=sys.argv[1]; out=sys.argv[2]
b=lambda p:'data:image/png;base64,'+base64.b64encode(open(p,'rb').read()).decode()
t=open(w+'/logo-anim.template.js').read()
d=json.load(open(w+'/out/logo-dados.json'))
t=t.replace('__MAPA__',b(w+'/out/logo-mapa.png')).replace('__AZ0__',b(w+'/out/azeitona-0-b.png')).replace('__AZ1__',b(w+'/out/azeitona-1-b.png')).replace('__DADOS__',json.dumps(d))
open(out,'w').write(t)
