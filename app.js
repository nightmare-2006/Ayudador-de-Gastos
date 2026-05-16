// 1. Recuperar datos (una sola declaración)
let ingresos = JSON.parse(localStorage.getItem("ingresos")) || null;

function normalizarIngresos() {
  if (!ingresos) return;

  // 2. Asegurar que exista el array de extras
  if (!Array.isArray(ingresos.extras)) {
    ingresos.extras = [];
  }

  // 3. Mover el 'extra' antiguo al array de 'extras'
  if (ingresos.extra && Number(ingresos.extra) > 0) {
    ingresos.extras.push({
      id: Date.now(),
      nombre: "Ingreso extra inicial",
      monto: Number(ingresos.extra), // Corregido el acceso y cierre de comillas
      fecha: obtenerFechaHoy(),
      nota: "Registrado desde la configuración inicial"
    });

    // 4. Limpiar el campo viejo y guardar
    delete ingresos.extra;
    localStorage.setItem("ingresos", JSON.stringify(ingresos));
  }
}

function guardarIngresos() {
  const ingresoMensual = Number(document.getElementById("ingresoMensual").value);
  const ingresoExtra = Number(document.getElementById("ingresoExtra").value) || 0;

  if (ingresoMensual <= 0 || isNaN(ingresoMensual)) {
    alert("Debes ingresar un ingreso mensual válido.");
    return;
  }

  ingresos = {
    mensual: ingresoMensual,
    extras: []
  };

  if (ingresoExtra > 0) {
    ingresos.extras.push({
      id: Date.now(),
      nombre: "Ingreso extra inicial",
      monto: ingresoExtra,
      fecha: obtenerFechaHoy(),
      nota: "Registrado desde la configuración inicial"
    });
  }

  localStorage.setItem("ingresos", JSON.stringify(ingresos));

  cargarInputsIngresos();
  renderizarTodo();
  mostrarPantalla("menuPrincipal");
}

function cargarInputsIngresos() {
  if (!ingresos) return;

  normalizarIngresos();

  const inputIngresoMensual = document.getElementById("editarIngresoMensual");

  if (inputIngresoMensual) {
    inputIngresoMensual.value = ingresos.mensual || 0;
  }
}

function actualizarIngresos() {
  actualizarIngresoMensual();
}

function actualizarIngresoMensual() {
  const inputIngresoMensual = document.getElementById("editarIngresoMensual");

  if (!inputIngresoMensual) return;

  const ingresoMensual = Number(inputIngresoMensual.value);

  if (ingresoMensual <= 0 || isNaN(ingresoMensual)) {
    alert("El ingreso mensual debe ser mayor a cero.");
    return;
  }

  normalizarIngresos();

  ingresos.mensual = ingresoMensual;

  localStorage.setItem("ingresos", JSON.stringify(ingresos));

  alert("Ingreso mensual actualizado correctamente.");

  renderizarIngresos();
  actualizarMenuPrincipal();
  actualizarResumen();
}

function agregarIngresoExtra() {
  normalizarIngresos();

  const nombre = document.getElementById("nombreIngresoExtra").value.trim();
  const monto = Number(document.getElementById("montoIngresoExtra").value);
  const fecha = document.getElementById("fechaIngresoExtra").value;
  const nota = document.getElementById("notaIngresoExtra").value.trim();

  if (nombre === "") {
    alert("Debes escribir el nombre del ingreso extra.");
    return;
  }

  if (monto <= 0 || isNaN(monto)) {
    alert("Debes ingresar un monto válido.");
    return;
  }

  if (fecha === "") {
    alert("Debes seleccionar una fecha.");
    return;
  }

  const ingresoExtra = {
    id: Date.now(),
    nombre: nombre,
    monto: monto,
    fecha: fecha,
    nota: nota
  };

  ingresos.extras.push(ingresoExtra);

  localStorage.setItem("ingresos", JSON.stringify(ingresos));

  document.getElementById("nombreIngresoExtra").value = "";
  document.getElementById("montoIngresoExtra").value = "";
  document.getElementById("fechaIngresoExtra").value = obtenerFechaHoy();
  document.getElementById("notaIngresoExtra").value = "";

  renderizarIngresos();
  actualizarMenuPrincipal();
  actualizarResumen();
}

