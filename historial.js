// historial.js
const STORAGE_HISTORIAL_KEY = "agrotech_registro_historico";

const historialInicial = [
    {
        id: 1,
        fechaEvento: "2026-11-28 22:33",
        cultivo: "Orquídeas",
        tipoEvento: "Riego programado",
        humedad: "74%",
        temperatura: "21.5°C",
        estado: "Completado",
        observacion: "Riego ejecutado según calendario"
    },
    {
        id: 2,
        fechaEvento: "2026-11-28 22:29",
        cultivo: "Orquídeas",
        tipoEvento: "Recordatorio de riego",
        humedad: "71.2%",
        temperatura: "21.6°C",
        estado: "Completado",
        observacion: "Notificación mostrada al usuario"
    },
    {
        id: 3,
        fechaEvento: "2026-11-28 22:22",
        cultivo: "Orquídeas",
        tipoEvento: "Recordatorio de riego",
        humedad: "65%",
        temperatura: "22.0°C",
        estado: "Completado",
        observacion: "Notificación mostrada al usuario"
    },
    {
        id: 4,
        fechaEvento: "2026-11-28 22:19",
        cultivo: "Orquídeas",
        tipoEvento: "Recordatorio de riego",
        humedad: "58.4%",
        temperatura: "23.1°C",
        estado: "Completado",
        observacion: "Notificación mostrada al usuario"
    }
];

function obtenerHistorialLocal() {
    const guardado = localStorage.getItem(STORAGE_HISTORIAL_KEY);
    if (!guardado) {
        localStorage.setItem(STORAGE_HISTORIAL_KEY, JSON.stringify(historialInicial));
        return historialInicial;
    }
    return JSON.parse(guardado);
}

function agregarRegistroHistorico({ cultivo = "Orquídeas", tipoEvento, humedad = "-", temperatura = "-", estado = "Completado", observacion = "" }) {
    const lista = obtenerHistorialLocal();
    const ahora = new Date();
    const fechaFormateada = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")} ${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`;

    const nuevoRegistro = {
        id: Date.now(),
        fechaEvento: fechaFormateada,
        cultivo,
        tipoEvento,
        humedad,
        temperatura,
        estado,
        observacion
    };

    lista.unshift(nuevoRegistro);
    localStorage.setItem(STORAGE_HISTORIAL_KEY, JSON.stringify(lista));
    renderizarHistorial();
}

function renderizarHistorial() {
    const tbody = document.getElementById("tabla-historial-body");
    const filtroFecha = document.getElementById("filtro-fecha-historial")?.value || "";
    const filtroTipo = document.getElementById("filtro-tipo-historial")?.value || "Todos";

    if (!tbody) return;

    const registros = obtenerHistorialLocal().filter((item) => {
        const coincideFecha = !filtroFecha || item.fechaEvento.startsWith(filtroFecha);
        const coincideTipo = filtroTipo === "Todos" || item.tipoEvento === filtroTipo;
        return coincideFecha && coincideTipo;
    });

    tbody.innerHTML = "";

    if (registros.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="historial-vacio">No hay registros históricos para el filtro seleccionado.</td>
            </tr>
        `;
        return;
    }

    registros.forEach((reg) => {
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td><strong>${reg.fechaEvento}</strong></td>
            <td>${reg.cultivo}</td>
            <td>${reg.tipoEvento}</td>
            <td>💧 ${reg.humedad} · 🌡️ ${reg.temperatura}</td>
            <td><span class="badge-historial">${reg.estado}</span></td>
            <td>${reg.observacion || "-"}</td>
        `;
        tbody.appendChild(fila);
    });
}

document.addEventListener("DOMContentLoaded", () => {
    renderizarHistorial();

    document.getElementById("btn-filtrar-historial")?.addEventListener("click", renderizarHistorial);
    document.getElementById("btn-limpiar-historial")?.addEventListener("click", () => {
        document.getElementById("filtro-fecha-historial").value = "";
        document.getElementById("filtro-tipo-historial").value = "Todos";
        renderizarHistorial();
    });
});