# Coches de ocasión

**Práctica 1 · Aplicaciones Distribuidas en Internet e Interfaces de Usuario**

![HTML5](https://img.shields.io/badge/HTML5-BF3B1A?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-663399?style=flat&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=303030)
![PHP](https://img.shields.io/badge/PHP-545D91?style=flat&logo=php&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB-003545?style=flat&logo=mariadb&logoColor=white)
![Highcharts 12.4.0](https://img.shields.io/badge/Highcharts-12.4.0-514A82?style=flat)
![XAMPP](https://img.shields.io/badge/XAMPP-B84A13?style=flat&logo=xampp&logoColor=white)

Aplicación web de un concesionario ficticio de vehículos de segunda mano. Un comprador puede consultar qué coches siguen disponibles y comparar sus características. El panel de estadísticas permite responder preguntas sobre el negocio, como cuántos coches de una marca se vendieron cada mes o qué presupuesto hace falta para acceder a la oferta actual.

| Página | Qué se puede consultar |
| --- | --- |
| [Inicio](index.html) | Presentación del concesionario y acceso al catálogo. |
| [Productos](productos.html) | Fichas de coches disponibles con fotografía de referencia, matrícula, año, kilometraje, combustible, cambio y precio. El selector se llena con las marcas de los coches disponibles y se actualiza al volver a cargar el catálogo. |
| [Estadísticas](estadisticas.html) | Tres indicadores de inventario y seis gráficos interactivos. Cinco consultan la base de datos del concesionario y el sexto muestra el valor de un euro en cinco divisas. |

## Requisitos e instrucciones de ejecución

Se necesita XAMPP con **Apache**, **PHP** con la extensión `mysqli` y **MySQL/MariaDB**. El navegador necesita acceso a Internet para cargar Highcharts y consultar Frankfurter.

1. Descomprime o copia el proyecto en `C:\xampp\htdocs\ADIIU-Practica-I\`. Comprueba que el fichero de inicio queda en `C:\xampp\htdocs\ADIIU-Practica-I\index.html`.
2. En el panel de XAMPP, pulsa **Start** junto a **Apache** y **MySQL**.
3. Abre [phpMyAdmin](http://localhost/phpmyadmin/) y, desde la pantalla principal del servidor, selecciona **Importar**. Elige [bd/bdproyecto.sql](bd/bdproyecto.sql) y pulsa **Importar**. El script crea la base `COCHES_PROYECTO`, sus tres tablas y los registros de ejemplo. **Si ya existe una base con ese nombre, el script la borra y la vuelve a crear.** Expórtala primero si quieres conservar sus datos.
4. Abre [Coches de ocasión en localhost](http://localhost/ADIIU-Practica-I/). Esta dirección sirve el proyecto a través de Apache, que ejecuta los archivos PHP. Si cambiaste el nombre de la carpeta o el puerto de Apache, ajusta la URL.

La configuración incluida utiliza una conexión local con el usuario `root` y contraseña vacía. Si tu instalación utiliza otras credenciales, actualiza la llamada a `new mysqli(...)` en [el catálogo](api/coches.php) y en [las estadísticas](api/estadisticas.php).

### Cómo comprobar la instalación

| Prueba con los datos de ejemplo | Resultado esperado |
| --- | --- |
| Abre **Productos** y cambia de «Todas las marcas» a «Toyota». | El selector ofrece 17 marcas. Al elegir Toyota, el catálogo pasa de 36 vehículos disponibles a 3 fichas. |
| Abre **Estadísticas**. | Los indicadores muestran **92 coches anunciados**, **36 disponibles** y **56 vendidos**. |
| En **Estadísticas**, selecciona «Toyota» y consulta julio de 2026. | El gráfico «Ventas por mes» muestra **2 ventas** en `2026-07`. Los indicadores siguen mostrando el inventario completo. |
| En **Estadísticas**, cambia de Toyota a Cupra o Tesla. | Aparece un aviso de que la marca elegida todavía no registra ventas. Al volver a Toyota se recupera su gráfico. |

## Tecnologías

| Tecnología | Uso en el proyecto |
| --- | --- |
| HTML y CSS | Las tres páginas comparten cabecera, menú, pie y hoja de estilos. Flexbox distribuye la navegación y CSS Grid organiza las fichas y los gráficos según el ancho de la pantalla. |
| JavaScript y Fetch API | El navegador carga los componentes HTML compartidos, solicita los datos en JSON y actualiza las fichas o los gráficos al cambiar de marca. |
| PHP, `mysqli` y MySQL/MariaDB | Los dos archivos PHP consultan la base de datos. Las consultas que reciben una marca la enlazan como parámetro mediante `bind_param()` y devuelven el resultado con `json_encode()`. |
| Highcharts 12.4.0 | Dibuja los seis gráficos. La biblioteca y sus módulos de accesibilidad y exportación se cargan desde jsDelivr. |
| Frankfurter | Al abrir o recargar Estadísticas se consultan los últimos tipos publicados por Frankfurter, que se actualizan los días hábiles. El gráfico muestra la fecha de los datos y la equivalencia de 1 € en USD, GBP, CHF, CAD y AUD. [Consulta que utiliza la aplicación](https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF,CAD,AUD) |

## Cómo se construye el panel de estadísticas

El filtro de ventas permite seguir un dato desde la base hasta el gráfico. Por ejemplo, al seleccionar **Toyota** ocurre lo siguiente.

1. `js/estadisticas.js` detecta el cambio de marca y hace una petición con `fetch()`. Se puede abrir [la misma consulta en localhost](http://localhost/ADIIU-Practica-I/api/estadisticas.php?tipo=ventas_mes&marca=Toyota) para ver los datos que recibe el navegador.
2. `api/estadisticas.php` recibe `tipo=ventas_mes` y `marca=Toyota`. Une `ventas` y `coches` por `id_coche`, aplica el filtro de marca mediante una consulta preparada y cuenta las ventas por año y mes.
3. PHP devuelve un array JSON con los campos `mes` y `total`. JavaScript lee la respuesta con `respuesta.json()` y pasa los meses y sus recuentos a Highcharts. Cada columna representa las ventas de ese mes y la página permanece abierta durante el cambio.

| Gráfico | De dónde sale el dato |
| --- | --- |
| Ventas por mes | Número de operaciones en `ventas` para la marca seleccionada, agrupadas por mes de `fecha_venta`. |
| Precio medio por marca | Media de `coches.precio_anunciado` de todos los anuncios de cada marca, incluidos los vendidos. |
| Disponibilidad del catálogo | Recuento de anuncios según su `estado_anuncio`, disponible o vendido. |
| Coches por año | Número de vehículos disponibles agrupados por `ano_matriculacion`. |
| Coches por presupuesto | PHP devuelve los precios anunciados de los vehículos disponibles y JavaScript los reparte en cinco tramos. El último incluye los coches de **25.000 € o más**. |
| Tipo de cambio del euro | El navegador consulta Frankfurter directamente. Cada columna indica cuántas unidades de esa divisa equivalen a 1 €. |

Si falla una consulta, la tarjeta afectada muestra un aviso. Por ejemplo, si Frankfurter no responde, los otros cinco gráficos pueden seguir mostrando los datos del concesionario. Si falla la consulta de los indicadores, estos muestran «Sin datos».

## Estructura del código

```text
ADIIU-Practica-I/
├── index.html               Página de inicio
├── productos.html           Catálogo y selector de marca
├── estadisticas.html        Indicadores, filtro de ventas y seis gráficos
├── componentes/
│   ├── header.html          Cabecera con espacio para el menú
│   ├── navbar.html          Navegación entre las tres páginas
│   └── footer.html          Pie común
├── css/
│   └── estilos.css          Estilos compartidos y diseño adaptable
├── js/
│   ├── componentes.js       Inserta los componentes e identifica la página activa
│   ├── catalogo.js          Pide los coches por marca y construye las fichas
│   └── estadisticas.js      Obtiene los datos y configura los gráficos
├── api/
│   ├── coches.php           Devuelve los vehículos disponibles en JSON
│   └── estadisticas.php     Resuelve las consultas del panel según el parámetro tipo
├── bd/
│   └── bdproyecto.sql       Crea el esquema y carga los datos de ejemplo
└── img/coches/              Fotografías de referencia de los modelos
    └── creditos.html        Autoría, licencias y enlaces a los originales
```

## Estructura de la base de datos

La base `COCHES_PROYECTO` tiene tres tablas InnoDB. Un coche puede estar anunciado antes de venderse. Cuando se registra una venta, esta enlaza el vehículo con su comprador y conserva el precio final acordado.

| Tabla | Campos | Claves y relaciones |
| --- | --- | --- |
| `coches` | `id_coche`, `matricula`, `marca`, `modelo`, `ano_matriculacion`, `kilometraje_km`, `combustible`, `tipo_cambio`, `precio_anunciado`, `estado_anuncio`, `fecha_publicacion`, `ruta_foto` | Clave primaria `id_coche`. La matrícula es única. La ruta de la foto permite cargar la imagen correspondiente en el catálogo. |
| `clientes` | `id_cliente`, `dni`, `nombre`, `apellidos`, `genero`, `correo_electronico`, `telefono` | Clave primaria `id_cliente`. El DNI es único. Un cliente puede realizar varias compras. |
| `ventas` | `id_venta`, `id_coche`, `id_cliente`, `fecha_venta`, `precio_final` | Clave primaria `id_venta`. Las claves ajenas apuntan a `coches.id_coche` y `clientes.id_cliente`. Además, `ventas.id_coche` es único para que cada vehículo solo pueda venderse una vez. |

## Accesibilidad y diseño adaptable

- Las tres páginas declaran el español con `lang="es"` y ofrecen el enlace **«Saltar al contenido»**, visible al recibir el foco del teclado. Los selectores de marca tienen una etiqueta asociada y las fotos del catálogo incluyen la marca y el modelo en su texto alternativo.
- Cada gráfico tiene un encabezado asociado mediante `aria-labelledby` y una descripción visible. El módulo de accesibilidad de Highcharts permite recorrer los datos con el teclado. El gráfico de disponibilidad combina la paleta Okabe–Ito con etiquetas de texto y recuentos.
- El panel muestra los gráficos en una columna en pantallas estrechas. A partir de 800 píxeles los distribuye en dos columnas y el gráfico de disponibilidad ocupa todo el ancho.

## Uso de IA

La única herramienta de IA utilizada ha sido **Claude Opus 5.5 (Anthropic)**, a través de la extensión Claude Code para Visual Studio Code. La siguiente tabla indica para qué se usó y en qué parte del trabajo. Los commits en los que intervino la IA llevan el prefijo «(IA)» en el historial del repositorio.

| Finalidad | Qué hizo la IA | Sección o archivos |
| --- | --- | --- |
| Boceto inicial del diseño | Generó una plantilla de ejemplo para visualizar cómo podía quedar la web y tomarla como inspiración. La plantilla se eliminó y las páginas definitivas siguen un estilo parecido, pero no idéntico. | Commit «Plantilla inicial generada por IA» (archivos eliminados después) |
| Estilos CSS | Completó valores de la hoja de estilos, como tamaños, espaciados y colores. El diseño adaptable (*mobile first*, puntos de corte y uso de Flexbox y Grid) se hizo siguiendo las diapositivas de la asignatura. | `css/estilos.css` |
| Paleta accesible | Propuso la paleta Okabe–Ito para que el gráfico de disponibilidad se distinga con daltonismo. | `js/estadisticas.js` |
| Depuración y revisión de código | Ayudó a detectar y corregir errores en código escrito por el grupo. | Archivos HTML, `js/` y `api/` |
| Opciones avanzadas de Highcharts | Explicó y ayudó a configurar opciones avanzadas, como el módulo de accesibilidad. | `js/estadisticas.js`, `estadisticas.html` |
| Integración de la API externa | Ayudó a integrar la consulta a Frankfurter y el gráfico de tipos de cambio. | `js/estadisticas.js` |
| Datos de ejemplo e imágenes | Generó los registros simulados de coches, clientes y ventas, y ayudó a seleccionar las fotografías de referencia. | `bd/bdproyecto.sql`, `img/coches/` |
| Documentación | Apoyo en la redacción de este README: estructura, tono y gramática. | `README.md` |

## Vídeo de demostración

[Ver la demostración de Coches de ocasión en YouTube](https://youtu.be/3N16cX7R_mY)

Las fotografías del catálogo son imágenes de referencia. Se puede consultar la autoría y la licencia de cada una en los [créditos de las fotografías](img/coches/creditos.html).

## Annex – Team work

### Contributions

Trabajamos juntos en la estructura de las páginas, los componentes compartidos, el diseño adaptable, el catálogo con su filtro por marca y el diseño de la base de datos. Además, cada uno se encargó de las siguientes tareas:

- **Jiasheng Liu** desarrolló los gráficos de estadísticas basados en la base de datos y añadió los registros SQL necesarios para mostrar las ventas, los precios y la disponibilidad de los coches.
- **Carlos Rey Gallego** integró la API externa de Frankfurter para mostrar el tipo de cambio del euro en el panel y redactó el README del proyecto.