function renderizarIngresos() {
  if (!ingresos) return;

  normalizarIngresos();

  const totalIngresosVista = document.getElementById("totalIngresosVista");
  const vistaIngresoMensual = document.getElementById("vistaIngresoMensual");
  const vistaIngresosExtras = document.getElementById("vistaIngresosExtras");
  const historialIngresosExtras = document.getElementById("historialIngresosExtras");
  const totalHistorialIngresosExtras = document.getElementById("totalHistorialIngresosExtras");

  const ingresoMensual = Number(ingresos.mensual) || 0;

  const totalExtras = ingresos.extras.reduce(function(suma, ingresoExtra) {
    return suma + Number(ingresoExtra.monto);
  }, 0);

  const totalIngresos = ingresoMensual + totalExtras;

  if (totalIngresosVista) {
    totalIngresosVista.textContent = `${totalIngresos} Bs`;
  }

  if (vistaIngresoMensual) {
    vistaIngresoMensual.textContent = `${ingresoMensual} Bs`;
  }

  if (vistaIngresosExtras) {
    vistaIngresosExtras.textContent = `${totalExtras} Bs`;
  }

  if (totalHistorialIngresosExtras) {
    totalHistorialIngresosExtras.textContent = `${totalExtras} Bs`;
  }

  if (!historialIngresosExtras) return;

  historialIngresosExtras.innerHTML = "";

  if (ingresos.extras.length === 0) {
    historialIngresosExtras.innerHTML = `<p class="texto-suave">Todavía no hay ingresos extras registrados.</p>`;
    return;
  }

  ingresos.extras.slice().reverse().forEach(function(ingresoExtra) {
    const item = document.createElement("div");
    item.className = "item-lista producto-item ingreso-extra-item";

    item.innerHTML = `
      <div class="producto-detalle">
        <span class="producto-nombre">${ingresoExtra.nombre}</span>
        <span class="producto-subtexto">Fecha: ${ingresoExtra.fecha}</span>
        ${
          ingresoExtra.nota
          ? `<span class="gasto-nota">Nota: ${ingresoExtra.nota}</span>`
          : ""
        }
      </div>

      <div class="acciones">
        <strong class="ingreso-extra-monto">${ingresoExtra.monto} Bs</strong>
        <button class="btn-editar" onclick="editarIngresoExtra(${ingresoExtra.id})">Editar</button>
        <button class="btn-eliminar" onclick="eliminarIngresoExtra(${ingresoExtra.id})">Eliminar</button>
      </div>
    `;

    historialIngresosExtras.appendChild(item);
  });
}

function editarIngresoExtra(id) {
  normalizarIngresos();

  const ingresoExtra = ingresos.extras.find(function(item) {
    return item.id === id;
  });

  if (!ingresoExtra) return;

  const nuevoNombre = prompt("Nombre del ingreso extra:", ingresoExtra.nombre);

  if (!nuevoNombre || nuevoNombre.trim() === "") {
    alert("El nombre no puede estar vacío.");
    return;
  }

  const nuevoMonto = Number(prompt("Monto del ingreso extra:", ingresoExtra.monto));

  if (nuevoMonto <= 0 || isNaN(nuevoMonto)) {
    alert("Monto no válido.");
    return;
  }

  const nuevaFecha = prompt("Fecha en formato AAAA-MM-DD:", ingresoExtra.fecha);

  if (!nuevaFecha || nuevaFecha.trim() === "") {
    alert("La fecha no puede estar vacía.");
    return;
  }

  const nuevaNota = prompt("Nota opcional:", ingresoExtra.nota || "");

  ingresoExtra.nombre = nuevoNombre.trim();
  ingresoExtra.monto = nuevoMonto;
  ingresoExtra.fecha = nuevaFecha.trim();
  ingresoExtra.nota = nuevaNota ? nuevaNota.trim() : "";

  localStorage.setItem("ingresos", JSON.stringify(ingresos));

  renderizarIngresos();
  actualizarMenuPrincipal();
  actualizarResumen();
}

function eliminarIngresoExtra(id) {
  const confirmar = confirm("¿Seguro que deseas eliminar este ingreso extra?");

  if (!confirmar) return;

  normalizarIngresos();

  ingresos.extras = ingresos.extras.filter(function(ingresoExtra) {
    return ingresoExtra.id !== id;
  });

  localStorage.setItem("ingresos", JSON.stringify(ingresos));

  renderizarIngresos();
  actualizarMenuPrincipal();
  actualizarResumen();
}

function obtenerTotalIngresos() {
  if (!ingresos) return 0;

  normalizarIngresos();

  const ingresoMensual = Number(ingresos.mensual) || 0;

  const totalExtras = ingresos.extras.reduce(function(suma, ingresoExtra) {
    return suma + Number(ingresoExtra.monto);
  }, 0);

  return ingresoMensual + totalExtras;
}

/* ========================= */
/* COMPRAS */
/* ========================= */

function agregarProductoCompra() {
  const nombre = document.getElementById("nombreProducto").value.trim();
  const precio = Number(document.getElementById("precioProducto").value);
  const cantidad = Number(document.getElementById("cantidadProducto").value);

  if (nombre === "") {
    alert("Debes escribir el nombre del producto.");
    return;
  }

  if (precio <= 0 || isNaN(precio)) {
    alert("Debes ingresar un precio válido.");
    return;
  }

  if (cantidad <= 0 || isNaN(cantidad)) {
    alert("La cantidad debe ser mayor a cero.");
    return;
  }

  const producto = {
    id: Date.now(),
    nombre: nombre,
    precio: precio,
    cantidad: cantidad,
    subtotal: precio * cantidad
  };

  compraActual.push(producto);
  guardarProductoFrecuente(nombre, precio);

  document.getElementById("nombreProducto").value = "";
  document.getElementById("precioProducto").value = "";
  document.getElementById("cantidadProducto").value = 1;

  renderizarCompras();
  renderizarProductosGuardados();
}

