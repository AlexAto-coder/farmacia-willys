
import { useState } from 'react';

export const Contacto = () => {
  const [formulario, setFormulario] = useState({
    nombre: '',
    email: '',
    mensaje: ''
  });

  const whatsapp = '51949588172';

  const handleChange = (e) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  const enviarWhatsApp = (e) => {
    e.preventDefault();

    const texto = `Hola, soy ${formulario.nombre}.
Correo: ${formulario.email}
Consulta: ${formulario.mensaje}`;

    window.open(
      `https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`,
      '_blank'
    );
  };

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <span>Estamos para ayudarte</span>
        <h1>Contáctanos</h1>
        <p>En Farmacia Willys queremos atenderte y resolver tus consultas.</p>
      </section>

      <section className="contact-container">
        <div className="contact-info">
          <h2>Información de contacto</h2>

          <div className="contact-item">
            <h3>WhatsApp</h3>
            <p>+51 949 588 172</p>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noreferrer"
            >
              Escribir por WhatsApp
            </a>
          </div>

          <div className="contact-item">
            <h3>Atención</h3>
            <p>Estamos disponibles para atender tus consultas.</p>
          </div>

          <div className="contact-item">
            <h3>Farmacia Willys</h3>
            <p>Tu salud y bienestar son nuestra prioridad.</p>
          </div>
        </div>

        <div className="contact-form-container">
          <h2>Envíanos un mensaje</h2>

          <form onSubmit={enviarWhatsApp}>
            <label>Nombre</label>
            <input
              type="text"
              name="nombre"
              value={formulario.nombre}
              onChange={handleChange}
              required
            />

            <label>Correo electrónico</label>
            <input
              type="email"
              name="email"
              value={formulario.email}
              onChange={handleChange}
              required
            />

            <label>Mensaje</label>
            <textarea
              name="mensaje"
              value={formulario.mensaje}
              onChange={handleChange}
              rows="5"
              required
            />

            <button type="submit">
              Enviar por WhatsApp
            </button>
          </form>
        </div>
      </section>
    </main>
  );
};
