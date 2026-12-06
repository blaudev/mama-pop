# Mama Pop

Juego de disparar burbujas para el navegador. HTML + JavaScript sin dependencias ni build.

## Jugar

```bash
npm start
```

Abre http://localhost:5173. (Hace falta un servidor porque el juego usa módulos ES; `file://` no vale.)

**Controles:** ratón para apuntar y clic para disparar · con el dedo, arrastra (o mantén pulsado un momento) y
suelta para disparar; un toque rápido solo apunta, para que no se escapen disparos al rozar la pantalla · tocar cualquiera de las dos burbujas del
lanzador las hace girar y se intercambian · teclado: ← → apuntar,
Espacio disparar, C cambiar, R / M / A cargar cohete (el animal), mina o perla arcoíris.

**Mira:** al apuntar sale del cañón un láser del color de la burbuja que vas a lanzar, que rebota en las paredes y
se apaga al llegar a donde se quedará; ahí se ve la burbuja medio transparente con un aro de luz. El aro del
lanzador y la punta del cañón brillan del mismo color. El lanzador va cerca de las bolas, y las bolas especiales,
en un pie bajo el tablero.
Para **anular un tiro** mientras apuntas, vuelve con el dedo al lanzador y suelta ahí. Si hay **dos dedos**
en la pantalla a la vez, ese gesto no dispara. Entre que se pega una bola y el siguiente disparo hay una
pausa corta (0,35 s) para evitar dobles toques. Cuando caen bolas, el mapa espera a que salgan de la
pantalla antes de bajar.

**Bolas propuestas:** siempre de un color que quede en el mapa, nunca tres seguidas del mismo color
y, si fallas dos seguidas del mismo color, la siguiente es de otro. Además, 3 de cada 4 veces sale un color
que puede explotar algo desde el lanzador: el juego prueba hacia dónde se puede disparar y no cuenta los
grupos escondidos detrás de burbujas de otros colores (`reachableColors` en `src/logic.js`). El bot de
`tools/bot.js` elige las bolas igual, así que los límites de disparos ya lo tienen en cuenta.

**Cohete:** cada 6 disparos seguidos explotando algo ganas un cohete, que se guarda en la barra de abajo (el
número dice cuántos tienes; se guardan y pasan de un mapa a otro). Tócalo (o pulsa R) para cargarlo en el cañón cuando quieras; vuelve a
tocarlo, o toca el lanzador, para guardarlo. Sale recto hacia donde apuntes, sin rebotar, y abre una franja de
unas 3 burbujas de ancho en todo lo que se ve; lo que se queda colgando cae. No gasta disparos. Al apuntar, un haz
en cono con degradado sale del cañón y se abre hasta el ancho de la franja antes de la primera burbuja que toca;
las que va a romper se tiñen de naranja.

El cohete no se dibuja como un cohete: es el animal de la zona en la que juegas (la tortuga, el pulpo…). Va en su
botón, espera en el cañón dando saltitos, mirando hacia donde apuntas, y sale disparado con una estela de burbujas. Al
ganarlo se celebra en grande: el animal salta en medio del tablero con rayos dorados, cae su nombre («¡TORTUGA!»)
con confeti y vuela a su botón. Mientras se celebra no se puede disparar.

**Supercohete:** el icono del cohete se va llenando de dorado con cada perla normal que explota algo, y cuenta
abajo «7/20». Si a medio llenar una perla no explota nada, la carga vuelve a 0. Al llegar a 20 consigues el
supercohete (y un cohete para estrenarlo): es una mejora, no un premio de un solo uso. Desde entonces cada cohete
que lances sale como supercohete (el animal con corona y brillo dorado, «¡SÚPER TORTUGA!»), que abre una franja el doble de ancha, unas 5 burbujas, y la
mejora no se gasta al lanzarlo. La carga se queda en 20/20 sin moverse. Solo se pierde si no terminas el nivel:
si lo pierdes o sales a medias por el botón de mapas. Al terminarlo se conserva y pasa al siguiente.

**Anclas (en el mapa):** burbujas de metal con una flecha dorada que vienen puestas en algunos mapas (`v` en los
mapas). No tienen color. La flecha apunta en una sola dirección: arriba, abajo, a un lado o en oblicuo. Cuando
una bola se pega tocando un ancla, rompe todo lo que hay hacia donde apunta (no hacia atrás), pero solo en la
parte del mapa que se ve. Si rompe otra ancla, esa salta también hacia donde apunte ella. Después de cada
disparo, todas las flechas giran un paso en el sentido del reloj. El cohete y la mina también las hacen saltar,
y la mira marca lo que rompería. Aparecen a partir del 4.º nivel de la Tortuga y del 3.º del Pulpo.

**Bicolores (en el mapa):** perlas partidas en diagonal, mitad de un color y mitad de otro. Valen por cualquiera de sus dos colores:
una roja y verde explota con un grupo de rojas o con uno de verdes. No unen un grupo de un color con uno del otro.