function guardarProductoFrecuente(nombre, precio) {
  const indice = productosGuardados.findIndex(function(producto) {
    return producto.nombre.toLowerCase() === nombre.toLowerCase();
  });

  if (indice >= 0) {
    productosGuardados[indice].precio = precio;
  } else {
    productosGuardados.push({
      id: Date.now(),
      nombre: nombre,
      precio: precio
    });
  }

  localStorage.setItem("productosGuardados", JSON.stringify(productosGuardados));
}

function renderizarCompras() {
  const lista = document.getElementById("listaCompras");
  const totalCompra = document.getElementById("totalCompra");
  const totalCompraGrande = document.getElementById("totalCompraGrande");

  if (!lista) return;

  lista.innerHTML = "";

  if (compraActual.length === 0) {
    lista.innerHTML = `<p class="texto-suave">Todavía no hay productos en la compra actual.</p>`;
  }

  compraActual.forEach(function(producto) {
    const item = document.createElement("div");
    item.className = "item-lista producto-item";

    item.innerHTML = `
      <div class="producto-detalle">
        <span class="producto-nombre">${producto.nombre}</span>
        <span class="producto-subtexto">
          Cantidad: ${producto.cantidad} | Precio unitario: ${producto.precio} Bs
        </span>
        <span class="producto-precio">Subtotal: ${producto.subtotal} Bs</span>
      </div>

      <div class="acciones">
        <button class="btn-editar" onclick="editarProductoCompra(${producto.id})">Editar</button>
        <button class="btn-eliminar" onclick="eliminarProductoCompra(${producto.id})">Eliminar</button>
      </div>
    `;

    lista.appendChild(item);
  });

  const total = calcularTotalCompraActual();

  if (totalCompra) {
    totalCompra.textContent = `${total} Bs`;
  }

  if (totalCompraGrande) {
    totalCompraGrande.textContent = `${total} Bs`;
  }
}

function calcularTotalCompraActual() {
  return compraActual.reduce(function(suma, producto) {
    return suma + Number(producto.subtotal);
  }, 0);
}

function editarProductoCompra(id) {
  const producto = compraActual.find(function(item) {
    return item.id === id;
  });

  if (!producto) return;

  const nuevoNombre = prompt("Nombre del producto:", producto.nombre);

  if (!nuevoNombre || nuevoNombre.trim() === "") {
    alert("El nombre no puede estar vacío.");
    return;
  }

  const nuevoPrecio = Number(prompt("Nuevo precio:", producto.precio));

  if (nuevoPrecio <= 0 || isNaN(nuevoPrecio)) {
    alert("Precio no válido.");
    return;
  }

  const nuevaCantidad = Number(prompt("Nueva cantidad:", producto.cantidad));

  if (nuevaCantidad <= 0 || isNaN(nuevaCantidad)) {
    alert("Cantidad no válida.");
    return;
  }

  producto.nombre = nuevoNombre.trim();
  producto.precio = nuevoPrecio;
  producto.cantidad = nuevaCantidad;
  producto.subtotal = nuevoPrecio * nuevaCantidad;

  guardarProductoFrecuente(producto.nombre, nuevoPrecio);

  renderizarCompras();
  renderizarProductosGuardados();
}

function eliminarProductoCompra(id) {
  compraActual = compraActual.filter(function(producto) {
    return producto.id !== id;
  });

  renderizarCompras();
}

function guardarCompraComoGasto() {
  if (compraActual.length === 0) {
    alert("No hay productos para guardar.");
    return;
  }

  const total = calcularTotalCompraActual();
  const fechaActual = obtenerFechaHoy();

  const compraGuardada = {
    id: Date.now(),
    fecha: fechaActual,
    total: total,
    productos: compraActual.map(function(producto) {
      return {
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad: producto.cantidad,
        subtotal: producto.subtotal
      };
    })
  };

  historialCompras.push(compraGuardada);
  localStorage.setItem("historialCompras", JSON.stringify(historialCompras));

  const gastoCompra = {
    id: Date.now() + 1,
    nombre: "Compra general",
    monto: total,
    categoria: "Compras",
    metodoPago: "No registrado",
    fecha: fechaActual,
    nota: "Registrado desde el módulo de compras"
  };

  gastos.push(gastoCompra);
  localStorage.setItem("gastos", JSON.stringify(gastos));

  compraActual = [];

  alert("Compra guardada correctamente como gasto.");

  renderizarTodo();
}

