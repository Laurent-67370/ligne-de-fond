// The only place where the version is written: android/app/build.gradle.kts reads it from here.
export const VERSION = '3.7', BUILD = 34;
// What is new, in two short lines: shown by the older versions that offer this one.
export const NEWS = ['Revers slicé refait : raquette derrière la tête, bras ouverts à la fin', 'Coup droit et revers affinés d’après une vidéo au ralenti'];
// The published release carries the version and its news, along with the APK (tools/release.mjs writes it).
export const releaseName = () => `Ligne de Fond ${VERSION} (${BUILD})`;
export const releaseNotes = () => `${NEWS.map(n => `- ${n}`).join('\n')}\n\nTéléchargez ligne-de-fond.apk sur votre téléphone, ouvrez-le et autorisez l'installation depuis cette source.`;
// The other way round. null unless it is newer than this game.
export function newer(r, build = BUILD) {
  const m = /^Ligne de Fond (\d[\d.]{0,9}) \((\d{1,6})\)$/.exec(r?.name || ''); if (!m || +m[2] <= build) return null;
  return { v: m[1], b: +m[2], news: String(r.body || '').split(/\r?\n/).filter(l => l.startsWith('- ')).slice(0, 3).map(l => l.slice(2, 122)) };
}
