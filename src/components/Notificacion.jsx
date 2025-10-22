import { useApp } from '../context/AppContext';
import './Notificacion.css';

const Notificacion = () => {
  const { notificacion } = useApp();

  if (!notificacion) return null;

  return (
    <div className={`notificacion ${notificacion.tipo}`}>
      <span>{notificacion.mensaje}</span>
    </div>
  );
};

export default Notificacion;
