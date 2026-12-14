const API = 'api/estadisticas.php';
// Paleta Okabe-Ito: distinguible con los tipos de daltonismo más comunes
if (typeof Highcharts !== 'undefined') {
  Highcharts.setOptions({
    colors: ['#0072B2', '#E69F00', '#009E73', '#CC79A7',
      '#56B4E9', '#D55E00', '#F0E442', '#000000']
  });
}

// Para llamar al endpoint
async function obtenerDatos(tipo, marca) {
  let url = API + '?tipo=' + encodeURIComponent(tipo);
  if (marca !== undefined) {
    url += '&marca=' + encodeURIComponent(marca);
  }
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
  return respuesta.json();
}


// 1. Ventas por mes (columnas), filtrado por marca
let graficoVentas;
const avisoVentas = document.getElementById('aviso-ventas');
const selectorVentas = document.getElementById('selector-marca');

async function dibujarVentasPorMes(marca) {
  if (graficoVentas) {
    graficoVentas.destroy();
    graficoVentas = null;
  }
  avisoVentas.textContent = '';
  let datos;
  try {
    datos = await obtenerDatos('ventas_mes', marca);
  } catch {
    if (selectorVentas.value === marca) {
      avisoVentas.textContent = 'No se han podido consultar las ventas de ' + marca + '.';
    }
    return;
  }
  if (selectorVentas.value !== marca) return;
  if (datos.length === 0) {
    avisoVentas.textContent = 'Todavía no hay ventas registradas para ' + marca + '.';
    return;
  }
  graficoVentas = Highcharts.chart('ventas-por-mes', {
    chart: { type: 'column' },
    title: { text: 'Ventas de ' + marca + ' por mes' },
    xAxis: { categories: datos.map(d => d.mes), title: { text: 'Mes' } },
    yAxis: { title: { text: 'Coches vendidos' }, allowDecimals: false, min: 0 },
    legend: { enabled: false },
    series: [{ name: 'Vendidos', data: datos.map(d => Number(d.total)) }]
  });
}

// 2. Precio medio por marca (barras horizontales)
async function dibujarPrecioPorMarca() {
  const datos = await obtenerDatos('precio_marca')

  Highcharts.chart('precio-por-marca', {
    chart: {
      type: 'bar', // 26 px por marca + espacio para título y eje; así caben todas las etiquetas
      height: datos.length * 26 + 120
    },
    title: { text: 'Precio medio anunciado por marca' },
    xAxis: { categories: datos.map(d => d.marca) },
    yAxis: { title: { text: 'Euros' }, min: 0 },
    legend: { enabled: false },
    series: [{
      name: 'Precio medio',
      data: datos.map(d => Number(d.precio_medio)),
      tooltip: { valueSuffix: ' €' }
    }]
  });
}

// 3. Disponibilidad (donut)
async function dibujarDisponibilidad() {
  const datos = await obtenerDatos('disponibilidad');
  Highcharts.chart('disponibilidad', {
    chart: { type: 'pie' },
    title: { text: 'Disponibilidad del catálogo' },
    plotOptions: {
      pie: { innerSize: '50%', dataLabels: { format: '{point.name}: {point.y}' } }
    },
    series: [{
      name: 'Coches',
      data: datos.map(d => ({
        name: d.estado === 'disponible' ? 'Disponibles' : 'Vendidos',
        y: Number(d.total),
        color: d.estado === 'disponible' ? '#0072B2' : '#E69F00'
      }))
    }]
  });
}


// 4. Coches disponibles por año de matriculación (columnas)
async function dibujarDisponiblesPorAno() {
  const datos = await obtenerDatos('disponibles_ano');

  Highcharts.chart('disponibles-ano', {
    chart: { type: 'column' },
    title: { text: 'Coches disponibles por año' },
    xAxis: { categories: datos.map(d => String(d.ano)), title: { text: 'Año de matriculación' } },
    yAxis: { title: { text: 'Coches' }, allowDecimals: false, min: 0 },
    legend: { enabled: false },
    plotOptions: { column: { dataLabels: { enabled: true } } },
    series: [{ name: 'Disponibles', data: datos.map(d => Number(d.total)) }]
  });
}



