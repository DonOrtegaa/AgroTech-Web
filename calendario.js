alert("Calendario cargado correctamente");
(() => {
    const contenedor = document.getElementById("calendario-riego");
    if (!contenedor) return;

    const clave = "agrotech_riegos_v1";
    let riegos = [];

    try {
        riegos = JSON.parse(localStorage.getItem(clave) || "[]");
        if (!Array.isArray(riegos)) riegos = [];
    } catch {
        riegos = [];
    }

    let mes = new Date();
    let editando = null;

    const fechaISO = d =>
        `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;

    contenedor.innerHTML = `
        <div class="riego-layout">
            <div>
                <div class="riego-cabecera">
                    <button id="anterior">❮</button>
                    <h3 id="mes-riego"></h3>
                    <button id="siguiente">❯</button>
                </div>
                <div class="riego-semana">
                    <span>Lun</span><span>Mar</span><span>Mié</span>
                    <span>Jue</span><span>Vie</span><span>Sáb</span>
                    <span>Dom</span>
                </div>
                <div id="dias-riego" class="riego-dias"></div>
            </div>

            <form id="form-riego" class="riego-formulario">
                <h3>Programar riego</h3>
                <label for="fecha-riego">Fecha</label>
                <input type="date" id="fecha-riego" required>
                <label for="hora-riego">Hora</label>
                <input type="time" id="hora-riego" required value="08:00">
                <button class="riego-guardar" type="submit">
                    Guardar programación
                </button>
                <div id="riego-mensaje" role="status"></div>
            </form>
        </div>
        <div id="riego-lista"></div>
    `;

    const $ = id => document.getElementById(id);
    const fecha = $("fecha-riego");
    const hora = $("hora-riego");
    fecha.value = fechaISO(new Date());

    function guardar(datos) {
        try {
            localStorage.setItem(clave, JSON.stringify(datos));
            riegos = datos;
            window.dispatchEvent(new CustomEvent(
                "agrotech:riegos-actualizados",
                { detail: riegos.map(r => ({...r})) }
            ));
            return true;
        } catch {
            $("riego-mensaje").textContent = "Error al guardar.";
            return false;
        }
    }

    function renderizar() {
        const y = mes.getFullYear(), m = mes.getMonth();
        $("mes-riego").textContent = mes.toLocaleDateString(
            "es-CL", { month: "long", year: "numeric" }
        );

        const dias = $("dias-riego");
        dias.replaceChildren();

        const inicio = (new Date(y,m,1).getDay()+6)%7;
        const total = new Date(y,m+1,0).getDate();

        for (let i=0; i<inicio; i++)
            dias.appendChild(document.createElement("span"));

        for (let d=1; d<=total; d++) {
            const f = fechaISO(new Date(y,m,d));
            const b = document.createElement("button");
            b.className = "riego-dia";
            b.textContent = d;

            if (riegos.some(r => r.fecha === f)) {
                b.classList.add("riego-programado");
                b.textContent += " 💧";
            }

            if (fecha.value === f)
                b.classList.add("riego-seleccionado");

            b.onclick = () => {
                fecha.value = f;
                renderizar();
            };

            dias.appendChild(b);
        }

        const lista = $("riego-lista");
        lista.innerHTML = "<h3>Riegos programados</h3>";

        if (!riegos.length)
            lista.innerHTML += "<p>No hay riegos programados.</p>";

        [...riegos].sort((a,b) =>
            (a.fecha+a.hora).localeCompare(b.fecha+b.hora)
        ).forEach(r => {
            const item = document.createElement("div");
            item.className = "riego-item";
            item.innerHTML = `
                <span></span>
                <button class="riego-editar">Editar</button>
                <button class="riego-eliminar">Eliminar</button>
            `;

            item.querySelector("span").textContent =
                `💧 ${r.fecha} — ${r.hora}`;

            item.querySelector(".riego-editar").onclick = () => {
                editando = r.id;
                fecha.value = r.fecha;
                hora.value = r.hora;
                mes = new Date(r.fecha+"T12:00:00");
                $("riego-mensaje").textContent = "Editando riego.";
                renderizar();
            };

            item.querySelector(".riego-eliminar").onclick = () => {
                if (!confirm("¿Eliminar este riego?")) return;
                if (guardar(riegos.filter(x => x.id !== r.id))) {
                    if (editando === r.id) editando = null;
                    renderizar();
                }
            };

            lista.appendChild(item);
        });
    }

    $("anterior").onclick = () => {
        mes = new Date(mes.getFullYear(),mes.getMonth()-1,1);
        renderizar();
    };

    $("siguiente").onclick = () => {
        mes = new Date(mes.getFullYear(),mes.getMonth()+1,1);
        renderizar();
    };

    fecha.onchange = () => {
        if (!fecha.value) return;
        mes = new Date(fecha.value+"T12:00:00");
        renderizar();
    };

    $("form-riego").onsubmit = e => {
        e.preventDefault();
        const f = fecha.value, h = hora.value;
        const mensaje = $("riego-mensaje");

        if (new Date(f+"T"+h) <= new Date()) {
            mensaje.textContent = "Selecciona un horario futuro.";
            return;
        }

        if (riegos.some(r =>
            r.fecha===f && r.hora===h && r.id!==editando
        )) {
            mensaje.textContent = "Este horario ya existe.";
            return;
        }

        const nuevo = {
            id: editando || Date.now().toString(),
            fecha: f, hora: h, estado: "programado"
        };

        if (guardar([...riegos.filter(r => r.id!==editando), nuevo])) {
            editando = null;
            mensaje.textContent = "Riego guardado correctamente.";
            renderizar();
        }
    };

    window.AgroTechRiego = {
        obtenerProgramaciones: () => riegos.map(r => ({...r}))
    };

    renderizar();
})();