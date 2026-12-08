"""Regénère js/monnaie-images.js à partir des PNG du dossier monnaie/.
Usage (depuis le dossier de l'application) : python3 outils/integre_images.py"""
import base64, json, os
d = {f: 'data:image/png;base64,' + base64.b64encode(open('monnaie/' + f, 'rb').read()).decode()
     for f in sorted(os.listdir('monnaie')) if f.endswith('.png')}
open('js/monnaie-images.js', 'w').write("// Généré automatiquement à partir du dossier monnaie/ (voir README) : ne pas modifier à la main.\nconst imagesMonnaie = " + json.dumps(d, indent=0) + ";\n")
print(len(d), 'images intégrées')
