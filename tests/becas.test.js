import test from "node:test"; import assert from "node:assert/strict"; import { BECAS, INTERESES } from "../sitio/datos.js"; import { buscar, indexar, limpiar, ngramas, relacionadas } from "../sitio/becas.js";
const ix = indexar(BECAS);
test("limpieza y n-gramas", () => { assert.deepEqual(limpiar("Las Redes de computadores"), ["red", "computador"]); assert.deepEqual(ngramas(["a", "b", "c"]), ["a", "b", "c", "a b", "b c", "a b c"]); });
test("treinta términos por beca, de mayor a menor peso", () => { for (const t of ix.terminos) { const v = [...t.values()]; assert.equal(v.length, 30); assert.ok(v.every((x, i) => !i || x <= v[i - 1])); } });
test("cada interés encuentra becas de su tema", () => { for (const i of INTERESES) { const r = buscar(ix, [i]); assert.ok(r.length, i); assert.ok(limpiar(r[0].beca.nombre + r[0].beca.descripcion).join(" ").includes(limpiar(i).join(" ")), `${i}: ${r[0].beca.nombre}`); } });
test("el marcador cuenta n-gramas y ordena", () => { const r = buscar(ix, ["seguridad informática", "criptografía"]); assert.ok(r[0].marcador >= r.at(-1).marcador); assert.equal(r[0].marcador, r[0].hallados.length); });
test("las relacionadas no repiten las recomendadas", () => { let alguna = 0; for (const i of INTERESES) { const r = buscar(ix, [i]), q = relacionadas(ix, [i], r); alguna += q.resultados.length > 0; assert.ok(q.resultados.every((x) => !r.some((y) => y.beca.id === x.beca.id))); } assert.ok(alguna >= 8, String(alguna)); });
test("sin coincidencias devuelve una lista vacía", () => assert.deepEqual(buscar(ix, ["gastronomía molecular"]), []));
