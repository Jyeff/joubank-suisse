// Test automatique des groupements/scissions : node outils/test_groupements.mjs <dossier de l'app> logique|ui
// (nécessite Playwright et Chrome)
import { chromium } from 'playwright';
const racine = process.argv[2], logique = process.argv[3]==='logique';
const b = await chromium.launch({args:['--no-sandbox']});
const p = await b.newPage({viewport:{width:1400,height:900}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{ try{localStorage.clear()}catch(e){} });
await p.goto(`file://${racine}/index.html`); await p.waitForTimeout(800);
await p.evaluate(()=>{ console.log=()=>{}; });

if (logique) {
  const r = await p.evaluate(()=>{
    const toutes = monnaies.map(m=>m.valeur);
    // DP indépendante : nombre minimal d'éléments
    function minNb(somme, vals){ const u=5, n=somme/u, d=new Array(n+1).fill(Infinity); d[0]=0;
      for(let i=1;i<=n;i++) for(const v of vals){const w=v/u; if(w<=i&&d[i-w]+1<d[i]) d[i]=d[i-w]+1;} return d[n]; }
    const pb=[]; let nbTests=0;
    const filtres=[null,...toutes];          // null = tout affiché ; sinon valeur masquée
    for (const masquee of filtres) {
      monnaies.forEach(m=>m.afficher = m.valeur!==masquee);
      const vis = toutes.filter(v=>v!==masquee);
      const verifG = (sel)=>{ nbTests++;
        const somme=sel.reduce((a,b)=>a+b,0), res=calculeGroupement(sel), opt=minNb(somme,vis);
        const attendu = opt < sel.length;
        if (!!res !== attendu) { pb.push({masquee,sel,attendu,res:res&&res.map(m=>m.valeur)}); return; }
        if (res) { const t=res.reduce((a,m)=>a+m.valeur,0);
          if (t!==somme || res.length!==opt || res.some(m=>m.valeur===masquee) || res.some(m=>!Number.isInteger(m.valeur)))
            pb.push({masquee,sel,res:res.map(m=>m.valeur),opt}); } };
      // toutes les sélections mélangées de 2 à 5 éléments
      const rec=(debut,sel)=>{ if(sel.length>=2) verifG(sel); if(sel.length===5) return;
        for(let i=debut;i<vis.length;i++) rec(i,[...sel,vis[i]]); };
      rec(0,[]);
      // N éléments identiques, N = 2..40
      for (const v of vis) for (let n=2;n<=40;n++) verifG(new Array(n).fill(v));
      // scissions
      for (const v of vis) { nbTests++;
        const res=calculeScission(v), plusPetites=vis.filter(x=>x<v), opt=plusPetites.length?minNb(v,plusPetites):Infinity;
        const attendu = opt!==Infinity;
        if (!!res!==attendu) { pb.push({masquee,scission:v,attendu}); continue; }
        if (res && (res.reduce((a,m)=>a+m.valeur,0)!==v || res.some(m=>m.valeur>=v||m.valeur===masquee) || res.length<2))
          pb.push({masquee,scission:v,res:res.map(m=>m.valeur)});
      }
    }
    monnaies.forEach(m=>m.afficher=true);
    return {nbTests, pb: pb.slice(0,20), nbPb: pb.length};
  });
  console.log(JSON.stringify(r));
} else {
  // Tests réels dans l'interface (clics simulés sur Grouper / Scinder / Annuler)
  const r = await p.evaluate(async ()=>{
    const attendre=ms=>new Promise(r=>setTimeout(r,ms));
    const zone=()=>[...dom.divZoneMonnaie.querySelectorAll('.conteneurMonnaie')];
    const total=()=>zone().reduce((a,e)=>a+e.valeur,0);
    const vider=()=>{ zone().forEach(e=>e.remove()); };
    const pb=[]; let n=0, groupes=0;
    function minNb(somme, vals){ const u=5, k=somme/u, d=new Array(k+1).fill(Infinity); d[0]=0;
      for(let i=1;i<=k;i++) for(const v of vals){const w=v/u; if(w<=i&&d[i-w]+1<d[i]) d[i]=d[i-w]+1;} return d[k]; }
    async function essai(sel, masquee) {
      n++; vider(); deselectionne();
      const vis=monnaies.map(m=>m.valeur).filter(v=>v!==masquee);
      sel.forEach(v=>creeMonnaieAuto(v));
      zone().forEach(e=>e.classList.add('select')); checkGroupement();
      const actif=!dom.boutonGrouper.disabled, avant=total(), somme=avant;
      const opt=minNb(somme,vis), attendu=opt<sel.length;
      if (actif!==attendu) { pb.push({type:'bouton',masquee,sel,actif,attendu}); return; }
      if (!actif) return;
      groupes++; grouper(); await attendre(900);
      const apres=zone().map(e=>e.valeur);
      if (total()!==avant || apres.length!==opt || apres.some(v=>v===masquee)) pb.push({type:'résultat',masquee,sel,apres});
      annuler(); await attendre(50);
      if (total()!==avant || zone().length!==sel.length) pb.push({type:'annuler',sel});
    }
    for (const masquee of [null,100,10,200]) {
      if (masquee) { document.getElementById('checkbox'+masquee).checked=false; toggleMonnaies(); }
      const vis=monnaies.map(m=>m.valeur).filter(v=>v!==masquee);
      for (const v of vis) for (const k of [2,3,4,5,7,8,9,10]) await essai(new Array(k).fill(v), masquee);
      let graine=7; const alea=()=>{graine=(graine*16807)%2147483647; return graine/2147483647;};
      for (let t=0;t<40;t++){ const k=2+Math.floor(alea()*7); await essai(Array.from({length:k},()=>vis[Math.floor(alea()*vis.length)]), masquee); }
      // scission de chaque valeur
      for (const v of vis) { n++; vider(); creeMonnaieAuto(v); const e=zone()[0]; e.classList.add('select'); checkGroupement();
        const actif=!dom.boutonGrouper.disabled; const attendu=vis.some(x=>x<v) && minNb(v,vis.filter(x=>x<v))!==Infinity;
        if (actif!==attendu) { pb.push({type:'bouton scinder',masquee,v,actif,attendu}); continue; }
        if (!actif) continue; grouper(); await attendre(900);
        const apres=zone().map(e=>e.valeur);
        if (total()!==v || apres.length<2 || apres.some(x=>x>=v||x===masquee)) pb.push({type:'scission',masquee,v,apres}); }
      if (masquee) { document.getElementById('checkbox'+masquee).checked=true; toggleMonnaies(); }
    }
    // état périmé : 2 pièces sélectionnées puis une seule
    vider(); creeMonnaieAuto(100); creeMonnaieAuto(100); zone().forEach(e=>e.classList.add('select')); checkGroupement();
    zone()[1].classList.remove('select'); checkGroupement(); grouper(); await attendre(900);
    const ap=zone().map(e=>e.valeur).sort((a,b)=>a-b);
    if (ap.reduce((a,b)=>a+b,0)!==200) pb.push({type:'état périmé',apres:ap});
    return {n, groupes, nbPb:pb.length, pb:pb.slice(0,15)};
  });
  console.log(JSON.stringify(r));
}
console.log('erreurs JS', errs.slice(0,3));
await b.close();
