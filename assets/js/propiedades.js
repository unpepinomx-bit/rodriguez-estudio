/* ------------------------------------------------------------------
   Catálogo de propiedades
   DATOS DE DEMOSTRACIÓN: ninguna de estas propiedades existe; precios,
   zonas y fotos son de ejemplo. Sustituir por propiedades reales o
   conectar aquí el backend (la web solo espera un arreglo con esta forma).

   operacion: 'venta' | 'renta'   estado: 'disponible' | 'apartada' | 'vendida' | 'rentada'
   tipo: 'Casa' | 'Departamento' | 'Terreno' | 'Oficina' | 'Local comercial' | 'Consultorio' | 'Bodega'
   precio: MXN (renta = mensual)   fotos: rutas desde la raíz del sitio
   revisionLegal / revisionTecnica: true solo si el abogado / la ingeniera ya la revisaron
   Opcionales para la ficha: video, recorrido (URL), planos [rutas], documentos [{nombre, archivo}],
   detalles {"Mantenimiento": "...", ...} (se agregan a Características),
   secciones [{titulo, texto}] (bloques de información extra; párrafos separados por línea en blanco).
   fotos: sin límite; la ficha muestra 3 grandes, una tira con todas y un visor a pantalla completa.
------------------------------------------------------------------- */
window.PROPIEDADES = [];
