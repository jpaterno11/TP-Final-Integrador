import { createContext, useContext, useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { STORAGE_KEYS } from '../utils/constants';
import { datosMock } from '../utils/mockData';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp debe ser usado dentro de AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [movimientos, setMovimientos] = useLocalStorage(STORAGE_KEYS.MOVIMIENTOS, datosMock);
  const [temaOscuro, setTemaOscuro] = useLocalStorage(STORAGE_KEYS.TEMA, false);
  const [notificacion, setNotificacion] = useState(null);

  const mostrarNotificacion = (mensaje, tipo = 'success') => {
    setNotificacion({ mensaje, tipo });
    setTimeout(() => setNotificacion(null), 3000);
  };

  const agregarMovimiento = (movimiento) => {
    const nuevoMovimiento = {
      ...movimiento,
      id: Date.now().toString(),
      fecha: new Date(movimiento.fecha).toISOString()
    };
    setMovimientos(prev => [...prev, nuevoMovimiento]);
    mostrarNotificacion('Movimiento agregado exitosamente');
  };

  const editarMovimiento = (id, movimientoActualizado) => {
    setMovimientos(prev => 
      prev.map(mov => 
        mov.id === id 
          ? { ...movimientoActualizado, id, fecha: new Date(movimientoActualizado.fecha).toISOString() }
          : mov
      )
    );
    mostrarNotificacion('Movimiento actualizado exitosamente');
  };

  const eliminarMovimiento = (id) => {
    setMovimientos(prev => prev.filter(mov => mov.id !== id));
    mostrarNotificacion('Movimiento eliminado exitosamente', 'warning');
  };

  const limpiarDatos = () => {
    setMovimientos([]);
  };

  const toggleTema = () => {
    setTemaOscuro(prev => !prev);
  };

  const value = {
    movimientos,
    temaOscuro,
    notificacion,
    agregarMovimiento,
    editarMovimiento,
    eliminarMovimiento,
    limpiarDatos,
    toggleTema,
    mostrarNotificacion
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