**De dos golpes (en el mapa):** salen tapadas: una perla de nácar morada con un «?», que no cuenta para ningún grupo. Las
destapa una bola que se pegue a ellas, sea del color que sea, o una explosión a su lado; desde entonces son perlas
normales de su color. El cohete, la mina y las anclas las rompen directamente, tapadas o no.

Las bicolores y las de dos golpes salen del 3.º al 10.º nivel de cada temática, unas 3-6 de cada 100 perlas de
cada tipo (más cuanto más difícil).

**Estrella de mar (en el mapa):** una perla de su color con una estrella de mar encima. Explota con las de su color y,
cuando sale del mapa (explotando o cayendo), devuelve 3 disparos. El límite de disparos ya cuenta con ellas: el bot
también las aprovecha.

**Erizo (en el mapa):** bola morada con pinchos. No tiene color y no explota con nada: hay que romper lo que lo
sujeta para que caiga. El cohete, la mina, las anclas y las medusas sí lo rompen.

**Camaleón (en el mapa):** perla con un aro arcoíris y una cola en espiral. Después de cada disparo pasa al
siguiente color de los que quedan en el mapa, y explota con las del color que tenga en ese momento.

**Medusa eléctrica (en el mapa):** perla con una medusa blanca que chispea. Explota con las de su color y su
descarga rompe toda su fila de lado a lado (también si la rompen el cohete, la mina o un ancla; no si solo cae).

Cada una se estrena en una zona (la estrella en los nuevos del mar tropical, el erizo en el manglar, el camaleón en
el bosque de kelp y la medusa en los nuevos del mar abierto) y desde el mar helado salen todas mezcladas. La primera
vez que una sale en un mapa, una tarjeta explica qué hace.

**Mapas:** casi todas las perlas tienen pareja (como mucho un 22 % sueltas), para que siempre haya algo que
romper; la dificultad viene de los disparos justos, con un margen sobre lo que necesita el bot del 20 % en los
fáciles al 5 % en los difíciles. El largo cambia de un nivel a otro: unos cortos y otros bastante más largos.

**Mina:** se gana cuando un disparo explota 5 o más bolas de golpe. Vuela como una perla y, al pegarse, explota y
rompe todo lo que haya a 2 casillas, sea del color que sea, con una bola de fuego, humo y un «bum» hondo que acaba en burbujeo. Tecla M.

**Perla arcoíris:** se gana cuando caen 10 o más a la vez. Toma el color del grupo más grande que toque y lo
explota si llega a 3. Tecla A.

Las tres se guardan en el pie de debajo del tablero, pasan de un mapa a otro, se cargan cuando quieras (solo
una a la vez) y no gastan disparos. Solo las perlas normales dan premios. Se guardan como mucho 5 de cada una
(los inventarios guardados con más se recortan a 5 al abrir el juego).

**Reglas:** junta 3 o más del mismo color para explotarlas; lo que se queda colgando cae y puntúa
doble. Los mapas son más altos que la pantalla: al empezar se recorren de arriba abajo y, a medida
que los rompes, bajan en bloques de 3 filas para enseñar lo que hay arriba (la barra de profundidad de la
derecha marca cuánto falta). Cada mapa tiene un límite de disparos; si se acaban, pierdes. No hay línea de
peligro: solo si las burbujas llegaran a bajar hasta el lanzador (hay que pegar muchas seguidas hacia abajo) se
pierde también, porque ya no queda sitio para jugar. Vacía el mapa para completarlo: si te sobra al menos el 30 % de
los disparos, 3 estrellas; el 10 %, 2; si no, 1. El progreso se guarda en el navegador.

## Dedicatoria

El juego está dedicado a mamá. Al abrirlo sale una portada con su retrato en el centro (pensando en un guapo y
una copa de vino) rodeado de los animales de las temáticas; desde ahí, «Jugar» lleva a las temáticas y «Cómo se
juega», a las instrucciones. Los dibujos y la frase están en `src/dedication.js`.

El icono de la app es la cara de mamá. Su dibujo está en `tools/icon.svg`; para volver a sacar los PNG (en macOS):

```bash
sips -s format png tools/icon.svg --out icons/mama-512.png && sips -z 192 192 icons/mama-512.png --out icons/mama-192.png && sips -z 180 180 icons/mama-512.png --out icons/mama-180.png
```

Si cambias el dibujo, cambia también el nombre de los PNG (y sus enlaces en `manifest.webmanifest`, `index.html` y
`sw.js`): Android solo vuelve a pedir el icono de la app instalada si cambia su dirección. En iPhone el icono no se
actualiza nunca: hay que borrar la app de la pantalla de inicio y volver a añadirla.

## Temáticas

