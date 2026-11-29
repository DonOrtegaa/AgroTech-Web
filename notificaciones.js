(() => {
    const panel = document.getElementById("lista-notificaciones");
    if (!panel) return;

    const clave = "agrotech_notificaciones";
    let avisos = JSON.parse(localStorage.getItem(clave) || "[]");

    function mostrarHistorial() {
        panel.replaceChildren();

        if (!avisos.length) {
            panel.textContent = "No hay notificaciones.";
        }

        [...avisos].reverse().forEach(a => {
            const item = document.createElement("div");
            item.className = "notificacion-item";
            item.textContent = a.mensaje;
            panel.appendChild(item);
        });
    }

    function verificarRiegos() {
        const riegos = window.AgroTechRiego
            ?.obtenerProgramaciones() || [];

        riegos.forEach(riego => {
            const fecha = new Date(riego.fecha + "T" + riego.hora);
            const id = `${riego.id}-${riego.fecha}-${riego.hora}`;

            if (riego.estado === "programado" &&
                fecha <= new Date() &&
                !avisos.some(a => a.id === id)) {

                const mensaje = `💧 ¡Es hora de regar tus orquídeas! ${riego.fecha} - ${riego.hora}`;

                avisos.push({ id, mensaje });
                localStorage.setItem(clave, JSON.stringify(avisos));

                const aviso = document.createElement("div");
                aviso.className = "aviso-flotante";
                aviso.textContent = mensaje;
                document.body.appendChild(aviso);

                setTimeout(() => aviso.remove(), 8000);
                mostrarHistorial();
            }
        });
    }

    mostrarHistorial();
    verificarRiegos();
    setInterval(verificarRiegos, 1000);

    console.log("Notificaciones funcionando");
})();
