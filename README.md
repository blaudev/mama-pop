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

**Cohete:** cada 20 disparos seguidos sin fallar (explotando algo) ganas un cohete, que se guarda en la barra de abajo (el
número dice cuántos tienes; se guardan y pasan de un mapa a otro). Tócalo (o pulsa R) para cargarlo en el cañón cuando quieras; vuelve a
tocarlo, o toca el lanzador, para guardarlo. Sale recto hacia donde apuntes, sin rebotar, y abre una franja de
unas 3 burbujas de ancho en todo lo que se ve; lo que se queda colgando cae. No gasta disparos. Al apuntar, un láser
naranja fino marca su recorrido y las burbujas que va a romper se tiñen de naranja con un aro que parpadea, por
encima del láser, para que se vea bien cuáles son.

El cohete no se dibuja como un cohete: es el animal de la zona en la que juegas (la tortuga, el pulpo…). Va en su
botón, espera en el cañón flotando, mirando hacia donde apuntas, y sale disparado con una estela de burbujas. Al
ganarlo se celebra en grande: el animal salta en medio del tablero con rayos dorados, cae su nombre («¡TORTUGA!»)
con confeti y vuela a su botón. Mientras se celebra no se puede disparar.

**Anclas (en el mapa):** burbujas de metal con una flecha dorada que vienen puestas en algunos mapas (`v` en los
mapas). No tienen color. La flecha apunta en una sola dirección: arriba, abajo, a un lado o en oblicuo. Cuando
una bola se pega tocando un ancla, rompe todo lo que hay hacia donde apunta (no hacia atrás), pero solo en la
parte del mapa que se ve. La bola no se queda pegada: se gasta en hacer saltar el ancla y desaparece (es un
tiro válido; si además hace grupo con su color, explota con él). Si rompe otra ancla, esa salta también hacia donde apunte ella. Después de cada
disparo, todas las flechas giran un paso en el sentido del reloj. El cohete y la mina también las hacen saltar,
y la mira marca lo que rompería.

**Bicolores (en el mapa):** perlas partidas en diagonal, mitad de un color y mitad de otro. Valen por cualquiera de sus dos colores:
una roja y verde explota con un grupo de rojas o con uno de verdes. No unen un grupo de un color con uno del otro.

**De dos golpes (en el mapa):** salen tapadas: una perla de nácar morada con un «?», que no cuenta para ningún grupo. Las
destapa una bola que se pegue a ellas, sea del color que sea, o una explosión a su lado; desde entonces son perlas
normales de su color. El cohete, la mina y las anclas las rompen directamente, tapadas o no.


**Estrella de mar (en el mapa):** una perla de su color con una estrella de mar encima. Explota con las de su color y,
cuando sale del mapa (explotando o cayendo), devuelve 3 disparos. El límite de disparos ya cuenta con ellas: el bot
también las aprovecha.

**Erizo (en el mapa):** bola morada con pinchos. No tiene color y no explota con nada: hay que romper lo que lo
sujeta para que caiga. El cohete, la mina, las anclas y las medusas sí lo rompen.

**Camaleón (en el mapa):** perla con un aro arcoíris y una cola en espiral. Después de cada disparo pasa al
siguiente color de los que quedan en el mapa, y explota con las del color que tenga en ese momento.

**Medusa eléctrica (en el mapa):** perla con una medusa blanca que chispea. Explota con las de su color y su
descarga rompe toda su fila de lado a lado (también si la rompen el cohete, la mina o un ancla; no si solo cae).

**+1 (en el mapa):** caramelo verde esmeralda con un «+1» blanco y borde dorado. No tiene color. Si la bola se pega
tocándola, la +1 se rompe y la bola desaparece, como con un ancla, y ese disparo no cuenta: vuela un «+1» al
contador y lo recuperas (uno por cada +1 que toque). Si cae, o la rompen el cohete, la mina u otra especial, no da
nada; la perla arcoíris la rompe, pero no devuelve nada porque no gasta disparo.

**−1 (en el mapa):** caramelo rojo vino con un «−1» blanco. No tiene color. Si la bola se pega tocándola, se queda
pegada como siempre y pierdes un disparo más (el contador lo enseña en rojo). No se rompe al tocarla: es una
trampa que hay que esquivar al apuntar. Cae sin quitar nada si se queda colgando, y el cohete, la mina, las
anclas, medusas y demás la rompen sin quitar nada. Cuenta para ganar.

