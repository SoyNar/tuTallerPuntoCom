import { guardarCita } from "../../services/citas-service.js";
import {obtenerMisVehiculos} from "../../services/profile-user-service.js";
import { estaAutenticado } from "../../services/auth-service.js";
import { confirmar as pedirConfirmacion } from "./confirm-modal.js";
import {
  fechaLocal,
  fechaManana,
  fechaLegible,
  bloquearHorasPasadas,
} from "../../js/utils/horarios-cita.js";
import {
  avisarCitaAgendada,
  avisarErrorCita,
} from "../../js/utils/avisos-cita.js";
import { plantillaAgendarCita } from "./agendarCitaTemplate.js";
import { showToast } from "../../js/utils/toast-modal.js";
    const LOGIN_URL = new URL("../../pages/login.html", import.meta.url).href;


class AgendarCitaModal extends HTMLElement {
  connectedCallback() {
   
    this.innerHTML = plantillaAgendarCita;
    this.modalEl = this.querySelector("#modalCita");
    this.fecha = this.querySelector("#fecha");
    this.hora = this.querySelector("#hora");
    this.btnConfirmar = this.querySelector("#btnConfirmar");
    this.guardando = false; // evita registrar la cita dos veces
     this.servicios = [];
    this.cortos = 0;
    this.querySelector("#servicio").addEventListener("change", () => this.actualizarPrecio());
    this.fecha.addEventListener("change", () => this.refrescar());
    this.hora.addEventListener("change", () => this.actualizarResumen());
    this.querySelector("#formCita").addEventListener("submit", (e) =>
      this.confirmar(e),
    );
    this.modalEl.addEventListener("hidden.bs.modal", () => this.alCerrar());

    this.reiniciar();
  }

  async abrir(taller) {


      if (!estaAutenticado()) {
    window.location.href = LOGIN_URL;
    return;
  }
   if(!taller.openNow){
    showToast("taller Cerrado","warning");
    return;
   }

  this.taller = taller;
  this.modalEl.dataset.tallerId = taller.id;
  this.querySelector("#citaTallerNombre").textContent = taller.name;

  // Solo servicios activos, con el formato que usa el select
  this.servicios = taller.services ?? [];

  this.llenarSelect(
    this.querySelector("#servicio"),
    this.servicios,
    (s) => s.name,
  );
  this.actualizarPrecio();

  // Los vehículos sí siguen siendo del usuario, no del taller
  const vehiculos = await obtenerMisVehiculos();
  const compatibles  = vehiculos.filter((v) => taller.typeVehicle === "AMBOS" || v.typeVehicle === taller.typeVehicle)
  this.llenarSelect(
    this.querySelector("#vehiculo"),
    compatibles,
    (v) => v.nombre,
  );

  this.reiniciar();
  window.bootstrap.Modal.getOrCreateInstance(this.modalEl).show();
}
  llenarSelect(select, items, texto = (i) => i.name) {
  select.replaceChildren(...items.map((i) => new Option(texto(i), i.id)));
}
 actualizarPrecio() {
  const serv = this.servicios.find(
    (s) => String(s.id) === this.querySelector("#servicio").value,
  );
  this.costo = Number(serv?.price ?? 0);
  this.querySelector("#resPrecio").textContent = `$ ${this.costo.toLocaleString("es-CO")}`;
}
  reiniciar() {
    this.fecha.min = fechaLocal();
    this.fecha.value = fechaLocal();
    this.refrescar();
    if (!this.hayHoras) {
      this.fecha.value = fechaManana();
      this.refrescar();
    }
  }

  refrescar() {
    if (this.fecha.value && this.fecha.value < fechaLocal())
      this.fecha.value = fechaLocal();
    this.hayHoras = bloquearHorasPasadas(this.hora, this.fecha.value);
    this.querySelector("#avisoHoras").classList.toggle("d-none", this.hayHoras);
    this.btnConfirmar.disabled = !this.hayHoras || this.guardando;
    this.actualizarResumen();
  }

  actualizarResumen() {
    if (this.fecha.value)
      this.querySelector("#resFecha").textContent = fechaLegible(
        this.fecha.value,
      );
    const op = this.hora.selectedOptions[0];
    this.querySelector("#resHora").textContent = op.disabled ? "—" : op.text;
  }

  async confirmar(e) {
    e.preventDefault();
    if(!estaAutenticado()){
      window.location.href = LOGIN_URL
      return;
    }
    if (this.guardando) return;

    const horaElegida = this.hora.value;
    this.refrescar();
    if (!this.hayHoras || this.hora.value !== horaElegida) return;

    this.guardando = true;
    this.btnConfirmar.disabled = true;
    const op = this.hora.selectedOptions[0];
  const servicioTexto = this.querySelector("#servicio").selectedOptions[0]?.text ?? "";
  const vehiculoTexto = this.querySelector("#vehiculo").selectedOptions[0]?.text ?? "";
  this.ocultarModal();


  const aceptado = await pedirConfirmacion({
  titulo: "Confirmar cita",
  mensaje: "Revisa los datos antes de agendar.",
  detalles: [
    { etiqueta: "Taller", valor: this.taller.name },
    { etiqueta: "Servicio", valor: servicioTexto },
    { etiqueta: "Vehículo", valor: vehiculoTexto },
    { etiqueta: "Fecha", valor: fechaLegible(this.fecha.value) },
    { etiqueta: "Hora", valor: op.text },
  ],
  total: {
    etiqueta: "Costo aproximado",
    valor: `$ ${this.costo.toLocaleString("es-CO")}`,
  },
  textoAceptar: "Sí, agendar",
  textoCancelar: "Revisar",
  variante: "success",
});

  if (!aceptado){
    this.mostrarModal();
    return;
  };

  this.guardando = true;
  this.btnConfirmar.disabled = true;

    
     const resp = await guardarCita({
        garageId: Number(this.modalEl.dataset.tallerId),
        // tallerNombre: this.querySelector("#citaTallerNombre").textContent,
        serviceId:  Number(this.querySelector("#servicio").value),
        vehicleId :this.querySelector("#vehiculo").value,
        date: this.fecha.value,
        hour: op.value,
        costo_aproximado: this.costo,
        // horaTexto: op.text,
     });
      
        if(!resp){
      this.guardando = false;
      this.refrescar();
      avisarErrorCita();
      this.mostrarModal();
      return;
    }

    avisarCitaAgendada();
    window.bootstrap.Modal.getInstance(this.modalEl)?.hide();
  }

  ocultarModal() {
  return new Promise((resolve) => {
    this.modalEl.addEventListener("hidden.bs.modal", resolve, { once: true });
    window.bootstrap.Modal.getInstance(this.modalEl)?.hide();
  });
}


mostrarModal() {
  window.bootstrap.Modal.getOrCreateInstance(this.modalEl).show();
}

  alCerrar() {
    this.guardando = false;
    this.refrescar();
  }
}

customElements.define("agendar-cita-modal", AgendarCitaModal);
