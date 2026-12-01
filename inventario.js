
let productos = JSON.parse(localStorage.getItem("inventario")) || [];

const formulario = document.getElementById("formularioProducto");
const tabla = document.getElementById("tablaProductos");
const estadoVacio = document.getElementById("estadoVacio");
const buscador = document.getElementById("buscador");
const filtroCategoria = document.getElementById("filtroCategoria");
const btnCancelar = document.getElementById("btnCancelar");

const campos = {
    codigo: document.getElementById("codigo"),
    nombre: document.getElementById("nombre"),
    categoria: document.getElementById("categoria"),
    cantidad: document.getElementById("cantidad"),
    precio: document.getElementById("precio")
};

function guardarEnAlmacenamiento() {
    localStorage.setItem("inventario", JSON.stringify(productos));
}

function formatoDinero(valor) {
    return new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency: "MXN"
    }).format(Number(valor) || 0);
}

function escaparHTML(valor) {
    return String(valor).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caracter]);
}

function actualizarEstadisticas() {
    const unidades = productos.reduce(
        (suma, producto) => suma + Number(producto.cantidad), 0
    );

    const valor = productos.reduce(
        (suma, producto) =>
            suma + Number(producto.cantidad) * Number(producto.precio), 0
    );

    const bajos = productos.filter(
        producto => Number(producto.cantidad) <= 5
    ).length;

    document.getElementById("totalProductos").textContent = productos.length;
    document.getElementById("totalUnidades").textContent = unidades.toLocaleString("es-MX");
    document.getElementById("valorInventario").textContent = formatoDinero(valor);
    document.getElementById("stockBajo").textContent = bajos;

    document.getElementById("contadorTabla").textContent =
        `${productos.length} ${productos.length === 1 ? "producto" : "productos"}`;
}

function mostrarProductos() {
    const texto = buscador.value.trim().toLowerCase();
    const categoria = filtroCategoria.value;

    const filtrados = productos
        .map((producto, indice) => ({
            ...producto,
            indice
        }))
        .filter(producto => {
            const coincideTexto = [
                producto.codigo,
                producto.nombre,
                producto.categoria
            ].some(dato =>
                String(dato).toLowerCase().includes(texto)
            );

            return coincideTexto &&
                (!categoria || producto.categoria === categoria);
        });

    tabla.innerHTML = filtrados.map(producto => {
        const total =
            Number(producto.cantidad) * Number(producto.precio);

        const stockBajo = Number(producto.cantidad) <= 5;

        return `
            <tr>
                <td>
                    <span class="product-name">
                        ${escaparHTML(producto.nombre)}
                    </span>

                    <span class="product-code">
                        ${escaparHTML(producto.codigo)}
                    </span>
                </td>

                <td>
                    <span class="category-tag">
                        ${escaparHTML(producto.categoria)}
                    </span>
                </td>

                <td>
                    <span class="stock ${stockBajo ? "low" : ""}">
                        ${producto.cantidad}
                        ${stockBajo ? "!" : ""}
                    </span>
                </td>

                <td class="money">
                    ${formatoDinero(producto.precio)}
                </td>

                <td class="money">
                    ${formatoDinero(total)}
                </td>

                <td>
                    <div class="action-group">

                        <button
                            class="action-btn btn-editar"
                            type="button"
                            onclick="editarProducto(${producto.indice})"
                        >
                            Editar
                        </button>

                        <button
                            class="action-btn btn-eliminar"
                            type="button"
                            onclick="eliminarProducto(${producto.indice})"
                        >
                            Eliminar
                        </button>

                    </div>
                </td>
            </tr>
        `;
    }).join("");

    estadoVacio.classList.toggle("show", filtrados.length === 0);

    if (filtrados.length === 0 && productos.length > 0) {
        estadoVacio.querySelector("strong").textContent =
            "No se encontraron productos";

        estadoVacio.querySelector("p").textContent =
            "Prueba con otro nombre, código o categoría.";
    } else {
        estadoVacio.querySelector("strong").textContent =
            "Aún no hay productos";

        estadoVacio.querySelector("p").textContent =
            "Registra tu primer producto usando el formulario.";
    }

    document.getElementById("textoResultados").textContent =
        `Mostrando ${filtrados.length} de ${productos.length} productos`;

    actualizarEstadisticas();
}