**Transparente (en el mapa):** pompa de cristal casi invisible. La bola y la mira la atraviesan como si no
estuviera (`simulateShot` no la ve y la bola no se engancha a ella sola); solo sujeta lo que cuelga de ella. No
explota por color; el cohete, la mina y las demás especiales la rompen, y cae si se queda colgando.

**Piedra (en el mapa):** canto rodado gris con motas y una grieta. No se rompe nunca: ni por color, ni con el
cohete, la mina, las anclas, las medusas o los peces globo (los rayos la atraviesan y rompen lo de detrás). Solo
cae si se queda colgando.

Las piedras y las transparentes **no cuentan para ganar**: no salen en las que quedan y el mapa se gana cuando no
queda nada más; si quedara alguna, se desvanece al ganar (`countsToWin` e `isCleared` en `src/logic.js`; el bot
gana igual). Como nunca van en las dos primeras filas, todo lo que no se rompe por color cuelga siempre de perlas
normales y acaba cayendo.

**Coral (en el mapa):** perla de su color con unas ramitas de coral rosa. Explota con las de su color, pero cada
3 jugadas, si sigue ahí y se ve, le crece una perla de su color en una casilla libre a su lado: primero debajo
(izquierda y luego derecha), luego a los lados y por último arriba, siempre igual, así que el bot lo reproduce
(`growCorals` y `endTurn`).

**Pez globo (en el mapa):** perla de su color con pinchitos blancos y dos ojos. Explota con las de su color y, al
reventar, por lo que sea (color, cohete, mina, ancla, medusa, reina u otro pez globo), rompe todas sus vecinas
sean del color que sean, en cadena. Si solo cae, no.

**Candado y llave (en el mapa):** el candado es una perla de su color, algo más oscura, con un candado dorado;
une su grupo de color, pero no explota con él ni cuenta para llegar a 3 (tampoco con una reina). La llave es una
perla de su color con una llave dorada y explota normal. Cuando una llave sale del tablero (explote, la rompa una
especial o caiga), todos los candados se abren y quedan como perlas de su color. El cohete, la mina y las demás
especiales sí rompen los candados, y caen si se quedan colgando. Siempre van con una pareja de llaves por debajo
de todos los candados, para que ninguno la tape.

**Perla reina (en el mapa):** perla de su color con una corona dorada. Cuando se rompe (no si cae), explotan
también todas las de su color de la parte del mapa que se ve (las bicolores de ese color también; los candados,
no), como el alcance de las anclas.

La mira tiene en cuenta todas: prueba la jugada en una copia del tablero y marca con un aro lo que se rompería
en cadena (anclas, medusas, peces globo, reinas, llaves…), las +1 que tocaría en verde con «+1» y las −1 en rojo
con «−1»; con la mina marca lo que rompe de verdad (sin las piedras).

**Qué especiales lleva cada nivel:** los niveles 1 y 2 de cada temática no llevan ninguna. Del 3.º al 6.º llevan
un solo tipo cada uno, que va rotando entre los que tiene la temática; del 7.º al 10.º se mezclan 2, 2, 3 y 4 tipos.
Cuanto más alto el nivel, más especiales. Las anclas, las de dos golpes y las bicolores salen desde la Tortuga; las
demás se estrenan una por animal, del 2.º al 13.º, de las más fáciles a las más difíciles (`NEW_IN_THEME` en
`tools/generate-maps.js`), para que desde el principio se vea algo nuevo a menudo:

| Animal              | Estrena         |
| ------------------- | --------------- |
| 2 Pulpo             | +1              |
| 3 Caballito de mar  | estrella de mar |
| 4 Medusa            | medusa          |
| 5 Ballena           | piedra          |
| 6 Pez payaso        | erizo           |
| 7 Cangrejo          | transparente    |
| 8 Pez globo         | pez globo       |
| 9 Pez loro          | camaleón        |
| 10 Pez ángel        | −1              |
| 11 Cocodrilo        | coral           |
| 12 Manatí           | candado y llave |
| 13 Pez arquero      | perla reina     |

