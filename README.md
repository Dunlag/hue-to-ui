# Hue to UI

[English](#english) · Español

Herramienta web para comprobar si el texto de una interfaz se lee bien sobre su fondo. Eliges un color de texto y uno de fondo, y Hue to UI calcula la relación de contraste según WCAG 2.2, te dice qué niveles cumple (AA y AAA, texto normal y grande), propone un color de texto que alcance AA y te deja probar el par en ejemplos de interfaz, incluso simulando protanopia, deuteranopia y tritanopia.

Es una sola página en HTML, CSS y JavaScript, sin dependencias, sin servidor y sin paso de compilación.

**Probarla: <https://dunlag.github.io/hue-to-ui/>**

![Diagnóstico de contraste: un texto verde oliva (#708538) sobre fondo crema (#F0EDDE) da 3,50:1; cumple AA para texto grande y no para texto normal. La herramienta propone cambiar el texto a #607230 y ofrece el CSS para copiar](docs/captura.png)

*Captura de la web publicada con sus colores iniciales de ejemplo (22/12/2026). Los colores y la propuesta de mejora salen del cálculo real de la página.*

## Qué hace

- **Diagnóstico del par:** relación de contraste de 1:1 a 21:1 (sin redondear) y tabla con los umbrales AA (4,5:1 texto normal, 3:1 texto grande) y AAA (7:1 y 4,5:1).
- **Mejorar automáticamente:** cambia el color del texto, conservando el fondo, hasta alcanzar AA en tamaño normal.
- **Antes / después:** compara el texto original y el sugerido con un deslizador.
- **Ejemplos en contexto:** artículo, formulario, botones, producto, error y confirmación con el par elegido. El formulario no envía datos.
- **Simular visión:** aplica protanopia, deuteranopia o tritanopia a la vista. El diagnóstico, la corrección y el CSS siguen usando los colores originales.
- **Copiar CSS:** copia el par actual como reglas CSS.
- **Cinta ASCII:** adorno interactivo que responde al desplazamiento, al arrastre y a las flechas; la densidad de sus signos depende del contraste. Tiene botón de pausa y respeta `prefers-reduced-motion`.

## Uso

Opción 1, en línea: <https://dunlag.github.io/hue-to-ui/>.

Opción 2, en local: abre `index.html` desde el explorador de archivos. Funciona sin conexión, servidor ni instalación; conserva la estructura de carpetas al moverlo. Las rutas relativas también funcionan si se sirve desde un subdirectorio, como en GitHub Pages.

## Estructura

- `index.html`: marcado y matrices SVG.
- `styles.css`: estilos y reglas de movimiento reducido.
- `js/contrast.js`: normaliza HEX, calcula el contraste y sugiere un color de texto sobre el fondo original.
- `js/vision.js`: aplica el filtro de visión y calcula la luminancia simulada que usan los controles.
- `js/ascii.js`: dibuja la cinta y responde al desplazamiento, al arrastre, a las flechas y a la pausa.
- `js/controls.js`: inicializa la página y coordina la edición, la comparación y la copia del CSS.

El HTML carga los scripts clásicos en ese orden con `defer`, lo que permite abrirlo con `file://` (con módulos ES el navegador lo bloquearía).

## Modelo y límites

La escala de contraste va de 1:1 a 21:1 y el diagnóstico usa el ratio sin redondear. WCAG 2.2 pide para texto AA 4,5:1 en tamaño normal y 3:1 en grande, y para AAA 7:1 y 4,5:1. El criterio 1.4.11 pide 3:1 para la información visual esencial de controles, estados y gráficos frente a sus colores adyacentes. El diagnóstico evalúa solo el par introducido; los ejemplos sirven para explorar su aspecto, no para certificarlo.

- [W3C · Contraste mínimo (AA)](https://www.w3.org/TR/WCAG22/#contrast-minimum)
- [W3C · Contraste mejorado (AAA)](https://www.w3.org/TR/WCAG22/#contrast-enhanced)
- [W3C · Contraste sin texto](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

La simulación de visión aplica las matrices de severidad 1 de Machado, Oliveira y Fernandes mediante filtros SVG `feColorMatrix` en RGB lineal. Es aproximada: la percepción varía entre personas y pantallas. Los menús nativos que dibuja el sistema, como la ventana del selector de color, quedan fuera del área de la página.

- [Artículo de Machado, Oliveira y Fernandes (2009)](https://profs.ic.uff.br/~laffernandes/content/publications/journal/2009_tvcg_15%286%29/machado_oliveira_fernandes-tvcg-15%286%29-2009-corrected.pdf)
- [Matrices suplementarias de los autores](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html)

Otros límites:

- Solo evalúa pares de color sólido; no analiza imágenes, degradados ni transparencias.
- La mejora automática solo cambia el color del texto, nunca el del fondo.
- No hay comprobación automática de accesibilidad del propio sitio (axe, Lighthouse) ni pruebas con lector de pantalla.

## Pruebas

```bash
node --test test/contrast.test.cjs
```

Se ejecuta desde la carpeta del proyecto, con Node.js y sin dependencias. Son 3 pruebas del motor de contraste: extremos (1:1 y 21:1) y umbral AA, valores justo alrededor de 3, 4,5 y 7 sin redondear, y que el texto sugerido cumple AA sobre el fondo original. Las pruebas no cubren la simulación de visión (`js/vision.js`), la cinta ASCII ni la interfaz, y el proyecto no tiene integración continua.

## Licencia

El repositorio no declara licencia: el código es visible, pero no se concede permiso de reutilización.

---

## English

[Español](#hue-to-ui) · English

A web tool to check whether interface text is readable on its background. Pick a text colour and a background colour and Hue to UI computes the WCAG 2.2 contrast ratio, tells you which levels the pair meets (AA and AAA, normal and large text), suggests a text colour that reaches AA, and lets you try the pair in interface examples, including simulated protanopia, deuteranopia and tritanopia.

It is a single page of HTML, CSS and JavaScript: no dependencies, no server and no build step.

**Try it: <https://dunlag.github.io/hue-to-ui/>**

![Contrast diagnosis: olive-green text (#708538) on a cream background (#F0EDDE) gives 3.50:1; it meets AA for large text but not for normal text. The tool suggests changing the text to #607230 and offers the CSS to copy](docs/captura.png)

*Screenshot of the published page with its initial sample colours (2026-12-22). The colours and the suggested fix come from the page's own calculation. The interface is in Spanish.*

### What it does

- **Pair diagnosis:** contrast ratio from 1:1 to 21:1 (unrounded) and a table of AA (4.5:1 normal text, 3:1 large text) and AAA (7:1 and 4.5:1) thresholds.
- **Improve automatically:** changes the text colour, keeping the background, until it reaches AA at normal size.
- **Before / after:** compares the original and suggested text with a slider.
- **Examples in context:** article, form, buttons, product, error and confirmation using the chosen pair. The form sends no data.
- **Simulate vision:** applies protanopia, deuteranopia or tritanopia to the view. The diagnosis, the fix and the CSS keep using the original colours.
- **Copy CSS:** copies the current pair as CSS rules.
- **ASCII ribbon:** an interactive decoration that reacts to scrolling, dragging and arrow keys; the density of its characters depends on the contrast. It has a pause button and respects `prefers-reduced-motion`.

### Usage

Online: <https://dunlag.github.io/hue-to-ui/>. Locally: open `index.html` from your file manager. It works offline with no server or install; keep the folder structure if you move it. Relative paths also work when served from a subdirectory, as on GitHub Pages.

### Structure

`index.html` (markup and SVG matrices), `styles.css`, and four classic scripts loaded in this order with `defer` so the page also opens from `file://`: `js/contrast.js` (HEX parsing, contrast ratio, suggested text colour), `js/vision.js` (vision filter and simulated luminance), `js/ascii.js` (the ribbon) and `js/controls.js` (page setup, editing, comparison and CSS copy).

### Model and limits

The diagnosis uses the unrounded ratio. WCAG 2.2 asks for 4.5:1 (normal text) and 3:1 (large text) at AA, and 7:1 and 4.5:1 at AAA. Success criterion 1.4.11 asks for 3:1 for essential visual information in controls, states and graphics. The diagnosis evaluates only the pair you enter; the examples are for exploring how it looks, not for certifying it.

- [W3C · Contrast (Minimum)](https://www.w3.org/TR/WCAG22/#contrast-minimum)
- [W3C · Contrast (Enhanced)](https://www.w3.org/TR/WCAG22/#contrast-enhanced)
- [W3C · Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

Vision simulation applies the severity-1 matrices of Machado, Oliveira and Fernandes through SVG `feColorMatrix` filters in linear RGB. It is an approximation: perception varies between people and screens. Native system menus, such as the colour-picker window, are outside the page area.

- [Machado, Oliveira and Fernandes (2009)](https://profs.ic.uff.br/~laffernandes/content/publications/journal/2009_tvcg_15%286%29/machado_oliveira_fernandes-tvcg-15%286%29-2009-corrected.pdf)
- [Authors' supplementary matrices](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html)

Other limits: it evaluates solid colour pairs only (no images, gradients or transparency); the automatic fix only changes the text colour, never the background; and the site itself has not been checked with automated accessibility tools (axe, Lighthouse) or a screen reader.

### Tests

```bash
node --test test/contrast.test.cjs
```

Run from the project folder with Node.js, no dependencies. Three tests cover the contrast engine: the extremes (1:1 and 21:1) and the AA threshold, values just around 3, 4.5 and 7 without rounding, and that the suggested text meets AA on the original background. They do not cover the vision simulation (`js/vision.js`), the ASCII ribbon or the UI, and the project has no continuous integration.

### Licence

The repository declares no licence: the code is visible, but no permission to reuse it is granted.