function renderizarProductosGuardados() {
  const contenedor = document.getElementById("productosGuardados");
  const datalist = document.getElementById("productosGuardadosLista");
  const buscador = document.getElementById("buscarProductoGuardado");

  if (!contenedor || !datalist) return;

  contenedor.innerHTML = "";
  datalist.innerHTML = "";

  productosGuardados.forEach(function(producto) {
    const option = document.createElement("option");
    option.value = producto.nombre;
    datalist.appendChild(option);
  });

  let productosFiltrados = productosGuardados;

  if (buscador && buscador.value.trim() !== "") {
    const texto = buscador.value.toLowerCase();

    productosFiltrados = productosGuardados.filter(function(producto) {
      return producto.nombre.toLowerCase().includes(texto);
    });
  }

  if (productosFiltrados.length === 0) {
    contenedor.innerHTML = `<p class="texto-suave">No hay productos guardados para mostrar.</p>`;
    return;
  }

  productosFiltrados.forEach(function(producto) {
    const item = document.createElement("div");
    item.className = "item-lista producto-item";

    item.innerHTML = `
      <div class="producto-detalle">
        <span class="producto-nombre">${producto.nombre}</span>
        <span class="producto-subtexto">Precio guardado</span>
        <span class="producto-precio">${producto.precio} Bs</span>
      </div>

      <div class="acciones">
        <button class="btn-usar" onclick="usarProductoGuardado(${producto.id})">Usar</button>
        <button class="btn-editar" onclick="editarProductoGuardado(${producto.id})">Editar precio</button>
        <button class="btn-eliminar" onclick="eliminarProductoGuardado(${producto.id})">Eliminar</button>
      </div>
    `;

    contenedor.appendChild(item);
  });
}

function usarProductoGuardado(id) {
  const producto = productosGuardados.find(function(item) {
    return item.id === id;
  });

  if (!producto) return;

  document.getElementById("nombreProducto").value = producto.nombre;
  document.getElementById("precioProducto").value = producto.precio;
  document.getElementById("cantidadProducto").value = 1;
}

function editarProductoGuardado(id) {
  const producto = productosGuardados.find(function(item) {
    return item.id === id;
  });

  if (!producto) return;

  const nuevoPrecio = Number(prompt("Nuevo precio para " + producto.nombre, producto.precio));

  if (nuevoPrecio <= 0 || isNaN(nuevoPrecio)) {
    alert("Precio no válido.");
    return;
  }

  producto.precio = nuevoPrecio;

  localStorage.setItem("productosGuardados", JSON.stringify(productosGuardados));

  renderizarProductosGuardados();
}

function eliminarProductoGuardado(id) {
  const confirmar = confirm("¿Seguro que deseas eliminar este producto guardado?");

  if (!confirmar) return;

  productosGuardados = productosGuardados.filter(function(producto) {
    return producto.id !== id;
  });

  localStorage.setItem("productosGuardados", JSON.stringify(productosGuardados));
  renderizarProductosGuardados();
}

function autocompletarPrecioProducto() {
  const nombre = document.getElementById("nombreProducto").value.trim().toLowerCase();
  const precioInput = document.getElementById("precioProducto");

  const productoEncontrado = productosGuardados.find(function(producto) {
    return producto.nombre.toLowerCase() === nombre;
  });

  if (productoEncontrado) {
    precioInput.value = productoEncontrado.precio;
  }
}

function cambiarCantidadProducto(cambio) {
  const cantidadInput = document.getElementById("cantidadProducto");
  let cantidad = Number(cantidadInput.value);

  if (isNaN(cantidad) || cantidad <= 0) {
    cantidad = 1;
  }

  cantidad = cantidad + cambio;

  if (cantidad < 1) {
    cantidad = 1;
  }

  cantidadInput.value = cantidad;
}

function vaciarCompraActual() {
  if (compraActual.length === 0) {
    alert("La compra actual ya está vacía.");
    return;
  }

  const confirmar = confirm("¿Seguro que deseas vaciar la compra actual?");

  if (!confirmar) return;

  compraActual = [];
  renderizarCompras();
}

/* ========================= */
/* HISTORIAL DE COMPRAS */
/* ========================= */

function renderizarHistorialCompras() {
  const contenedor = document.getElementById("historialCompras");

  if (!contenedor) return;

  contenedor.innerHTML = "";

  if (historialCompras.length === 0) {
    contenedor.innerHTML = `<p class="texto-suave">Todavía no hay compras guardadas.</p>`;
    return;
  }

  historialCompras.slice().reverse().forEach(function(compra) {
    const cantidadProductos = compra.productos.length;

    const item = document.createElement("div");
    item.className = "item-lista producto-item";

    item.innerHTML = `
      <div class="producto-detalle">
        <span class="producto-nombre">Compra del ${compra.fecha}</span>
        <span class="producto-subtexto">${cantidadProductos} producto(s) registrados</span>
        <span class="producto-precio">Total: ${compra.total} Bs</span>
      </div>

      <div class="acciones">
        <button class="btn-editar" onclick="verDetalleCompra(${compra.id})">Ver</button>
        <button class="btn-eliminar" onclick="eliminarCompraHistorial(${compra.id})">Eliminar</button>
      </div>
    `;

    contenedor.appendChild(item);
  });
}

