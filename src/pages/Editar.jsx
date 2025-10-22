import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { useApp } from '../context/AppContext';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CATEGORIAS, TIPOS } from '../utils/constants';
import './Editar.css';

const validationSchema = Yup.object({
  descripcion: Yup.string()
    .min(3, 'La descripción debe tener al menos 3 caracteres')
    .required('La descripción es requerida'),
  categoria: Yup.string()
    .required('La categoría es requerida'),
  tipo: Yup.string()
    .oneOf([TIPOS.INGRESO, TIPOS.GASTO], 'Tipo inválido')
    .required('El tipo es requerido'),
  monto: Yup.number()
    .min(0.01, 'El monto debe ser mayor a 0')
    .required('El monto es requerido'),
  fecha: Yup.date()
    .max(new Date(), 'La fecha no puede ser futura')
    .required('La fecha es requerida')
});

const Editar = () => {
  const { movimientos, editarMovimiento } = useApp();
  const navigate = useNavigate();
  const { id } = useParams();
  const [movimiento, setMovimiento] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const mov = movimientos.find(m => m.id === id);
    if (mov) {
      setMovimiento({
        ...mov,
        fecha: new Date(mov.fecha).toISOString().split('T')[0]
      });
    }
    setCargando(false);
  }, [id, movimientos]);

  const handleSubmit = (values, { setSubmitting }) => {
    editarMovimiento(id, values);
    setSubmitting(false);
    navigate('/');
  };

  if (cargando) {
    return <div className="editar"><div className="cargando">Cargando...</div></div>;
  }

  if (!movimiento) {
    return (
      <div className="editar">
        <div className="error">
          <h2>Movimiento no encontrado</h2>
          <button onClick={() => navigate('/')} className="btn-primary">Volver al listado</button>
        </div>
      </div>
    );
  }

  return (
    <div className="editar">
      <h2>Editar Movimiento</h2>
      <Formik
        initialValues={movimiento}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ isSubmitting }) => (
          <Form className="formulario">
            <div className="campo">
              <label htmlFor="descripcion">Descripción</label>
              <Field
                type="text"
                id="descripcion"
                name="descripcion"
                placeholder="Ej: Compra en supermercado"
              />
              <ErrorMessage name="descripcion" component="div" className="error" />
            </div>

            <div className="campo">
              <label htmlFor="categoria">Categoría</label>
              <Field as="select" id="categoria" name="categoria">
                <option value="">Selecciona una categoría</option>
                {CATEGORIAS.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </Field>
              <ErrorMessage name="categoria" component="div" className="error" />
            </div>

            <div className="campo">
              <label htmlFor="tipo">Tipo</label>
              <Field as="select" id="tipo" name="tipo">
                <option value="">Selecciona el tipo</option>
                <option value={TIPOS.INGRESO}>Ingreso</option>
                <option value={TIPOS.GASTO}>Gasto</option>
              </Field>
              <ErrorMessage name="tipo" component="div" className="error" />
            </div>

            <div className="campo">
              <label htmlFor="monto">Monto</label>
              <Field
                type="number"
                id="monto"
                name="monto"
                step="0.01"
                min="0.01"
                placeholder="0.00"
              />
              <ErrorMessage name="monto" component="div" className="error" />
            </div>

            <div className="campo">
              <label htmlFor="fecha">Fecha</label>
              <Field
                type="date"
                id="fecha"
                name="fecha"
                max={new Date().toISOString().split('T')[0]}
              />
              <ErrorMessage name="fecha" component="div" className="error" />
            </div>

            <div className="botones">
              <button type="submit" disabled={isSubmitting} className="btn-primary">
                {isSubmitting ? 'Guardando...' : 'Actualizar'}
              </button>
              <button type="button" onClick={() => navigate('/')} className="btn-secondary">
                Cancelar
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
};

export default Editar;
