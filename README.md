# BecasApp, versión web

Busca becas de computación y recomienda las que se acercan a los intereses de la persona.

**En línea:** https://cardel-trabajos-de-grado.github.io/C18-becasapp-web/

| | |
|---|---|
| Trabajo de grado | Sistema de recomendación y difusión de información sobre convocatorias de becas de estudios para colombianos orientadas a ciencias de la computación |
| Autores | Daniel Vargas Cano y Carlos Andrés Jiménez Castrillón |
| Director | Carlos Andrés Delgado Saavedra |
| Universidad y programa | Universidad del Valle, sede Tuluá. Ingeniería de Sistemas |
| Año | 2022 |
| Código original | [Aplicación](https://github.com/cardel-trabajos-de-grado/C18-Aplicacion-de-becas) |

## Qué trae

- **Recomendación por intereses.** Se escogen entre tres y cinco.
- **Búsqueda libre.** Usa el mismo método sobre lo que se escriba.
- **Becas relacionadas.** Salen de palabras parecidas a las de la búsqueda.
- **Calificación.** De una a cinco estrellas, guardada en el navegador.

Las 24 becas y sus entidades son inventadas.

## Cómo funciona

1. Quita las palabras vacías y separa cada texto en grupos de una, dos y tres palabras.
2. Guarda los 30 términos con más peso TF-IDF de cada beca.
3. Cuenta cuántos términos de la búsqueda están en cada beca y muestra hasta veinte, de mayor a menor.

El trabajo reporta una exactitud promedio de 85,8 % y una calificación de 8,45 sobre 10.

## Diferencias con la aplicación original

- **Palabras parecidas.** El original usa Word2Vec y un mínimo de 80 %. Aquí se comparan las palabras que aparecen juntas en las becas, con un mínimo de 50 %.
- **Idioma.** El original también traduce la búsqueda, del español al inglés o al revés. Aquí todo se procesa en español.
- **Cuentas.** No hace falta registrarse y las calificaciones no cambian la recomendación.

## Cómo ejecutarla

```bash
python3 -m http.server -d sitio 8000
```

Las pruebas corren con Node 22: `node --test tests/becas.test.js`.

## Licencia

El repositorio original no declara licencia. Los derechos del trabajo son de sus autores.