function verDetalleCompra(id) {
  const compra = historialCompras.find(function(item) {
    return item.id === id;
  });

  if (!compra) return;

  let detalle = `Compra del ${compra.fecha}\n\n`;

  compra.productos.forEach(function(producto) {
    detalle += `${producto.nombre} - ${producto.cantidad} x ${producto.precio} Bs = ${producto.subtotal} Bs\n`;
  });

  detalle += `\nTotal: ${compra.total} Bs`;

  alert(detalle);
}

function eliminarCompraHistorial(id) {
  const confirmar = confirm("¿Seguro que deseas eliminar esta compra del historial?");

  if (!confirmar) return;

  historialCompras = historialCompras.filter(function(compra) {
    return compra.id !== id;
  });

  localStorage.setItem("historialCompras", JSON.stringify(historialCompras));

  renderizarHistorialCompras();
}

/* ========================= */
/* GASTOS COTIDIANOS */
/* ========================= */

function agregarGasto() {
  const nombre = document.getElementById("nombreGasto").value.trim();
  const monto = Number(document.getElementById("montoGasto").value);
  const categoria = document.getElementById("categoriaGasto").value;
  const metodoPago = document.getElementById("metodoPagoGasto").value;
  const fecha = document.getElementById("fechaGasto").value;
  const nota = document.getElementById("notaGasto").value.trim();

  if (nombre === "") {
    alert("Debes escribir el nombre del gasto.");
    return;
  }

  if (monto <= 0 || isNaN(monto)) {
    alert("Debes ingresar un monto válido.");
    return;
  }

  if (fecha === "") {
    alert("Debes seleccionar una fecha.");
    return;
  }

  const gasto = {
    id: Date.now(),
    nombre: nombre,
    monto: monto,
    categoria: categoria,
    metodoPago: metodoPago,
    fecha: fecha,
    nota: nota
  };

  gastos.push(gasto);
  localStorage.setItem("gastos", JSON.stringify(gastos));

  document.getElementById("nombreGasto").value = "";
  document.getElementById("montoGasto").value = "";
  document.getElementById("categoriaGasto").value = "Comida";
  document.getElementById("metodoPagoGasto").value = "Efectivo";
  document.getElementById("fechaGasto").value = obtenerFechaHoy();
  document.getElementById("notaGasto").value = "";

  renderizarGastos();
  actualizarResumen();
}

function renderizarGastos() {
  const historial = document.getElementById("historialGastos");
  const totalHistorial = document.getElementById("totalHistorialGastos");

  if (!historial) return;

  historial.innerHTML = "";

  const gastosFiltrados = obtenerGastosFiltrados();

  const totalFiltrado = gastosFiltrados.reduce(function(suma, gasto) {
    return suma + Number(gasto.monto);
  }, 0);

  if (totalHistorial) {
    totalHistorial.textContent = `${totalFiltrado} Bs`;
  }

  actualizarResumenGastosCotidianos();

  if (gastosFiltrados.length === 0) {
    historial.innerHTML = `<p class="texto-suave">No hay gastos para mostrar.</p>`;
    return;
  }

  gastosFiltrados.slice().reverse().forEach(function(gasto) {
    const item = document.createElement("div");

    item.className = `item-lista producto-item gasto-item categoria-${gasto.categoria}`;

    item.innerHTML = `
      <div class="producto-detalle">
        <span class="producto-nombre">${gasto.nombre}</span>
        <span class="gasto-categoria">${gasto.categoria}</span>
        <span class="producto-subtexto">
          Fecha: ${gasto.fecha} | Pago: ${gasto.metodoPago || "No registrado"}
        </span>
        ${
          gasto.nota 
          ? `<span class="gasto-nota">Nota: ${gasto.nota}</span>` 
          : ""
        }
      </div>

      <div class="acciones">
        <strong>${gasto.monto} Bs</strong>
        <button class="btn-editar" onclick="editarGasto(${gasto.id})">Editar</button>
        <button class="btn-eliminar" onclick="eliminarGasto(${gasto.id})">Eliminar</button>
      </div>
    `;

    historial.appendChild(item);
  });
}

function eliminarGasto(id) {
  const confirmar = confirm("¿Seguro que deseas eliminar este gasto?");

  if (!confirmar) return;

  gastos = gastos.filter(function(gasto) {
    return gasto.id !== id;
  });

  localStorage.setItem("gastos", JSON.stringify(gastos));

  renderizarGastos();
  actualizarResumen();
}

