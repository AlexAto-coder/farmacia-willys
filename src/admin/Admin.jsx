
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import * as XLSX from 'xlsx';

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

  const pedidosNoCancelados = pedidos.filter(
  (pedido) => (pedido.status || 'pendiente') !== 'cancelado'
);

const ventasTotales = pedidosNoCancelados.reduce(
  (total, pedido) => total + (Number(pedido.total) || 0),
  0
);

const pedidosEntregados = pedidos.filter(
  (pedido) => pedido.status === 'entregado'
).length;

const porcentajeEntregados = pedidos.length > 0
  ? Math.round((pedidosEntregados / pedidos.length) * 100)
  : 0;

const porcentajePendientes = pedidos.length > 0
  ? Math.round((pedidosPendientes / pedidos.length) * 100)
  : 0;

const ventasDelDia = pedidosNoCancelados
  .filter((pedido) => {
    if (!pedido.created_at) return false;

    const fechaPedido = new Date(pedido.created_at);
    const hoy = new Date();

    return (
      fechaPedido.getFullYear() === hoy.getFullYear() &&
      fechaPedido.getMonth() === hoy.getMonth() &&
      fechaPedido.getDate() === hoy.getDate()
    );
  })
  .reduce((total, pedido) => total + (Number(pedido.total) || 0), 0);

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

  // EXPORTAR PEDIDOS A EXCEL
      const exportarPedidosExcel = () => {
        if (pedidos.length === 0) {
          alert('No hay pedidos para exportar.');
          return;
        }

        const datosExcel = pedidos.map((pedido) => ({
          'N.º Pedido': pedido.id,
          'Cliente': pedido.customer_name,
          'Correo': pedido.customer_email,
          'Teléfono': pedido.customer_phone,
          'Dirección': pedido.customer_address,
          'Referencia': pedido.customer_reference,
          'Fecha': formatoFecha(pedido.created_at),
          'Estado': pedido.status || 'pendiente',
          'Productos': obtenerProductos(pedido)
            .map((producto) => `${producto.name} (x${producto.quantity})`)
            .join(', '),
          'Total (S/)': Number(pedido.total) || 0
        }));

        const hoja = XLSX.utils.json_to_sheet(datosExcel);

        const libro = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          libro,
          hoja,
          'Pedidos'
        );

        XLSX.writeFile(
          libro,
          `Pedidos_Farmacia_Willys_${new Date().toISOString().slice(0, 10)}.xlsx`
        );
      };

      const ventasPorDia = Array.from({ length: 7 }, (_, index) => {
      const fecha = new Date();
      fecha.setHours(0, 0, 0, 0);
      fecha.setDate(fecha.getDate() - (6 - index));

      const fechaClave = [
        fecha.getFullYear(),
        String(fecha.getMonth() + 1).padStart(2, '0'),
        String(fecha.getDate()).padStart(2, '0')
      ].join('-');

      const total = pedidosNoCancelados
        .filter((pedido) => {
          if (!pedido.created_at) return false;

      const fechaPedido = new Date(pedido.created_at);

      const clavePedido = [
        fechaPedido.getFullYear(),
        String(fechaPedido.getMonth() + 1).padStart(2, '0'),
        String(fechaPedido.getDate()).padStart(2, '0')
      ].join('-');

      return clavePedido === fechaClave;
        })
        .reduce((suma, pedido) => suma + (Number(pedido.total) || 0), 0);

      return {
        fecha: fecha.toLocaleDateString('es-PE', {
          weekday: 'short',
          day: '2-digit'
        }),
        total
      };
    });

    // RESUMEN MENSUAL
      const hoy = new Date();

      const pedidosMesActual = pedidosNoCancelados.filter((pedido) => {
        if (!pedido.created_at) return false;

        const fecha = new Date(pedido.created_at);

        return (
          fecha.getMonth() === hoy.getMonth() &&
          fecha.getFullYear() === hoy.getFullYear()
        );
      });

      const ventasMesActual = pedidosMesActual.reduce(
        (total, pedido) => total + (Number(pedido.total) || 0),
        0
      );

      const cantidadPedidosMes = pedidosMesActual.length;

      const promedioVentaMes = cantidadPedidosMes > 0
        ? ventasMesActual / cantidadPedidosMes
        : 0;

        // COMPARACIÓN CON EL MES ANTERIOR
        const inicioMesActual = new Date(
          hoy.getFullYear(),
          hoy.getMonth(),
          1
        );

        const inicioMesAnterior = new Date(
          hoy.getFullYear(),
          hoy.getMonth() - 1,
          1
        );

        const pedidosMesAnterior = pedidosNoCancelados.filter((pedido) => {
          if (!pedido.created_at) return false;

          const fecha = new Date(pedido.created_at);

          return fecha >= inicioMesAnterior && fecha < inicioMesActual;
        });

        const ventasMesAnterior = pedidosMesAnterior.reduce(
          (total, pedido) => total + (Number(pedido.total) || 0),
          0
        );

        const variacionVentas = ventasMesAnterior > 0
          ? ((ventasMesActual - ventasMesAnterior) / ventasMesAnterior) * 100
          : null;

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
            className="btn-export"
            onClick={exportarPedidosExcel}
          >
            Exportar a Excel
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
          <span className="admin-card-percentage">
            {porcentajePendientes}% del total
          </span>
        </div>

       <div className="admin-card">
          <h3>Pedidos entregados</h3>
          <p>{pedidosEntregados}</p>
          <span className="admin-card-percentage">
            {porcentajeEntregados}% del total
          </span>
        </div>

        <div className="admin-card">
          <h3>Ventas acumuladas</h3>
          <p>{formatoMoneda(ventasTotales)}</p>
        </div>

        <div className="admin-card">
          <h3>Ventas de hoy</h3>
          <p>{formatoMoneda(ventasDelDia)}</p>
        </div>

      </section>

      {/* RESUMEN MENSUAL */}
      <section className="admin-monthly-summary">
        <h2>Resumen del mes</h2>

        <div className="monthly-cards">

          <div className="monthly-card">
            <h3>Ventas del mes</h3>
            <p>{formatoMoneda(ventasMesActual)}</p>
          </div>

          <div className="monthly-card">
            <h3>Pedidos del mes</h3>
            <p>{cantidadPedidosMes}</p>
          </div>

          <div className="monthly-card">
            <h3>Promedio por pedido</h3>
            <p>{formatoMoneda(promedioVentaMes)}</p>
          </div>

          <div className="monthly-card">
            <h3>Variación mensual</h3>
            <p>
              {variacionVentas === null
                ? 'Sin datos anteriores'
                : `${variacionVentas > 0 ? '+' : ''}${variacionVentas.toFixed(1)}%`}
            </p>
            <span>Comparado con el mes anterior</span>
          </div>

        </div>
      </section>

      {/* GRÁFICA DE VENTAS */}
      <section className="admin-sales-chart">
        <h2>Ventas de los últimos 7 días</h2>

        <div className="sales-chart">
          {ventasPorDia.map((dia, index) => {
            const maximo = Math.max(
              ...ventasPorDia.map((item) => item.total),
              1
            );

            const altura = dia.total > 0
            ? Math.max((dia.total / maximo) * 100, 5)
            : 0;

            return (
              <div className="sales-chart-column" key={index}>
                <strong>{formatoMoneda(dia.total)}</strong>

                <div className="sales-chart-bar-container">
                  <div
                    className="sales-chart-bar"
                    style={{ height: `${altura}%` }}
                  />
                </div>

                <span>{dia.fecha}</span>
              </div>
            );
          })}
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
