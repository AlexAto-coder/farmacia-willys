
const categories = [
  {
    id: 1,
    name: 'Medicamentos',
    description: 'Productos para el cuidado de tu salud',
    icon: '💊',
  },
  {
    id: 2,
    name: 'Vitaminas y suplementos',
    description: 'Complementa tu bienestar',
    icon: '💚',
  },
  {
    id: 3,
    name: 'Cuidado personal',
    description: 'Higiene y cuidado diario',
    icon: '🧴',
  },
  {
    id: 4,
    name: 'Bebés y maternidad',
    description: 'Cuidado para los más pequeños',
    icon: '🍼',
  },
];

export const Categories = () => {
  return (
    <section className="categories">
      <div className="section-heading">
        <span>Explora nuestra tienda</span>
        <h2>Compra por categorías</h2>
        <p>Encuentra los productos que necesitas.</p>
      </div>

      <div className="categories-grid">
        {categories.map((category) => (
          <div className="category-card" key={category.id}>
            <div className="category-icon">{category.icon}</div>
            <h3>{category.name}</h3>
            <p>{category.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