function obtenerGastosFiltrados() {
  const buscarTextoInput = document.getElementById("buscarGastoTexto");
  const filtroCategoriaInput = document.getElementById("filtroCategoriaGasto");
  const filtroFechaInput = document.getElementById("filtroFechaGasto");

  let resultado = gastos.slice();

  if (buscarTextoInput && buscarTextoInput.value.trim() !== "") {
    const texto = buscarTextoInput.value.trim().toLowerCase();

    resultado = resultado.filter(function(gasto) {
      const nombre = gasto.nombre.toLowerCase();
      const categoria = gasto.categoria.toLowerCase();
      const nota = gasto.nota ? gasto.nota.toLowerCase() : "";

      return (
        nombre.includes(texto) ||
        categoria.includes(texto) ||
        nota.includes(texto)
      );
    });
  }

  if (filtroCategoriaInput && filtroCategoriaInput.value !== "Todas") {
    resultado = resultado.filter(function(gasto) {
      return gasto.categoria === filtroCategoriaInput.value;
    });
  }

  if (filtroFechaInput && filtroFechaInput.value !== "") {
    resultado = resultado.filter(function(gasto) {
      return gasto.fecha === filtroFechaInput.value;
    });
  }

  return resultado;
}

function limpiarFiltrosGastos() {
  const buscarTextoInput = document.getElementById("buscarGastoTexto");
  const filtroCategoriaInput = document.getElementById("filtroCategoriaGasto");
  const filtroFechaInput = document.getElementById("filtroFechaGasto");

  if (buscarTextoInput) buscarTextoInput.value = "";
  if (filtroCategoriaInput) filtroCategoriaInput.value = "Todas";
  if (filtroFechaInput) filtroFechaInput.value = "";

  renderizarGastos();
}

function actualizarResumenGastosCotidianos() {
  const totalGastosCotidianos = document.getElementById("totalGastosCotidianos");
  const cantidadGastosCotidianos = document.getElementById("cantidadGastosCotidianos");
  const promedioGastosCotidianos = document.getElementById("promedioGastosCotidianos");

  if (!totalGastosCotidianos || !cantidadGastosCotidianos || !promedioGastosCotidianos) {
    return;
  }

  const total = gastos.reduce(function(suma, gasto) {
    return suma + Number(gasto.monto);
  }, 0);

  const cantidad = gastos.length;

  let promedio = 0;

  if (cantidad > 0) {
    promedio = total / cantidad;
  }

  totalGastosCotidianos.textContent = `${total} Bs`;
  cantidadGastosCotidianos.textContent = cantidad;
  promedioGastosCotidianos.textContent = `${promedio.toFixed(2)} Bs`;
}

function editarGasto(id) {
  const gasto = gastos.find(function(item) {
    return item.id === id;
  });

  if (!gasto) return;

  const nuevoNombre = prompt("Nombre del gasto:", gasto.nombre);

  if (!nuevoNombre || nuevoNombre.trim() === "") {
    alert("El nombre no puede estar vacío.");
    return;
  }

  const nuevoMonto = Number(prompt("Monto del gasto:", gasto.monto));

  if (nuevoMonto <= 0 || isNaN(nuevoMonto)) {
    alert("Monto no válido.");
    return;
  }

  const nuevaCategoria = prompt(
    "Categoría del gasto: Comida, Transporte, Salidas, Caprichos, Suscripciones, Salud, Vivienda, Compras u Otros",
    gasto.categoria
  );

  if (!nuevaCategoria || nuevaCategoria.trim() === "") {
    alert("La categoría no puede estar vacía.");
    return;
  }

  const nuevoMetodoPago = prompt(
    "Método de pago: Efectivo, Tarjeta débito, Tarjeta crédito, QR, Transferencia u Otro",
    gasto.metodoPago || "Efectivo"
  );

  const nuevaFecha = prompt("Fecha del gasto en formato AAAA-MM-DD:", gasto.fecha);

  if (!nuevaFecha || nuevaFecha.trim() === "") {
    alert("La fecha no puede estar vacía.");
    return;
  }

  const nuevaNota = prompt("Nota opcional:", gasto.nota || "");

  gasto.nombre = nuevoNombre.trim();
  gasto.monto = nuevoMonto;
  gasto.categoria = nuevaCategoria.trim();
  gasto.metodoPago = nuevoMetodoPago ? nuevoMetodoPago.trim() : "Efectivo";
  gasto.fecha = nuevaFecha.trim();
  gasto.nota = nuevaNota ? nuevaNota.trim() : "";

  localStorage.setItem("gastos", JSON.stringify(gastos));

  renderizarGastos();
  actualizarResumen();
}

/* ========================= */
/* RESUMEN */
/* ========================= */

function actualizarResumen() {
  const totalIngresos = obtenerTotalIngresos();

  const totalGastos = gastos.reduce(function(suma, gasto) {
    return suma + Number(gasto.monto);
  }, 0);

  const restante = totalIngresos - totalGastos;

  let porcentaje = 0;

  if (totalIngresos > 0) {
    porcentaje = (totalGastos / totalIngresos) * 100;
  }

  const resumenIngresos = document.getElementById("resumenIngresos");
  const resumenGastos = document.getElementById("resumenGastos");
  const resumenRestante = document.getElementById("resumenRestante");
  const resumenPorcentaje = document.getElementById("resumenPorcentaje");
  const resumenPorcentajeBarra = document.getElementById("resumenPorcentajeBarra");

  if (resumenIngresos) resumenIngresos.textContent = `${totalIngresos} Bs`;
  if (resumenGastos) resumenGastos.textContent = `${totalGastos} Bs`;
  if (resumenRestante) resumenRestante.textContent = `${restante} Bs`;
  if (resumenPorcentaje) resumenPorcentaje.textContent = `${porcentaje.toFixed(1)}%`;
  if (resumenPorcentajeBarra) resumenPorcentajeBarra.textContent = `${porcentaje.toFixed(1)}%`;

  actualizarAlertaFinanciera(porcentaje, restante, totalIngresos, totalGastos);
  actualizarBarraGasto(porcentaje);
  renderizarGraficoCategorias();
  renderizarUltimosMovimientos();
}

