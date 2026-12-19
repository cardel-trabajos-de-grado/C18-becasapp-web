const VACIAS = new Set("de del la las el los un una unos unas en y e o u a al con sin para por que se su sus es son da dan como mas entre cada the of and in for".split(" "));
const singular = (p) => (/[rnld]es$/.test(p) && p.length > 4 ? p.slice(0, -2) : /[aeiou]s$/.test(p) && p.length > 4 ? p.slice(0, -1) : p);
const normal = (t) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Minúsculas, sin tildes ni signos, sin palabras vacías y en singular. */
export const limpiar = (t) => normal(t).split(/[^a-z0-9]+/).filter((p) => p && !VACIAS.has(p)).map(singular);
/** Unigramas, bigramas y trigramas. */
export const ngramas = (ps) => [1, 2, 3].flatMap((n) => ps.slice(0, Math.max(0, ps.length - n + 1)).map((_, i) => ps.slice(i, i + n).join(" ")));

/** Los 30 términos con más peso TF-IDF de cada beca. */
export function indexar(becas, cuantos = 30) {
  const textos = becas.map((b) => `${b.nombre}. ${b.descripcion}`.split(/[.,:]/).map(limpiar)), conteos = textos.map((fs) => { const m = new Map(); for (const f of fs) for (const g of ngramas(f)) m.set(g, (m.get(g) ?? 0) + 1); return m; }), df = new Map();
  for (const m of conteos) for (const g of m.keys()) df.set(g, (df.get(g) ?? 0) + 1);
  const terminos = conteos.map((m) => { const t = [...m.values()].reduce((a, b) => a + b, 0); return new Map([...m].map(([g, n]) => [g, n / t * Math.log(becas.length / df.get(g))]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, cuantos)); });
  const formas = new Map(); for (const b of becas) for (const p of `${b.nombre} ${b.descripcion}`.toLowerCase().match(/[\p{L}\p{N}]+/gu)) { const k = singular(normal(p)); if (!formas.has(k) || p.length < formas.get(k).length) formas.set(k, p); }
  return { becas, terminos, formas, vectores: vectores(textos.map((fs) => fs.flat())) };
}
/** El término como se escribe en las becas, con tildes. */
export const escribir = (indice, termino) => termino.split(" ").map((p) => indice.formas.get(p) ?? p).join(" ");
/** Vector de cada palabra: en qué becas aparece junto a qué palabras. */
function vectores(textos) {
  const df = new Map(), v = new Map(); for (const t of textos) for (const p of new Set(t)) df.set(p, (df.get(p) ?? 0) + 1);
  for (const t of textos) t.forEach((p, i) => { if (!v.has(p)) v.set(p, new Map()); for (let j = Math.max(0, i - 4); j <= Math.min(t.length - 1, i + 4); j++) { const w = Math.log(1 + textos.length / df.get(t[j])); v.get(p).set(t[j], (v.get(p).get(t[j]) ?? 0) + w); } });
  for (const m of v.values()) { const n = Math.hypot(...m.values()); for (const [k, x] of m) m.set(k, x / n); } return v;
}
export function parecidas(indice, palabra, cuantas = 3, minimo = 0.5) {
  const a = indice.vectores.get(palabra); if (!a) return [];
  const l = []; for (const [p, b] of indice.vectores) { if (p === palabra) continue; let s = 0; for (const [k, x] of a) s += x * (b.get(k) ?? 0); if (s > minimo) l.push([p, s]); }
  return l.sort((x, y) => y[1] - x[1]).slice(0, cuantas);
}
/** Cuenta cuántos n-gramas de la búsqueda están entre los términos de cada beca. Devuelve hasta veinte. */
export function contar(indice, gramas) {
  return indice.becas.map((beca, i) => ({ beca, hallados: gramas.filter((g) => indice.terminos[i].has(g)) })).filter((r) => r.hallados.length).map((r) => ({ ...r, marcador: r.hallados.length })).sort((a, b) => b.marcador - a.marcador).slice(0, 20);
}
export const buscar = (indice, textos) => contar(indice, [...new Set(textos.flatMap((t) => ngramas(limpiar(t))))]);
/** Busca con las palabras parecidas, sin las que la persona ya escribió, y quita las becas que ya se recomendaron. */
export function relacionadas(indice, textos, yaVistas) {
  const propias = new Set(textos.flatMap(limpiar)), terminos = [...new Set([...propias].flatMap((p) => parecidas(indice, p).map(([x]) => x)))].filter((p) => !propias.has(p)), vistas = new Set(yaVistas.map((r) => r.beca.id));
  return { terminos, resultados: contar(indice, terminos).filter((r) => !vistas.has(r.beca.id)) };
}
