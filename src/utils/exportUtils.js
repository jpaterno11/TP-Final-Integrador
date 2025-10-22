export const exportarMovimientos = (movimientos, nombreArchivo = 'movimientos') => {
  const csvContent = [
    ['Descripción', 'Categoría', 'Tipo', 'Monto', 'Fecha'],
    ...movimientos.map(mov => [
      mov.descripcion,
      mov.categoria,
      mov.tipo,
      mov.monto,
      new Date(mov.fecha).toLocaleDateString('es-ES')
    ])
  ].map(row => row.join(',')).join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${nombreArchivo}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const formatearMonto = (monto) => {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'ARS'
  }).format(monto);
};