function actualizarResumen() {
  const totalIngresos = obtenerTotalIngresos();

  const totalGastos = gastos.reduce(function(suma, gasto) {
    return suma + Number(gasto.monto);
  }, 0);

  const restante = totalIngresos - totalGastos;

  let porcentaje = 0;

  if (totalIngresos > 0) {
    porcentaje = (totalGastos / totalIngresos) * 100;
  }

  const resumenIngresos = document.getElementById("resumenIngresos");
  const resumenGastos = document.getElementById("resumenGastos");
  const resumenRestante = document.getElementById("resumenRestante");
  const resumenPorcentaje = document.getElementById("resumenPorcentaje");
  const resumenPorcentajeBarra = document.getElementById("resumenPorcentajeBarra");

  if (resumenIngresos) resumenIngresos.textContent = `${totalIngresos} Bs`;
  if (resumenGastos) resumenGastos.textContent = `${totalGastos} Bs`;
  if (resumenRestante) resumenRestante.textContent = `${restante} Bs`;
  if (resumenPorcentaje) resumenPorcentaje.textContent = `${porcentaje.toFixed(1)}%`;
  if (resumenPorcentajeBarra) resumenPorcentajeBarra.textContent = `${porcentaje.toFixed(1)}%`;

  actualizarAlertaFinanciera(porcentaje, restante, totalIngresos, totalGastos);
  actualizarBarraGasto(porcentaje);
  renderizarGraficoCategorias();
  renderizarUltimosMovimientos();
}

function actualizarBarraGasto(porcentaje) {
  const barra = document.getElementById("barraGasto");

  if (!barra) return;

  let ancho = porcentaje;

  if (ancho > 100) {
    ancho = 100;
  }

  if (ancho < 0) {
    ancho = 0;
  }

  barra.style.width = ancho + "%";

  if (porcentaje <= 70) {
    barra.style.background = "#f4afc4";
  } else if (porcentaje <= 90) {
    barra.style.background = "#f3c762";
  } else {
    barra.style.background = "#e97979";
  }
}
function obtenerGastosPorCategoria() {
  const categorias = {};

  gastos.forEach(function(gasto) {
    const categoria = gasto.categoria || "Otros";
    const monto = Number(gasto.monto) || 0;

    if (!categorias[categoria]) {
      categorias[categoria] = 0;
    }

    categorias[categoria] += monto;
  });

  return categorias;
}

function renderizarGraficoCategorias() {
  const contenedor = document.getElementById("graficoCategorias");
  const totalCategoriasResumen = document.getElementById("totalCategoriasResumen");

  if (!contenedor) return;

  contenedor.innerHTML = "";

  const categorias = obtenerGastosPorCategoria();

  const totalGastos = gastos.reduce(function(suma, gasto) {
    return suma + Number(gasto.monto);
  }, 0);

  if (totalCategoriasResumen) {
    totalCategoriasResumen.textContent = `${totalGastos} Bs`;
  }

  const nombresCategorias = Object.keys(categorias);

  if (nombresCategorias.length === 0) {
    contenedor.innerHTML = `<p class="texto-suave">Todavía no hay gastos para generar el gráfico.</p>`;
    return;
  }

  nombresCategorias.sort(function(a, b) {
    return categorias[b] - categorias[a];
  });

  nombresCategorias.forEach(function(categoria) {
    const monto = categorias[categoria];

    let porcentaje = 0;

    if (totalGastos > 0) {
      porcentaje = (monto / totalGastos) * 100;
    }

    const item = document.createElement("div");
    item.className = "categoria-resumen-item";

    item.innerHTML = `
      <div class="categoria-resumen-info">
        <strong>${categoria}</strong>
        <span>${monto} Bs - ${porcentaje.toFixed(1)}%</span>
      </div>

      <div class="categoria-barra-contenedor">
        <div 
          class="categoria-barra" 
          style="width: ${porcentaje}%; background: ${obtenerColorCategoria(categoria)};"
        ></div>
      </div>
    `;

    contenedor.appendChild(item);
  });
}

function obtenerColorCategoria(categoria) {
  const colores = {
    Comida: "#f4afc4",
    Transporte: "#9ec9ff",
    Salidas: "#d6b4ff",
    Caprichos: "#ffb3c6",
    Suscripciones: "#ffc98b",
    Salud: "#a8e6cf",
    Vivienda: "#c7b8ea",
    Compras: "#f4afc4",
    Otros: "#d7d7d7"
  };

  return colores[categoria] || "#f4afc4";
}