Desde su animal salen en ese y en los siguientes; el animal que estrena una la pone en su 3.er nivel, y luego sigue
con las demás desde un sitio distinto en cada animal. Desde el animal 13 entran las 15 en la rotación. La primera vez que una de las nuevas sale en un mapa, una tarjeta explica qué hace. Las que
más ayudan salen menos, para que no regalen el nivel: el ancla, la estrella y la perla reina valen por 3; la medusa,
el pez globo y la +1, por 2; las demás (−1, piedra, coral, transparente, candado…), por 1 (`SPECIAL_WEIGHT`).

**Mapas:** la dificultad viene de los colores, de las perlas sin pareja (las que no tienen ninguna vecina de su color
piden dos disparos), del tamaño y de los disparos justos, con un margen sobre lo que necesita el bot del 20 % en los
fáciles al 5 % en los difíciles. Cada nivel de una temática tiene su receta (ver «Temáticas»).

**Reto:** al ganar los 10 niveles de un animal, su camino tiene un nodo más después del 10.º: el Reto, de oro, más
grande y con un trofeo. Además, cada vez que ganas el nivel 10, la pantalla de victoria ofrece primero «Jugar el
Reto», antes de pasar al siguiente animal. Repite tu mejor jugada de ese animal (el nivel en el que más disparos te sobraron sobre su
límite) con menos disparos: un 5 % menos que tu mejor marca (al menos uno menos), pero nunca menos de los que
necesita el bot (`need` en `src/maps.js`). Su tarjeta, dorada, lo explica: «Tu mejor jugada fue en «Corriente»: lo
pasaste con 40 disparos. Supérala con 38». Se puede repetir: al superarlo, esa es tu nueva mejor jugada, así que el
siguiente aprieta más, y la medalla del nodo cuenta los retos superados. No cambia estrellas ni progreso, y
perderlo no quita nada. De cada nivel se guardan los menos disparos con los que lo has ganado; en los progresos
de antes, que no los tienen, se toman los que dan sus estrellas, así que un animal ya completado tiene su Reto
desde el principio (`challengeFor` en `src/levels.js`).

**Mina:** se gana al conseguir 10 racimos: disparos que, al romper burbujas, hacen caer otras que se quedan
colgando. Vuela como una perla y, al pegarse, explota y
rompe todo lo que haya a 2 casillas, sea del color que sea, con una bola de fuego, humo y un «bum» hondo que acaba en burbujeo. Tecla M.

**Perla arcoíris:** se gana juntando 4 veces la bola con un grupo de su color de 5 o más (contando ella). Solo
cuenta lo que junta la bola: lo que rompen de rebote las anclas o las medusas, o lo que cae, no. Toma el color del grupo más grande que toque y lo
explota si llega a 3. Tecla A.

Las tres se guardan en el pie de debajo del tablero, pasan de un mapa a otro, se cargan cuando quieras (solo
una a la vez) y no gastan disparos. Solo las perlas normales dan premios. Se guardan como mucho 5 de cada una
(los inventarios guardados con más se recortan a 5 al abrir el juego).

**Peceras:** cada botón de ayuda se va llenando de agua, como una pecera, con lo que llevas para la siguiente
(`GOALS` y `advanceProgress` en `src/logic.js`). Con cada hito sale un «+1» del color de la ayuda desde las
burbujas (el de la mina, desde el racimo que cae) y vuela a su botón; al llegar sube el agua y, si la llena, se gana
la ayuda y la pecera vuelve a cero. Fallar (un disparo que no explota nada) vacía la del cohete con una nube de humo;
los racimos y los grupos se van sumando aunque falles. Lo que llevas se guarda entre niveles y al cerrar el juego.
Con 5 guardadas, esa pecera no se llena. «Poner las ayudas a cero», en el menú, también las vacía.

**Menú (botón ☰):** una pantalla con «Seguir jugando» (si hay un nivel a medias; abrir el menú no lo deja), los
niveles del animal de ahora, Animales, Cómo se juega y la dedicatoria. Abajo, aparte, «Poner las ayudas a cero» y
«Empezar de cero», en rojo: borra todo lo guardado (estrellas, Retos, ayudas y peceras, burbujas ya presentadas)
menos el sonido y vuelve a abrir el juego como la primera vez. Las dos preguntan antes.

