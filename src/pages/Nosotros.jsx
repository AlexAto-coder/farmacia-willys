
export const Nosotros = () => {
  return (
    <main className="about-page">
      <section className="about-hero">
        <span>Conoce nuestra farmacia</span>
        <h1>Farmacia Willys</h1>
        <p>
          Cuidamos de ti y de tu familia, ofreciendo productos
          de salud, medicamentos y cuidado personal.
        </p>
      </section>

      <section className="about-content">
        <div className="about-block">
          <h2>¿Quiénes somos?</h2>
          <p>
            Somos Farmacia Willys, un establecimiento dedicado
            al cuidado de la salud y bienestar de las familias.
            Trabajamos para ofrecer una atención cercana,
            responsable y productos de calidad.
          </p>
        </div>

        <div className="about-block">
          <h2>Nuestra misión</h2>
          <p>
            Contribuir al bienestar de nuestros clientes mediante
            una atención amable, responsable y comprometida con
            sus necesidades de salud.
          </p>
        </div>

        <div className="about-block">
          <h2>Nuestra visión</h2>
          <p>
            Ser una farmacia reconocida por la confianza,
            calidad de atención y compromiso con nuestra comunidad.
          </p>
        </div>
      </section>

      <section className="about-values">
        <h2>Nuestros valores</h2>
        <div>
          <span>Responsabilidad</span>
          <span>Confianza</span>
          <span>Compromiso</span>
          <span>Respeto</span>
        </div>
      </section>
    </main>
  );
};