function renderizarUltimosMovimientos() {
  const contenedor = document.getElementById("ultimosMovimientos");

  if (!contenedor) return;

  contenedor.innerHTML = "";

  if (gastos.length === 0) {
    contenedor.innerHTML = `<p class="texto-suave">Todavía no hay movimientos registrados.</p>`;
    return;
  }

  const ultimos = gastos.slice().reverse().slice(0, 5);

  ultimos.forEach(function(gasto) {
    const item = document.createElement("div");
    item.className = `item-lista producto-item movimiento-resumen categoria-${gasto.categoria}`;

    item.innerHTML = `
      <div class="producto-detalle">
        <span class="producto-nombre">${gasto.nombre}</span>
        <span class="producto-subtexto">
          ${gasto.categoria} | ${gasto.fecha}
        </span>
      </div>

      <div class="acciones">
        <strong>${gasto.monto} Bs</strong>
      </div>
    `;

    contenedor.appendChild(item);
  });
}

/* ========================= */
/* FECHAS Y MENÚ */
/* ========================= */

function colocarFechaActual() {
  const inputFecha = document.getElementById("fechaGasto");

  if (inputFecha) {
    inputFecha.value = obtenerFechaHoy();
  }
}

function colocarFechaIngresoExtra() {
  const inputFecha = document.getElementById("fechaIngresoExtra");

  if (inputFecha) {
    inputFecha.value = obtenerFechaHoy();
  }
}

function obtenerFechaHoy() {
  const fecha = new Date();
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, "0");
  const day = String(fecha.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function actualizarMenuPrincipal() {
  const menuIngresoTotal = document.getElementById("menuIngresoTotal");

  if (!menuIngresoTotal) return;

  const totalIngresos = obtenerTotalIngresos();

  menuIngresoTotal.textContent = `${totalIngresos} Bs`;
}

/* ========================= */
/* RENDER GENERAL */
/* ========================= */

function renderizarTodo() {
  actualizarMenuPrincipal();
  renderizarCompras();
  renderizarProductosGuardados();
  renderizarHistorialCompras();
  renderizarGastos();
  actualizarResumenGastosCotidianos();
  renderizarIngresos();
  actualizarResumen();
}
let compraActual = [];
let productosGuardados = JSON.parse(localStorage.getItem("productosGuardados")) || [];
let gastos = JSON.parse(localStorage.getItem("gastos")) || [];
let historialCompras = JSON.parse(localStorage.getItem("historialCompras")) || [];

document.addEventListener("DOMContentLoaded", iniciarApp);

function iniciarApp() {
  normalizarIngresos();
  colocarFechaActual();
  colocarFechaIngresoExtra();
  cargarEstadoInicial();
  renderizarTodo();
}

/* ========================= */
/* ESTADO INICIAL Y PANTALLAS */
/* ========================= */

function cargarEstadoInicial() {
  if (ingresos && obtenerTotalIngresos() > 0) {
    mostrarPantalla("menuPrincipal");
    cargarInputsIngresos();
  } else {
    mostrarPantalla("pantallaInicio");
  }
}

function mostrarPantalla(id) {
  const pantallas = document.querySelectorAll(".pantalla");

  pantallas.forEach(function(pantalla) {
    pantalla.classList.remove("activa");
  });

  const pantallaActiva = document.getElementById(id);

  if (pantallaActiva) {
    pantallaActiva.classList.add("activa");
  }
}

function mostrarSeccion(id) {
  if (!ingresos || obtenerTotalIngresos() <= 0) {
    alert("Primero debes configurar tus ingresos.");
    mostrarPantalla("pantallaInicio");
    return;
  }

  mostrarPantalla(id);

  if (id === "resumen") {
    actualizarResumen();
  }

  if (id === "ingresos") {
    cargarInputsIngresos();
    renderizarIngresos();
  }

  if (id === "gastos") {
    renderizarGastos();
    actualizarResumenGastosCotidianos();
  }

  if (id === "compras") {
    renderizarCompras();
    renderizarProductosGuardados();
    renderizarHistorialCompras();
  }
}

function volverMenu() {
  actualizarMenuPrincipal();
  mostrarPantalla("menuPrincipal");
}

/* ========================= */
/* INGRESOS */
/* ========================= */

function normalizarIngresos() {
  if (!ingresos) {
    ingresos = null;
    return;
  }

  // Inicializa extras como array si no existe
  if (!Array.isArray(ingresos.extras)) {
    ingresos.extras = [];
  }

  // Verifica y agrega el ingreso extra inicial si existe un monto
  if (ingresos.extra && Number(ingresos.extra) > 0) {
    ingresos.extras.push({ 
        id: Date.now(), 
        nombre: "Ingreso extra inicial",
        monto: Number(ingresos.extra)
    });
    
    // Opcional: Limpiar el campo original para no duplicar datos después
    ingresos.extra = null; 
  }
}