**Reglas:** junta 3 o más del mismo color para explotarlas; lo que se queda colgando cae y puntúa
doble. Casi todos los mapas son más altos que la pantalla (los primeros de cada animal, no): al empezar se
recorren de arriba abajo y, a medida
que los rompes, bajan en bloques de 3 filas para enseñar lo que hay arriba (la barra de profundidad de la
derecha marca cuánto falta). Cada mapa tiene un límite de disparos; si se acaban, pierdes. No hay línea de
peligro: solo si las burbujas llegaran a bajar hasta el lanzador (hay que pegar muchas seguidas hacia abajo) se
pierde también, porque ya no queda sitio para jugar. Vacía el mapa para completarlo (las piedras y las transparentes
se pueden quedar): si te sobra al menos el 30 % de
los disparos, 3 estrellas; el 10 %, 2; si no, 1. El progreso se guarda en el navegador.

## Modo Rebote

La pantalla de inicio deja elegir entre dos juegos: **Burbujas** (el de siempre) y **Rebote**. Desde el menú (☰),
«Elegir juego» vuelve a ella; la cabecera del menú dice a cuál se juega y «Cómo se juega» explica el que toca. Cada
juego guarda aparte sus estrellas, sus mejores jugadas (y por tanto sus Retos) y su último nivel (`progress-v4` y
`last-level` para Burbujas; `rebote-progress` y `rebote-last-level` para Rebote). Con `?rebote` en la dirección se
entra directamente en Rebote.

En Rebote la bola no se pega, rebota
en las paredes, en lo de arriba de la pantalla y en las burbujas, y rompe cada una que toca, sea del color que sea.
Se desvanece cuando, bajando, pasa la burbuja más baja. Lo que se queda colgando cae, el mapa baja al despejar un
tramo y los disparos son los del nivel. Los colores solo dan puntos: 10 por burbuja, 20 si es del color de la bola.
Las piedras no se rompen (la bola rebota), las transparentes se atraviesan y las de dos golpes se destapan con el
primero. La mira enseña el camino hasta el primer choque. Las especiales guardadas funcionan como siempre y las
peceras no se llenan. La lógica está en `src/bounce.js`. La bola va a 600 px/s, más despacio que una perla, para poder seguir los rebotes.

Los disparos de cada nivel en Rebote no son los de Burbujas: los calcula `node tools/generate-bounce-shots.js`
(un minuto) y los escribe en `src/bounce-shots.js`, que no se edita a mano. Hay que volver a lanzarlo si cambian
los mapas o las reglas del rebote. Juegan dos bots: uno que prueba 60 ángulos y dispara el que más quita (lo mínimo,
`need`, el suelo del Reto) y otro «humano», que prueba 3 ángulos al azar y dispara el mejor; el nivel da la mediana
de 3 partidas suyas (de media, 1,75 veces los de Burbujas).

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
La pantalla de animales enseña el progreso de cada uno y, al entrar, se ve el camino de sus 10 niveles. En el camino,
un cartel «Último» marca el último nivel jugado (sin contar Retos; se guarda en `last-level`), para volver atrás
fácilmente. El orden y las
zonas están en `ZONES` de `src/levels.js`. Los 12 primeros animales (nombres en `src/levels.js`, dibujos en
`src/animals.js`, fondos en `SCENES` de `src/game.js`) llevan todo eso de los 28 nuevos en `src/zones/`.

El progreso se guarda por animal (`progress-v4`): las estrellas de cada nivel, los menos disparos con los que se ha
ganado (la mejor jugada, para el Reto) y los retos superados. El de antes (`progress-v3`, los 12 primeros seguidos)
se pasa al nuevo formato al abrir el juego, así que no se pierde ninguna estrella.

Cada temática tiene su propio fondo mientras se juega (arena y algas, arrecife, pradera de algas, mar abierto,
gran profundidad con el barco hundido), más oscuro cuanto más profunda.

Los 10 niveles de cada temática siguen el mismo plan (`LEVEL_PLAN` en `tools/generate-maps.js`): colores, parte de
perlas sin pareja, tamaño (en burbujas, como múltiplo de las de un mapa normal de su dificultad: unas 150 en la
Tortuga y unas 290 al final) y burbujas especiales:

| Nivel | Colores | Sin pareja | Tamaño | Especiales | Tipos |
| ----- | ------- | ---------- | ------ | ---------- | ----- |
| 1     | 2       | 4 %        | 0,45   | —          | —     |
| 2     | 3       | 3 %        | 0,55   | —          | —     |
| 3     | 3       | 12 %       | 0,6    | 6 %        | 1     |
| 4     | 3       | 12 %       | 1,2    | 7 %        | 1     |
| 5     | 4       | 13 %       | 1,26   | 8 %        | 1     |
| 6     | 4       | 14 %       | 1,32   | 9 %        | 1     |
| 7     | 4       | 16 %       | 1,38   | 11 %       | 2     |
| 8     | 5       | 17 %       | 1,44   | 12 %       | 2     |
| 9     | 5       | 18 %       | 1,5    | 14 %       | 3     |
| 10    | 6       | 25 %       | 1,7    | 16 %       | 4     |

