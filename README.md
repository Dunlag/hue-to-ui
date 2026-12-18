# Hue to UI

Herramienta personal de Fernando Pinilla para probar el contraste de una interfaz y explorar cómo se perciben sus colores.

## Uso

Abre `index.html` desde el explorador. La página funciona sin conexión, servidor ni instalación. Para editar el proyecto, abre ese mismo archivo en tu editor. El HTML, los estilos, las matrices y el código están en un único archivo.

- **Colores** edita el HEX del texto y el fondo. El comprobador indica el contraste WCAG 2.2 y propone un texto que cumple AA para tamaño normal cuando hace falta.
- **Antes / después** compara ambos resultados con el deslizador. La cinta responde al desplazamiento, al arrastre y a las flechas. **Pausar** y la preferencia del sistema de movimiento reducido controlan la animación.
- **Simular visión** aplica protanopia, deuteranopia o tritanopia a la vista. Los campos HEX, los resultados WCAG, la corrección sugerida y el CSS copiado siguen usando los colores originales. **Restaurar** recupera la paleta inicial y la visión normal.

## Modelo y límites

Se aplican las matrices de severidad 1 de Machado, Oliveira y Fernandes mediante filtros SVG `feColorMatrix` en RGB lineal. La simulación es aproximada y la percepción varía entre personas y pantallas. Los menús nativos que dibuja el sistema, como la ventana del selector de color, quedan fuera del área de la página.

- [Artículo de Machado, Oliveira y Fernandes (2009)](https://profs.ic.uff.br/~laffernandes/content/publications/journal/2009_tvcg_15%286%29/machado_oliveira_fernandes-tvcg-15%286%29-2009-corrected.pdf)
- [Matrices suplementarias de los autores](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation_Matrices.html)

## Pruebas

Verificado en Edge con la red desactivada, a 1440 × 900 y 390 × 844. Se compararon los píxeles de rojo, verde, azul, negro y blanco en los tres modos con los resultados de referencia. La desviación máxima fue de un nivel por canal RGB de 8 bits. También se probaron el canvas, el desplazamiento reversible durante la simulación, el antes/después, el teclado, la pausa, el arrastre, la restauración, el cálculo WCAG, la sugerencia y la copia del CSS. Quedan por comprobar otros motores, móviles físicos y lectores de pantalla.