function notificar(mensaje) {
    const elemento = document.getElementById("notificacion");

    elemento.textContent = mensaje;
    elemento.classList.add("show");

    clearTimeout(notificar.temporizador);

    notificar.temporizador = setTimeout(() => {
        elemento.classList.remove("show");
    }, 2600);
}

function limpiarFormulario() {
    formulario.reset();

    document.getElementById("indiceEdicion").value = "-1";

    document.getElementById("tituloFormulario").textContent =
        "Agregar producto";

    document.getElementById("btnGuardar").textContent =
        "＋ Registrar producto";

    btnCancelar.hidden = true;
}

formulario.addEventListener("submit", evento => {
    evento.preventDefault();

    const indice = Number(
        document.getElementById("indiceEdicion").value
    );

    const producto = {
        codigo: campos.codigo.value.trim(),
        nombre: campos.nombre.value.trim(),
        categoria: campos.categoria.value,
        cantidad: Number(campos.cantidad.value),
        precio: Number(campos.precio.value)
    };

    if (
        !producto.codigo ||
        !producto.nombre ||
        !producto.categoria ||
        !Number.isInteger(producto.cantidad) ||
        producto.cantidad < 0 ||
        !Number.isFinite(producto.precio) ||
        producto.precio < 0
    ) {
        notificar("Revisa los datos del producto.");
        return;
    }

    const codigoDuplicado = productos.some((p, i) =>
        p.codigo.toLowerCase() === producto.codigo.toLowerCase() &&
        i !== indice
    );

    if (codigoDuplicado) {
        notificar("Ya existe un producto con ese código.");
        campos.codigo.focus();
        return;
    }

    if (indice >= 0 && indice < productos.length) {
        productos[indice] = producto;
        notificar("Producto actualizado correctamente.");
    } else {
        productos.push(producto);
        notificar("Producto registrado correctamente.");
    }

    guardarEnAlmacenamiento();
    limpiarFormulario();
    mostrarProductos();
});

function editarProducto(indice) {
    const producto = productos[indice];

    if (!producto) return;

    campos.codigo.value = producto.codigo;
    campos.nombre.value = producto.nombre;
    campos.categoria.value = producto.categoria;
    campos.cantidad.value = producto.cantidad;
    campos.precio.value = producto.precio;

    document.getElementById("indiceEdicion").value = indice;

    document.getElementById("tituloFormulario").textContent =
        "Editar producto";

    document.getElementById("btnGuardar").textContent =
        "Guardar cambios";

    btnCancelar.hidden = false;

    document.getElementById("registro").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    campos.nombre.focus();
}

function eliminarProducto(indice) {
    const producto = productos[indice];

    if (!producto) return;

    const confirmar = confirm(
        `¿Seguro que deseas eliminar "${producto.nombre}" del inventario?`
    );

    if (!confirmar) return;

    const indiceEdicion = Number(
        document.getElementById("indiceEdicion").value
    );

    productos.splice(indice, 1);

    if (indiceEdicion === indice) {
        limpiarFormulario();
    } else if (indiceEdicion > indice) {
        document.getElementById("indiceEdicion").value =
            indiceEdicion - 1;
    }

    guardarEnAlmacenamiento();
    mostrarProductos();
    notificar("Producto eliminado.");
}

btnCancelar.addEventListener("click", limpiarFormulario);

buscador.addEventListener("input", mostrarProductos);

filtroCategoria.addEventListener("change", mostrarProductos);

document.getElementById("fechaActual").textContent =
    new Intl.DateTimeFormat("es-MX", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date());

document.getElementById("anio").textContent =
    new Date().getFullYear();

mostrarProductos();
