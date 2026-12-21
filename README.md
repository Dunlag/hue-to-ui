# Hue to UI V6

Herramienta personal de Fernando Pinilla para probar el contraste de una interfaz y explorar cómo se perciben sus colores.

## Uso

Abre `index.html` desde el explorador. La página funciona sin conexión, servidor ni instalación. Conserva la estructura de archivos al mover el proyecto. Las rutas relativas también funcionan al servirlo desde un subdirectorio, como en GitHub Pages.

- Edita el texto y el fondo en la portada o abre **Colores** desde cualquier sección. **Comprobar mis colores** lleva al diagnóstico, que se actualiza al editar. **Mejorar automáticamente** cambia el color del texto para alcanzar AA en tamaño normal sobre el fondo elegido.
- **Antes / después** compara el texto original y el sugerido con un deslizador. La cinta ASCII responde al desplazamiento, al arrastre y a las flechas. La densidad de sus signos depende de la relación de contraste. Al aplicar la mejora, la cinta se vuelve a formar la próxima vez que está a la vista. La pausa y el movimiento reducido se respetan.
- Los ejemplos de artículo, formulario, botones, producto, error y confirmación usan el par de colores y permiten probar acciones locales. El formulario no envía datos. **Copiar CSS** copia el par actual.
- **Simular visión** aplica protanopia, deuteranopia o tritanopia a la vista. El diagnóstico, la corrección y el CSS siguen usando los colores originales. **Restaurar** recupera la paleta inicial y la visión normal.

## Estructura

- `index.html` contiene el marcado y las matrices SVG.
- `styles.css` contiene los estilos y las reglas de movimiento reducido.
- `js/contrast.js` normaliza HEX, calcula el contraste y sugiere un color de texto sobre el fondo original.
- `js/vision.js` aplica el filtro y calcula la luminancia simulada que usan los controles.
- `js/ascii.js` dibuja la cinta y responde al desplazamiento, al arrastre, a las flechas y a la pausa.
- `js/controls.js` inicializa la página y coordina la edición, la comparación y la copia del CSS.

El HTML carga los scripts clásicos en ese orden con `defer`, compatible con `file://`.

## Modelo y límites

La escala de contraste va de 1:1 a 21:1. El diagnóstico usa el ratio sin redondear. WCAG 2.2 pide para texto AA 4,5:1 en tamaño normal y 3:1 en grande, y para AAA 7:1 y 4,5:1 respectivamente. El criterio 1.4.11 pide 3:1 para la información visual esencial de controles, estados y gráficos frente a sus colores adyacentes. El diagnóstico evalúa solo el par introducido. Los ejemplos permiten explorar su apariencia.

- [W3C · Contraste mínimo (AA)](https://www.w3.org/TR/WCAG22/#contrast-minimum)
- [W3C · Contraste mejorado (AAA)](https://www.w3.org/TR/WCAG22/#contrast-enhanced)
- [W3C · Contraste sin texto](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)

Se aplican las matrices de severidad 1 de Machado, Oliveira y Fernandes mediante filtros SVG `feColorMatrix` en RGB lineal. La simulación es aproximada y la percepción varía entre personas y pantallas. Los menús nativos que dibuja el sistema, como la ventana del selector de color, quedan fuera del área de la página.

- [Artículo de Machado, Oliveira y Fernandes (2009)](https://profs.ic.uff.br/~laffernandes/content/publications/journal/2009_tvcg_15%286%29/machado_oliveira_fernandes-tvcg-15%286%29-2009-corrected.pdf)
- [Matrices suplementarias de los autores](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation_Matrices.html)

## Pruebas

Ejecuta `node --test test/contrast.test.cjs` desde la carpeta del proyecto para comprobar el motor con Node.js, sin dependencias. Las pruebas cubren 1:1, 21:1, valores alrededor de 3, 4,5 y 7 sin redondear y la corrección del texto sobre el fondo original.