Los niveles van en 40 temáticas de animales de 10 niveles cada una, repartidas en 8 zonas de 5 animales, cada vez
más profundas y difíciles: primeras aguas, mar tropical, manglar, bosque de kelp, mar abierto, mar helado, la fosa
y volcán submarino. Dentro de cada temática la dificultad sube del nivel 1 al 10, y se juegan en orden: al terminar
una temática se abre la siguiente (y una que ya tiene niveles ganados sigue abierta aunque se añadan animales antes).
La pantalla de animales enseña el progreso de cada uno y, al entrar, se ve el camino de sus 10 niveles. El orden y las
zonas están en `ZONES` de `src/levels.js`. Los 12 primeros animales (nombres en `src/levels.js`, dibujos en
`src/animals.js`, fondos en `SCENES` de `src/game.js`) llevan todo eso de los 28 nuevos en `src/zones/`.

El progreso se guarda por animal (`progress-v4`); el de antes (`progress-v3`, los 12 primeros seguidos) se pasa al
nuevo formato al abrir el juego, así que no se pierde ninguna estrella.

Cada temática tiene su propio fondo mientras se juega (arena y algas, arrecife, pradera de algas, mar abierto,
gran profundidad con el barco hundido), más oscuro cuanto más profunda.

En cada temática los colores van subiendo: el nivel 1 tiene 2 colores, el 2 tiene 3, el 3 tiene 4, el 4 tiene 5
y del 5 al 10 salen los 6 (`COLOR_PLAN` en `tools/generate-maps.js`). A partir del 5.º la dificultad sigue subiendo con
mapas más largos, grupos más pequeños, anclas y menos disparos de margen.

Todos los mapas los genera `tools/generate-maps.js` y los guarda en `src/maps.js` (no se edita a mano). Los del
Pulpo conservan las formas hechas a mano de `src/levels.js`; el generador solo las vuelve a pintar con los colores
que tocan:

```bash
node tools/generate-maps.js            # todas las temáticas
node tools/generate-maps.js loro angel # solo esas; las demás se quedan como están
```

El generador es determinista, comprueba las mismas reglas que los tests y fija el límite de disparos con el bot.

## Mapas

Están en `src/maps.js` (y las formas del Pulpo, en `src/levels.js`). Cada fila es un texto de 10 letras (la primera fila es el techo):
`r` rojo · `o` naranja · `y` amarillo · `g` verde · `b` azul · `p` morado · `v` ancla · `x` erizo · `.` hueco.
Las estrellas de mar van con `1`-`6` (de roja a morada), los camaleones con `A C E F H I` (por el color con el que
empiezan) y las medusas eléctricas con `J K L M N Q`.
Las de dos golpes van con la letra de su color en mayúscula (`R O Y G B P`), y las bicolores, con una letra por
pareja de colores (`BICOLOR_KEYS` en `src/levels.js`: `a` rojo-naranja, `c` rojo-amarillo… `t` azul-morado).
La 2.ª, 4.ª, 6.ª… fila se dibujan desplazadas media burbuja a la derecha y tienen una bola menos
(la última letra va siempre a `.`), para que los mapas puedan ser simétricos de izquierda a derecha.
`shots` es el límite de disparos.

Están hechos para ser difíciles: casi ningún color forma grupos de más de 2, así que cada explosión
hay que prepararla. A cambio, cada mapa tiene **racimos**: grupos que cuelgan de un tallo cuyo color
forma un grupo de 2 o 3, así que una sola bola bien puesta los suelta enteros. Los primeros mapas de cada
temática son más suaves (menos colores y algunos grupos de 3). `npm test` comprueba que cada mapa es válido (ancho correcto, simétrico, ninguna
burbuja suelta, grupos pequeños, al menos un racimo) y que el bot de `tools/bot.js` lo gana sin pasarse del límite. Para ver
cuántos disparos necesita el bot en cada mapa:

```bash
node tools/bot.js
```

Para probar, abre `http://localhost:5173/?debug` y usa `bubblePop.startLevel(n)` en la consola
del navegador para saltar a cualquier nivel (0 a 399; de 10 en 10 por temática), y `bubblePop.giveSpecial('rocket' | 'superRocket' | 'mine' | 'rainbow')` para sumar una bola especial.

## Estructura

- `src/logic.js` — reglas puras del tablero (rejilla hexagonal, grupos, caídas, trayectoria del disparo, cámara).
- `src/levels.js` — los mapas, las temáticas y zonas, las estrellas y el progreso guardado.
- `src/zones/` — dibujos, fondos y nombres de nivel de los 28 animales nuevos.
- `src/launcher.js` — geometría del lanzador giratorio (dónde va cada burbuja durante el giro).
- `src/game.js` — dibujo en canvas, controles, sonido sintetizado, pantallas y puntuación.
- `tools/bot.js` — bot que juega los mapas, para comprobarlos y ajustar el límite de disparos.
- `test/` — tests de la lógica y de los mapas.

## Tests

```bash
npm test
```
