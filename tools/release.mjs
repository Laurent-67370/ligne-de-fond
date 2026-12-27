// The text of the published release, that installed games read to offer the update. usage: node tools/release.mjs [name|notes] (nothing: check)
import { VERSION, BUILD, NEWS, releaseName, releaseNotes, newer } from '../src/version.js';
const what = process.argv[2];
if (what) console.log(what === 'name' ? releaseName() : releaseNotes());
else {
  const r = { name: releaseName(), body: releaseNotes() }, u = newer(r, BUILD - 1), bad = [];
  if (u?.v !== VERSION || u.b !== BUILD || u.news.join() !== NEWS.join()) bad.push('la version ou les nouveautés ne se relisent pas');
  if (newer(r, BUILD) || newer(r, BUILD + 1)) bad.push('proposée à un jeu déjà à jour');
  for (const x of [null, {}, { name: 'Ligne de Fond — APK Android' }, { message: 'Not Found' }]) if (newer(x, 1)) bad.push('fiche illisible acceptée');
  if (NEWS.length < 1 || NEWS.length > 3 || NEWS.some(n => n.length > 80)) bad.push('nouveautés : une à trois lignes de 80 signes au plus');
  console.log(bad.join('\n') || `FICHE OK ${r.name}`); process.exit(bad.length ? 1 : 0);
}
