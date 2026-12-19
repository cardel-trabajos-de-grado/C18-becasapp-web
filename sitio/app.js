import { $, crear, boton, enfocar } from "./comun.js"; import { BECAS, INTERESES } from "./datos.js"; import { buscar, escribir, indexar, relacionadas } from "./becas.js";
const ix = indexar(BECAS), CLAVE = "becasapp"; let datos = { intereses: INTERESES.slice(0, 3), notas: {} };
try { datos = { ...datos, ...JSON.parse(localStorage.getItem(CLAVE)) }; } catch { /* datos iniciales */ }
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch { /* sin almacenamiento */ } };
for (const i of INTERESES) $("intereses").append(crear("label", { className: "ficha" }, crear("input", { type: "checkbox", value: i, checked: datos.intereses.includes(i), onchange: cambiar }), i));
function cambiar(e) {
  const m = [...document.querySelectorAll("#intereses input:checked")].map((x) => x.value);
  if (m.length > 5) { e.target.checked = false; $("aviso").textContent = "Se escogen máximo cinco intereses."; return; }
  $("aviso").textContent = m.length < 3 ? "Escoja entre tres y cinco intereses." : ""; if (m.length < 3) return;
  datos.intereses = m; guardar(); $("consulta").value = ""; mostrar();
}
const tarjeta = ({ beca: b, hallados }) => crear("button", { type: "button", className: "beca", onclick: () => detalle(b) }, crear("strong", {}, b.nombre), crear("span", {}, `${b.tipo} · ${b.lugar}`), crear("span", { className: "suave" }, `Coincide en: ${hallados.filter((g) => !hallados.some((h) => h !== g && ` ${h} `.includes(` ${g} `))).slice(0, 4).map((g) => escribir(ix, g)).join(", ")}`));
function mostrar() {
  const q = $("consulta").value.trim(), textos = q ? [q] : datos.intereses, r = buscar(ix, textos), s = relacionadas(ix, textos, r);
  $("detalle").hidden = true; $("listas").hidden = false; $("t-rec").textContent = q ? `Resultados para ${q}` : "Según sus intereses";
  $("recomendadas").replaceChildren(...(r.length ? r.map(tarjeta) : [crear("p", {}, "Ninguna beca coincide. Pruebe con otra palabra.")]));
  $("parecidas").textContent = s.terminos.length ? `Palabras parecidas: ${s.terminos.slice(0, 12).map((g) => escribir(ix, g)).join(", ")}.` : "No hay palabras parecidas a las de la búsqueda.";
  $("relacionadas").replaceChildren(...(s.resultados.length ? s.resultados.slice(0, 8).map(tarjeta) : [crear("p", {}, "No hay más becas cercanas.")]));
}
let volverA = null;
function detalle(b) {
  volverA = document.activeElement; $("listas").hidden = true; $("detalle").hidden = false; const notas = crear("div", { className: "fila estrellas" });
  const pintar = () => notas.replaceChildren(...[1, 2, 3, 4, 5].map((n) => { const x = boton(n <= (datos.notas[b.id] ?? 0) ? "★" : "☆", () => { datos.notas[b.id] = n; guardar(); pintar(); notas.children[n - 1].focus(); }); x.setAttribute("aria-label", `Calificar con ${n}`); x.setAttribute("aria-pressed", datos.notas[b.id] === n); return x; }));
  pintar();
  $("ficha").replaceChildren(crear("h2", { id: "t-ficha" }, b.nombre), crear("p", {}, b.descripcion), crear("dl", {}, ...[["Tipo de estudio", b.tipo], ["Lugar", b.lugar], ["Entidad", b.entidad]].flatMap(([a, c]) => [crear("dt", {}, a), crear("dd", {}, c)])), crear("h3", {}, "Calificar esta beca"), notas,
    crear("details", {}, crear("summary", {}, "Los treinta términos de esta beca"), crear("p", {}, [...ix.terminos[b.id].keys()].map((g) => escribir(ix, g)).join(", ")))); enfocar($("t-ficha"));
}
$("volver").onclick = () => { $("detalle").hidden = true; $("listas").hidden = false; volverA?.focus(); };
$("formulario").onsubmit = (e) => { e.preventDefault(); mostrar(); }; mostrar();
