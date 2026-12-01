/**
 * Modelo de la solicitud de contacto.
 * Las claves deben coincidir exactamente con ContactRequestDTO del backend.
 */
export class ContactRequest {
  constructor({ name, email, subject, phone = "", message }) {
    this.name = name.trim();
    this.email = email.trim();
    this.subject = subject.trim();
    this.phone = phone.trim();
    this.message = message.trim();
  }

  /** Lee los campos del formulario y devuelve una instancia del modelo. */
  static fromForm(form) {
    const fd = new FormData(form);
    return new ContactRequest({
      name: fd.get("name") ?? "",
      email: fd.get("email") ?? "",
      subject: fd.get("subject") ?? "",
      phone: fd.get("phone") ?? "",
      message: fd.get("message") ?? "",
    });
  }

  /** Lo que se envía al backend en el body. */
  toJSON() {
    return {
      name: this.name,
      email: this.email,
      subject: this.subject,
      phone: this.phone,
      message: this.message,
    };
  }
}