// 5. Coches disponibles por rango de precio (columnas)
async function dibujarRangosPrecio() {
  const datos = await obtenerDatos('precios_disponibles');
  const rangos = ['< 10k €', '10k–15k €', '15k–20k €', '20k–25k €', '≥ 25k €'];
  const cuenta = [0, 0, 0, 0, 0];

  for (const fila of datos) {
    const precio = Number(fila.precio_anunciado);
    if (precio < 10000) cuenta[0]++;
    else if (precio < 15000) cuenta[1]++;
    else if (precio < 20000) cuenta[2]++;
    else if (precio < 25000) cuenta[3]++;
    else cuenta[4]++;
  }

  Highcharts.chart('rangos-precio', {
    chart: { type: 'column' },
    title: { text: 'Coches disponibles por presupuesto' },
    xAxis: { categories: rangos, title: { text: 'Precio (k € = miles de euros)' } },
    yAxis: { title: { text: 'Coches' }, allowDecimals: false, min: 0 },
    legend: { enabled: false },
    plotOptions: { column: { dataLabels: { enabled: true } } },
    series: [{ name: 'Disponibles', data: cuenta }]
  });
}

// 6. API externa: tipo de cambio de 1 EUR en otras divisas (Frankfurter)
async function dibujarCambioDivisas() {
  const url = 'https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD,GBP,CHF,CAD,AUD';
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
  const datos = await respuesta.json();

  const divisas = Object.keys(datos.rates);
  const valores = Object.values(datos.rates);

  Highcharts.chart('cambio-divisas', {
    chart: { type: 'column' },
    title: { text: 'Valor de 1 € en divisas internacionales' },
    subtitle: { text: 'Cotización oficial del ' + datos.date },
    xAxis: {
      categories: divisas,
      title: { text: 'Divisa' }
    },
    yAxis: {
      title: { text: 'Equivalencia por 1 €' },
      min: 0
    },
    legend: { enabled: false },
    plotOptions: {
      column: {
        dataLabels: { enabled: true }
      }
    },
    series: [{
      name: 'Cambio (1 EUR)',
      data: valores
    }]
  });
}



// Indicadores principales
async function cargarResumen() {
  const datos = await obtenerDatos('resumen');

  document.getElementById('total-coches').textContent = datos.total;
  document.getElementById('total-disponibles').textContent = datos.disponibles;
  document.getElementById('total-vendidos').textContent = datos.vendidos;
}

// Selector de marca
async function cargarSelectorMarcas() {
  const marcas = await obtenerDatos('marcas');


  for (const fila of marcas) {
    const opcion = document.createElement('option');
    opcion.setAttribute('value', fila.marca);
    opcion.textContent = fila.marca;
    selectorVentas.appendChild(opcion);
  }


  if (marcas.length === 0) {
    avisoVentas.textContent = 'No hay marcas registradas.';
    return;
  }
  function mostrarVentasSeleccionadas() {
    dibujarVentasPorMes(selectorVentas.value).catch(() => {
      avisoVentas.textContent = 'No se ha podido mostrar el gráfico de ventas.';
    });
  }
  selectorVentas.addEventListener('change', mostrarVentasSeleccionadas);
  mostrarVentasSeleccionadas();
}

function mostrarAviso(id, mensaje) {
  document.getElementById(id).textContent = mensaje;
}

// Arranque
document.addEventListener('DOMContentLoaded', () => {
  cargarSelectorMarcas().catch(() => {
    avisoVentas.textContent = 'No se han podido cargar las marcas para consultar las ventas.';
  });
  dibujarPrecioPorMarca().catch(() => mostrarAviso('precio-por-marca', 'No se ha podido mostrar el precio medio por marca.'));
  dibujarDisponibilidad().catch(() => mostrarAviso('disponibilidad', 'No se ha podido mostrar la disponibilidad del catálogo.'));
  dibujarDisponiblesPorAno().catch(() => mostrarAviso('disponibles-ano', 'No se han podido mostrar los coches disponibles por año.'));
  dibujarRangosPrecio().catch(() => mostrarAviso('rangos-precio', 'No se han podido mostrar los coches por presupuesto.'));
  dibujarCambioDivisas().catch(() => mostrarAviso('cambio-divisas', 'No se han podido mostrar los tipos de cambio. Vuelve a intentarlo más tarde.'));
  cargarResumen().catch(() => {
    for (const indicador of document.querySelectorAll('.stat-value')) {
      indicador.textContent = 'Sin datos';
    }
  });
});

