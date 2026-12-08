
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export const Admin = () => {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');
  const [pedidoSeleccionado, setPedidoSeleccionado] = useState(null);
  const [estadosEditados, setEstadosEditados] = useState({});
  const [actualizando, setActualizando] = useState(null);
  const [filtroEstado, setFiltroEstado] = useState('todos');

  // Obtener pedidos desde Supabase
  const obtenerPedidos = async () => {
    setCargando(true);
    setErrorCarga('');

    const { data, error } = await supabase
      .from('pedidos')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al obtener pedidos:', error);
      setErrorCarga('No se pudieron cargar los pedidos.');
      setCargando(false);
      return;
    }

    setPedidos(data || []);
    setCargando(false);
  };

  // Cambiar estado de un pedido
  const cambiarEstado = async (pedido) => {
    const nuevoEstado = estadosEditados[pedido.id];
    const estadoActual = pedido.status || 'pendiente';

    if (!nuevoEstado || nuevoEstado === estadoActual) {
      alert('Selecciona un estado diferente.');
      return;
    }

    setActualizando(pedido.id);

    const fechaActual = new Date().toISOString();

    const { error } = await supabase
      .from('pedidos')
      .update({
        status: nuevoEstado,
        updated_at: fechaActual
      })
      .eq('id', pedido.id);

    if (error) {
      console.error('Error al actualizar pedido:', error);

      alert(
        'Error de Supabase:\n' +
        error.message +
        '\nCódigo: ' + error.code +
        '\nDetalle: ' + (error.details || 'Sin detalles')
      );

      setActualizando(null);
      return;
    }

    setPedidos((anteriores) =>
      anteriores.map((item) =>
        item.id === pedido.id
          ? {
              ...item,
              status: nuevoEstado,
              updated_at: fechaActual
            }
          : item
      )
    );

    setEstadosEditados((anteriores) => {
      const nuevos = { ...anteriores };
      delete nuevos[pedido.id];
      return nuevos;
    });

    setActualizando(null);

    // Actualizar también el pedido abierto en el modal
    setPedidoSeleccionado((anterior) =>
      anterior?.id === pedido.id
        ? { ...anterior, status: nuevoEstado, updated_at: fechaActual }
        : anterior
    );

    alert('¡Pedido actualizado correctamente!');
  };

  // Cerrar sesión
  const cerrarSesion = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert('Error al cerrar sesión: ' + error.message);
      return;
    }

    window.location.href = '/login';
  };

  // Verificar sesión y autorización
  useEffect(() => {
    const verificarSesion = async () => {
      const {
        data: { session },
        error: errorSesion
      } = await supabase.auth.getSession();

      if (errorSesion || !session) {
        window.location.href = '/login';
        return;
      }

      const { data: autorizacion, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (error || !autorizacion) {
        await supabase.auth.signOut();
        window.location.href = '/login';
        return;
      }

      await obtenerPedidos();
    };

    verificarSesion();
  }, []);

  // Contar pedidos pendientes
  const pedidosPendientes = pedidos.filter(
    (pedido) => (pedido.status || 'pendiente') === 'pendiente'
  ).length;

  // Formato de moneda
  const formatoMoneda = (importe) =>
    new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(Number(importe) || 0);

  // Formato de fecha
  const formatoFecha = (fecha) =>
    fecha ? new Date(fecha).toLocaleString('es-PE') : 'Sin fecha';

  // Obtener productos del pedido
  const obtenerProductos = (pedido) => {
    try {
      const productos = pedido.products;

      if (Array.isArray(productos)) return productos;

      if (typeof productos === 'string') {
        return JSON.parse(productos);
      }

      return [];
    } catch (error) {
      console.error('Error al leer productos:', error);
      return [];
    }
  };

  // Filtrar pedidos por estado
  const pedidosFiltrados = pedidos.filter((pedido) => {
    const estado = pedido.status || 'pendiente';

    if (filtroEstado === 'todos') return true;

    return estado === filtroEstado;
  });

  return (
    <main className="admin-page">

      {/* ENCABEZADO */}
      <header className="admin-header">

        <div>
          <h1>Panel administrativo</h1>
          <p>
            Bienvenido al sistema de administración de Farmacia Willys.
          </p>
        </div>

        <div className="admin-actions">

          <button
            className="btn-refresh"
            onClick={obtenerPedidos}
            disabled={cargando}
          >
            {cargando ? 'Actualizando...' : 'Actualizar pedidos'}
          </button>

          <button
            className="btn-logout"
            onClick={cerrarSesion}
          >
            Cerrar sesión
          </button>

        </div>

      </header>

      {/* RESUMEN */}
      <section className="admin-dashboard">

        <div className="admin-card">
          <h3>Pedidos recibidos</h3>
          <p>{pedidos.length}</p>
        </div>

        <div className="admin-card">
          <h3>Pedidos pendientes</h3>
          <p>{pedidosPendientes}</p>
        </div>

      </section>

      {/* LISTADO DE PEDIDOS */}
      <section className="admin-orders">

        <h2>Últimos pedidos</h2>

        {/* FILTROS */}
        <div className="orders-filters">

          <label htmlFor="filtroEstado">
            Filtrar por estado:
          </label>

          <select
            id="filtroEstado"
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
          >
            <option value="todos">Todos los pedidos</option>
            <option value="pendiente">Pendientes</option>
            <option value="confirmado">Confirmados</option>
            <option value="preparando">Preparando</option>
            <option value="en_camino">En camino</option>
            <option value="entregado">Entregados</option>
            <option value="cancelado">Cancelados</option>
          </select>

          <span>
            Mostrando {pedidosFiltrados.length} de {pedidos.length} pedidos
          </span>

        </div>

        {/* TABLA */}
        {cargando ? (
          <p>Cargando pedidos...</p>

        ) : errorCarga ? (
          <p className="admin-error">{errorCarga}</p>

        ) : pedidosFiltrados.length === 0 ? (
          <p>
            {pedidos.length === 0
              ? 'No hay pedidos registrados.'
              : 'No hay pedidos con este estado.'}
          </p>

        ) : (

          <div className="table-container">

            <table className="orders-table">

              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Teléfono</th>
                  <th>Fecha</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Última actualización</th>
                  <th>Gestionar</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>

                {pedidosFiltrados.map((pedido) => {

                  const estado = pedido.status || 'pendiente';

                  return (
                    <tr key={pedido.id}>

                      <td>{pedido.customer_name}</td>

                      <td>{pedido.customer_phone}</td>

                      <td>{formatoFecha(pedido.created_at)}</td>

                      <td className="order-total">
                        {formatoMoneda(pedido.total)}
                      </td>

                      {/* ESTADO ACTUAL */}
                      <td>
                        <span
                          className={`status-badge status-${estado.replaceAll('_', '-')}`}
                        >
                          {estado.replaceAll('_', ' ')}
                        </span>
                      </td>

                      {/* ÚLTIMA ACTUALIZACIÓN */}
                      <td>
                        {pedido.updated_at
                          ? formatoFecha(pedido.updated_at)
                          : 'Sin actualizar'}
                      </td>

                      {/* GESTIONAR ESTADO */}
                      <td>
                        <div className="order-management">

                          <select
                            value={estadosEditados[pedido.id] ?? estado}
                            onChange={(e) =>
                              setEstadosEditados((anteriores) => ({
                                ...anteriores,
                                [pedido.id]: e.target.value
                              }))
                            }
                          >
                            <option value="pendiente">Pendiente</option>
                            <option value="confirmado">Confirmado</option>
                            <option value="preparando">Preparando</option>
                            <option value="en_camino">En camino</option>
                            <option value="entregado">Entregado</option>
                            <option value="cancelado">Cancelado</option>
                          </select>

                          <button
                            className="btn-save-status"
                            onClick={() => cambiarEstado(pedido)}
                            disabled={
                              actualizando === pedido.id ||
                              !estadosEditados[pedido.id] ||
                              estadosEditados[pedido.id] === estado
                            }
                          >
                            {actualizando === pedido.id
                              ? 'Guardando...'
                              : 'Guardar'}
                          </button>

                        </div>
                      </td>

                      {/* ACCIONES */}
                      <td>
                        <button
                          className="btn-details"
                          onClick={() => setPedidoSeleccionado(pedido)}
                        >
                          Ver detalles
                        </button>
                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>
        )}

      </section>

      {/* MODAL DE DETALLES */}
      {pedidoSeleccionado && (

        <div
          className="modal-overlay"
          onClick={() => setPedidoSeleccionado(null)}
        >

          <div
            className="modal-order"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              className="modal-close"
              onClick={() => setPedidoSeleccionado(null)}
            >
              ×
            </button>

            <h2>Detalle del pedido</h2>

            <div className="order-customer">

              <p>
                <strong>Cliente:</strong>{' '}
                {pedidoSeleccionado.customer_name}
              </p>

              <p>
                <strong>Teléfono:</strong>{' '}
                {pedidoSeleccionado.customer_phone}
              </p>

              <p>
                <strong>Fecha:</strong>{' '}
                {formatoFecha(pedidoSeleccionado.created_at)}
              </p>

              <p>
                <strong>N.º de pedido:</strong>{' '}
                {pedidoSeleccionado.id}
              </p>

            </div>

            <h3>Productos comprados</h3>

            <div className="modal-products">

              {obtenerProductos(pedidoSeleccionado).map((producto, index) => (

                <div
                  className="modal-product"
                  key={`${producto.id}-${index}`}
                >

                  {producto.image && (
                    <img
                      src={producto.image}
                      alt={producto.name}
                    />
                  )}

                  <div className="modal-product-info">

                    <h4>{producto.name}</h4>

                    <p>{producto.category}</p>

                    <p>
                      Cantidad: {producto.quantity}
                    </p>

                    <p>
                      Precio unitario: {formatoMoneda(producto.price)}
                    </p>

                  </div>

                  <strong>
                    {formatoMoneda(
                      Number(producto.price) * Number(producto.quantity)
                    )}
                  </strong>

                </div>

              ))}

              {obtenerProductos(pedidoSeleccionado).length === 0 && (
                <p>No hay productos disponibles para este pedido.</p>
              )}

            </div>

            <div className="modal-total">

              <span>Total de la compra</span>

              <strong>
                {formatoMoneda(pedidoSeleccionado.total)}
              </strong>

            </div>

          </div>

        </div>

      )}

    </main>
  );
};
