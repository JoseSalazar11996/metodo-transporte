# Método de Transporte · Solucionador paso a paso

Herramienta web gratuita y de código abierto, en español, para resolver y **enseñar** el Método de Transporte de Investigación de Operaciones.

Muestra cada paso del procedimiento para que los estudiantes entiendan el método, no solo el resultado final.

## Funciones

- Métodos para la solución inicial:
  - Esquina Noroeste
  - Costo Mínimo
  - Aproximación de Vogel (VAM)
- Optimización con el **método MODI (u-v)**: costos reducidos, celda que entra, ciclo, θ y celda que sale en cada iteración.
- Balanceo automático con origen o destino ficticio.
- Manejo de soluciones degeneradas.
- Funciona en el navegador, sin instalar nada.

## Cómo usarlo

1. Abre `index.html` en tu navegador (o entra a la versión publicada en GitHub Pages).
2. Indica el número de orígenes y destinos y captura costos, oferta y demanda.
3. Elige el método inicial y presiona **Resolver**.

## Uso como librería (JavaScript)

```js
const T = require("./solver.js");
const r = T.resolver(
  [[19, 30, 50, 10], [70, 30, 40, 60], [40, 8, 70, 20]], // costos
  [7, 9, 18],      // oferta
  [5, 8, 7, 14],   // demanda
  "vogel"          // "noroeste" | "minimo" | "vogel"
);
console.log(r.costo); // 743
```

## Próximas mejoras

- Método de Asignación (Húngaro)
- Exportar el procedimiento a PDF
- Versión en inglés

¡Las contribuciones son bienvenidas! Abre un *issue* o un *pull request*.

## Autor

José Luis Salazar Correa, docente de Ingeniería Industrial en el TecNM campus Nuevo Laredo.

## Licencia

[MIT](LICENSE)