El 1.º es corto y con 2 colores; el 2.º, con 3 y casi todas las perlas con pareja; el 3.º, igual pero con menos
parejas; el 4.º, como el 3.º con el doble de burbujas; del 5.º al 8.º, a medio camino entre el 4.º y el 9.º; el 9.º,
con 5 colores (todos menos uno) y bastantes burbujas, y el 10.º, con los 6, largo y con bastantes sueltas. Entre
temáticas la dificultad sigue subiendo con `d` (`from`/`to` de cada una): mapas más largos, grupos más pequeños y
menos disparos de margen.

Todos los mapas los genera `tools/generate-maps.js` y los guarda en `src/maps.js` (no se edita a mano). Los del
Pulpo conservan las formas hechas a mano de `src/levels.js`, recortadas o repetidas hacia abajo hasta las burbujas
que pide el plan; el generador solo las vuelve a pintar con los colores que tocan:

```bash
node tools/generate-maps.js            # todas las temáticas
node tools/generate-maps.js loro angel # solo esas; las demás se quedan como están
```

El generador es determinista, comprueba las mismas reglas que los tests y fija el límite de disparos con el bot.

## Mapas

Están en `src/maps.js` (y las formas del Pulpo, en `src/levels.js`). Cada fila es un texto de 10 letras (la primera fila es el techo):
`r` rojo · `o` naranja · `y` amarillo · `g` verde · `b` azul · `p` morado · `v` ancla · `x` erizo · `.` hueco.
Las estrellas de mar van con `1`-`6` (de roja a morada), los camaleones con `A C E F H I` (por el color con el que
empiezan) y las medusas eléctricas con `J K L M N Q`. La +1 va con `+`, la −1 con `-`, la transparente con `~` y la
piedra con `#`; y, de rojo a morado, los corales con `D S T U V W`, los peces globo con `! @ $ % ^ &`, los candados
con `( ) [ ] { }`, las llaves con `< > = ? : ;` y las perlas reina con `0 7 8 9 X Z`.
Las de dos golpes van con la letra de su color en mayúscula (`R O Y G B P`), y las bicolores, con una letra por
pareja de colores (`BICOLOR_KEYS` en `src/levels.js`: `a` rojo-naranja, `c` rojo-amarillo… `t` azul-morado).
La 2.ª, 4.ª, 6.ª… fila se dibujan desplazadas media burbuja a la derecha y tienen una bola menos
(la última letra va siempre a `.`), para que los mapas puedan ser simétricos de izquierda a derecha.
`shots` es el límite de disparos y `need`, los que necesita el bot con la semilla 1 (el suelo del límite del Reto).

Están hechos para ser difíciles: casi ningún color forma grupos de más de 2, así que cada explosión
hay que prepararla. A cambio, cada mapa tiene **racimos**: grupos que cuelgan de un tallo cuyo color
forma un grupo de 2 o 3, así que una sola bola bien puesta los suelta enteros. Los primeros mapas de cada
temática son más suaves (menos colores, menos sueltas y algunos grupos de 3). `npm test` comprueba que cada mapa es
válido (ancho correcto, simétrico, ninguna burbuja suelta, grupos pequeños, al menos un racimo), que sigue el plan
(colores, sueltas, burbujas y especiales) y que el bot de `tools/bot.js` lo gana sin pasarse del límite. Para ver
cuántos disparos necesita el bot en cada mapa:

```bash
node tools/bot.js
```

Para probar, abre `http://localhost:5173/?debug` y usa `bubblePop.startLevel(n)` en la consola
del navegador para saltar a cualquier nivel (0 a 399; de 10 en 10 por temática), y `bubblePop.giveSpecial('rocket' | 'mine' | 'rainbow')` para sumar una bola especial y
`bubblePop.setProgress(kind, n)` para llenar su pecera hasta `n`. `bubblePop.startChallenge(t)` juega el Reto de la
temática `t` (0 a 39) si ya lo tiene.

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
