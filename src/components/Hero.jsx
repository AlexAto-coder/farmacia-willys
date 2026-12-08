
export const Hero = () => {
  return (
    <section className="hero">
      <div className="hero-content">
        <span className="hero-tag">Cuidamos de ti y tu familia</span>

        <h2>
          Tu salud es nuestra
          <span> prioridad</span>
        </h2>

        <p>
          Encuentra productos de salud, medicamentos y cuidado personal
          en un solo lugar. Estamos aquí para cuidar de ti.
        </p>

        <button className="hero-button">
          Explorar productos
        </button>
      </div>

      <div className="hero-image">
        <img
          src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800"
          alt="Profesional de la salud"
        />
      </div>
    </section>
  );
};
