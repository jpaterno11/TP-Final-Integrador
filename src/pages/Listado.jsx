import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { CATEGORIAS, TIPOS } from '../utils/constants';
import { exportarMovimientos } from '../utils/exportUtils';
import './Listado.css';

const validationSchema = Yup.object({
  descripcion: Yup.string()
    .min(3, 'Mínimo 3 caracteres')
    .required('Requerido'),
  categoria: Yup.string()
    .required('Requerido'),
  tipo: Yup.string()
    .oneOf([TIPOS.INGRESO, TIPOS.GASTO], 'Tipo inválido')
    .required('Requerido'),
  monto: Yup.number()
    .min(0.01, 'Mínimo $0.01')
    .required('Requerido'),
  fecha: Yup.date()
    .max(new Date(), 'No puede ser futura')
    .required('Requerido')
});

const Listado = () => {
  const { movimientos, eliminarMovimiento, agregarMovimiento } = useApp();
  const navigate = useNavigate();
  const [mostrarFormularioRapido, setMostrarFormularioRapido] = useState(false);
  const [filtros, setFiltros] = useState({
    texto: '',
    categoria: '',
    tipo: '',
    fechaDesde: '',
    fechaHasta: '',
    montoMin: '',
    montoMax: '',
    orden: 'fecha-desc'
  });

  const filtrarMovimientos = () => {
    return movimientos.filter(mov => {
      const coincideTexto = mov.descripcion.toLowerCase().includes(filtros.texto.toLowerCase());
      const coincideCategoria = !filtros.categoria || mov.categoria === filtros.categoria;
      const coincideTipo = !filtros.tipo || mov.tipo === filtros.tipo;
      
      const fechaMov = new Date(mov.fecha);
      const coincideFechaDesde = !filtros.fechaDesde || fechaMov >= new Date(filtros.fechaDesde);
      const coincideFechaHasta = !filtros.fechaHasta || fechaMov <= new Date(filtros.fechaHasta + 'T23:59:59');
      
      const montoMin = parseFloat(filtros.montoMin) || 0;
      const montoMax = parseFloat(filtros.montoMax) || Infinity;
      const coincideMontoMin = !filtros.montoMin || mov.monto >= montoMin;
      const coincideMontoMax = !filtros.montoMax || mov.monto <= montoMax;
      
      return coincideTexto && coincideCategoria && coincideTipo && 
             coincideFechaDesde && coincideFechaHasta && 
             coincideMontoMin && coincideMontoMax;
    });
  };

  const ordenarMovimientos = (movs) => {
    return [...movs].sort((a, b) => {
      switch (filtros.orden) {
        case 'fecha-desc':
          return new Date(b.fecha) - new Date(a.fecha);
        case 'fecha-asc':
          return new Date(a.fecha) - new Date(b.fecha);
        case 'monto-desc':
          return b.monto - a.monto;
        case 'monto-asc':
          return a.monto - b.monto;
        default:
          return 0;
      }
    });
  };

  const movimientosFiltrados = ordenarMovimientos(filtrarMovimientos());

  const calcularTotales = () => {
    const ingresos = movimientosFiltrados
      .filter(mov => mov.tipo === TIPOS.INGRESO)
      .reduce((sum, mov) => sum + mov.monto, 0);
    const gastos = movimientosFiltrados
      .filter(mov => mov.tipo === TIPOS.GASTO)
      .reduce((sum, mov) => sum + mov.monto, 0);
    return { ingresos, gastos, balance: ingresos - gastos };
  };

  const totales = calcularTotales();

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES');
  };

  const formatearMonto = (monto) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'ARS'
    }).format(monto);
  };

  const limpiarFiltros = () => {
    setFiltros({
      texto: '',
      categoria: '',
      tipo: '',
      fechaDesde: '',
      fechaHasta: '',
      montoMin: '',
      montoMax: '',
      orden: 'fecha-desc'
    });
  };

  const handleEditar = (id) => {
    navigate(`/editar/${id}`);
  };

  const handleEliminar = (id, descripcion) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar "${descripcion}"?`)) {
      eliminarMovimiento(id);
    }
  };

  const handleExportar = () => {
    const nombreArchivo = `movimientos_${new Date().toISOString().split('T')[0]}`;
    exportarMovimientos(movimientosFiltrados, nombreArchivo);
  };

  const initialValues = {
    descripcion: '',
    categoria: '',
    tipo: '',
    monto: '',
    fecha: new Date().toISOString().split('T')[0]
  };

  const handleSubmitRapido = (values, { setSubmitting, resetForm }) => {
    agregarMovimiento(values);
    setSubmitting(false);
    resetForm();
    setMostrarFormularioRapido(false);
  };

  return (
    <div className="listado">
      <div className="acciones-principales">
        <button 
          onClick={() => setMostrarFormularioRapido(!mostrarFormularioRapido)}
          className="btn-principal"
        >
          {mostrarFormularioRapido ? 'Ocultar' : 'Agregar'} Movimiento Rápido
        </button>
        <button 
          onClick={() => navigate('/nuevo')}
          className="btn-principal"
        >
          Nuevo Movimiento Completo
        </button>
      </div>

      {mostrarFormularioRapido && (
        <div className="formulario-rapido">
          <h3>Agregar Movimiento Rápido</h3>
          <Formik
            initialValues={initialValues}
            validationSchema={validationSchema}
            onSubmit={handleSubmitRapido}
          >
            {({ isSubmitting }) => (
              <Form className="form-rapido">
                <div className="form-rapido-row">
                  <Field
                    type="text"
                    name="descripcion"
                    placeholder="Descripción"
                    className="form-rapido-input"
                  />
                  <ErrorMessage name="descripcion" component="div" className="error-rapido" />
                </div>

                <div className="form-rapido-row">
                  <Field as="select" name="categoria" className="form-rapido-select">
                    <option value="">Categoría</option>
                    {CATEGORIAS.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </Field>
                  <ErrorMessage name="categoria" component="div" className="error-rapido" />
                </div>

                <div className="form-rapido-row">
                  <Field as="select" name="tipo" className="form-rapido-select">
                    <option value="">Tipo</option>
                    <option value={TIPOS.INGRESO}>Ingreso</option>
                    <option value={TIPOS.GASTO}>Gasto</option>
                  </Field>
                  <ErrorMessage name="tipo" component="div" className="error-rapido" />
                </div>

                <div className="form-rapido-row">
                  <Field
                    type="number"
                    name="monto"
                    step="0.01"
                    min="0.01"
                    placeholder="Monto"
                    className="form-rapido-input"
                  />
                  <ErrorMessage name="monto" component="div" className="error-rapido" />
                </div>

                <div className="form-rapido-row">
                  <Field
                    type="date"
                    name="fecha"
                    max={new Date().toISOString().split('T')[0]}
                    className="form-rapido-input"
                  />
                  <ErrorMessage name="fecha" component="div" className="error-rapido" />
                </div>

                <div className="form-rapido-row">
                  <button type="submit" disabled={isSubmitting} className="btn-rapido">
                    {isSubmitting ? 'Agregando...' : 'Agregar'}
                  </button>
                </div>
              </Form>
            )}
          </Formik>
        </div>
      )}

      <div className="filtros">
        <div className="filtro-row">
          <input
            type="text"
            placeholder="Buscar por descripción..."
            value={filtros.texto}
            onChange={(e) => setFiltros(prev => ({ ...prev, texto: e.target.value }))}
            className="filtro-input"
          />
          
          <select
            value={filtros.categoria}
            onChange={(e) => setFiltros(prev => ({ ...prev, categoria: e.target.value }))}
            className="filtro-select"
          >
            <option value="">Todas las categorías</option>
            {CATEGORIAS.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={filtros.tipo}
            onChange={(e) => setFiltros(prev => ({ ...prev, tipo: e.target.value }))}
            className="filtro-select"
          >
            <option value="">Todos los tipos</option>
            <option value={TIPOS.INGRESO}>Ingresos</option>
            <option value={TIPOS.GASTO}>Gastos</option>
          </select>
        </div>

        <div className="filtro-row">
          <input
            type="date"
            placeholder="Fecha desde"
            value={filtros.fechaDesde}
            onChange={(e) => setFiltros(prev => ({ ...prev, fechaDesde: e.target.value }))}
            className="filtro-input"
          />
          
          <input
            type="date"
            placeholder="Fecha hasta"
            value={filtros.fechaHasta}
            onChange={(e) => setFiltros(prev => ({ ...prev, fechaHasta: e.target.value }))}
            className="filtro-input"
          />

          <input
            type="number"
            placeholder="Monto mínimo"
            value={filtros.montoMin}
            onChange={(e) => setFiltros(prev => ({ ...prev, montoMin: e.target.value }))}
            className="filtro-input"
            step="0.01"
            min="0"
          />

          <input
            type="number"
            placeholder="Monto máximo"
            value={filtros.montoMax}
            onChange={(e) => setFiltros(prev => ({ ...prev, montoMax: e.target.value }))}
            className="filtro-input"
            step="0.01"
            min="0"
          />
        </div>

        <div className="filtro-row">
          <select
            value={filtros.orden}
            onChange={(e) => setFiltros(prev => ({ ...prev, orden: e.target.value }))}
            className="filtro-select"
          >
            <option value="fecha-desc">Fecha (más reciente)</option>
            <option value="fecha-asc">Fecha (más antigua)</option>
            <option value="monto-desc">Monto (mayor)</option>
            <option value="monto-asc">Monto (menor)</option>
          </select>

          <div className="filtro-acciones">
            <button onClick={limpiarFiltros} className="btn-limpiar">
              Limpiar filtros
            </button>
            {movimientosFiltrados.length > 0 && (
              <button onClick={handleExportar} className="btn-exportar">
                Exportar CSV
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="resumen-filtros">
        <div className="resumen-info">
          <p>Mostrando {movimientosFiltrados.length} de {movimientos.length} movimientos</p>
        </div>
        {movimientosFiltrados.length > 0 && (
          <div className="resumen-totales">
            <div className="total-item">
              <span className="total-label">Ingresos:</span>
              <span className="total-valor ingreso">+{formatearMonto(totales.ingresos)}</span>
            </div>
            <div className="total-item">
              <span className="total-label">Gastos:</span>
              <span className="total-valor gasto">-{formatearMonto(totales.gastos)}</span>
            </div>
            <div className="total-item balance">
              <span className="total-label">Balance:</span>
              <span className={`total-valor ${totales.balance >= 0 ? 'ingreso' : 'gasto'}`}>
                {totales.balance >= 0 ? '+' : ''}{formatearMonto(totales.balance)}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="movimientos">
        {movimientosFiltrados.length === 0 ? (
          <div className="sin-movimientos">
            <p>No hay movimientos que coincidan con los filtros</p>
            <button onClick={limpiarFiltros} className="btn-limpiar">
              Limpiar filtros
            </button>
          </div>
        ) : (
          movimientosFiltrados.map(mov => (
            <div key={mov.id} className={`movimiento ${mov.tipo}`}>
              <div className="movimiento-info">
                <h3>{mov.descripcion}</h3>
                <p className="categoria">{mov.categoria}</p>
                <p className="fecha">{formatearFecha(mov.fecha)}</p>
              </div>
              <div className="movimiento-monto">
                <span className={`monto ${mov.tipo}`}>
                  {mov.tipo === TIPOS.INGRESO ? '+' : '-'}{formatearMonto(mov.monto)}
                </span>
                <div className="movimiento-acciones">
                  <button
                    onClick={() => handleEditar(mov.id)}
                    className="btn-editar"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleEliminar(mov.id, mov.descripcion)}
                    className="btn-eliminar"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Listado;
