#!/usr/bin/env bash
# Refait la page banque/ : la copie en ligne de celle de blender-aliments, avec tous les modèles qu'elle montre. usage : scripts/banque.sh [dossier de la banque]
set -euo pipefail
ICI="$(cd "$(dirname "$0")/.." && pwd)"; B="$(cd "${1:-$ICI/../blender-aliments}" && pwd)"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
(cd "$B" && npx vite build --outDir "$T" --emptyOutDir --logLevel error)
rm -rf "$ICI/public/banque"; mkdir -p "$ICI/public/banque" "$ICI/public/img/vignettes"; cp -r "$T/index.html" "$T/catalogue.json" "$T/assets" "$ICI/public/banque/"; sed -i 's/<html /<html data-base="..\/" /' "$ICI/public/banque/index.html"; cp "$B"/public/img/vignettes/* "$ICI/public/img/vignettes/"
# les modèles que le site n'utilise pas lui-même, mais que cette page montre
node -e '
const fs=require("fs"),p=require("path"),[,B,S]=process.argv,c=JSON.parse(fs.readFileSync(S+"/public/banque/catalogue.json"));let n=0;
for(const m of c.modeles)for(const f of Object.keys(m.fichiers??{})){const a=p.join(S,"public",f),b=p.join(B,"public",f);if(!fs.existsSync(a)||(f.startsWith("models/supplements/")&&!fs.readFileSync(a).equals(fs.readFileSync(b)))){fs.mkdirSync(p.dirname(a),{recursive:true});fs.copyFileSync(b,a);n++}}
console.log("banque "+c.version+" : "+c.modeles.length+" modèles, "+n+" fichiers ajoutés");' "$B" "$ICI"
