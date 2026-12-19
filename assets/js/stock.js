/* =========================================================================
   FILCAR — catálogo de productos
   Para agregar un filtro, copia una línea y cambia los datos.
   tipo:   aire | aceite | separador | especial
   fabricante: marca que fabrica el filtro, ej. Donaldson, Fleetguard (vacío = "Filcar")
   codigo: código Filcar o del fabricante (opcional)
   precio: número sin puntos, IVA incluido (ej. 45990). Vacío = "Precio a consultar"
   stock:  disponible | pocas | consultar
   foto:   nombre del archivo dentro de assets/img/ (o una URL)
   Si se configura una planilla de Google (src/site.mjs → stockCsvUrl),
   esta lista se reemplaza automáticamente por la de la planilla
   (mismas columnas: nombre, fabricante, tipo, codigo, aplicacion, precio, stock, foto).
   ========================================================================= */
(function () {
  "use strict";
  window.__STOCK__ = {
    items: [
      {nombre: "Filtro de aire primario y secundario",fabricante: "",tipo: "aire",codigo: "",aplicacion: "Camiones y buses",precio: "",stock: "consultar",foto: "filtros-de-aire-nuevos.webp"},
      {nombre: "Filtro de aire industrial de gran diámetro",fabricante: "",tipo: "aire",codigo: "",aplicacion: "Maquinaria e industria",precio: "",stock: "consultar",foto: "filtro-de-aire-industrial.webp"},
      {nombre: "Filtro de aire con tapa de poliuretano",fabricante: "",tipo: "aire",codigo: "",aplicacion: "Camiones y buses",precio: "",stock: "consultar",foto: "filtros-de-aire-importados.webp"},
      {nombre: "Filtro de aire de malla expandida",fabricante: "",tipo: "aire",codigo: "",aplicacion: "Trabajo pesado",precio: "",stock: "consultar",foto: "filtros-de-aire-reciclados.webp"},
      {nombre: "Filtro de aire compacto",fabricante: "",tipo: "aire",codigo: "",aplicacion: "Compresores y motores",precio: "",stock: "consultar",foto: "filtros-de-aire-compactos.webp"},
      {nombre: "Filtro de aire con manga de goma",fabricante: "",tipo: "aire",codigo: "",aplicacion: "Maquinaria",precio: "",stock: "consultar",foto: "filtro-de-aire-con-manga.webp"},
      {nombre: "Filtro de aire con malla negra",fabricante: "",tipo: "aire",codigo: "",aplicacion: "Industrial",precio: "",stock: "consultar",foto: "filtros-de-aire-malla-negra.webp"},
      {nombre: "Filtro de aire de poliéster",fabricante: "",tipo: "aire",codigo: "",aplicacion: "Industrial",precio: "",stock: "consultar",foto: "filtro-de-aire-de-poliester.webp"},
      {nombre: "Filtro de succión hidráulico",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Estanques hidráulicos",precio: "",stock: "consultar",foto: "filtros-de-aceite.webp"},
      {nombre: "Filtro hidráulico de retorno",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Maquinaria e industria",precio: "",stock: "consultar",foto: "filtros-de-aceite-hidraulicos.webp"},
      {nombre: "Elemento hidráulico de tubo perforado",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Maquinaria e industria",precio: "",stock: "consultar",foto: "filtro-hidraulico-perforado.webp"},
      {nombre: "Elemento hidráulico plisado de acero",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Industrial",precio: "",stock: "consultar",foto: "filtros-acero-inoxidable.webp"},
      {nombre: "Elemento hidráulico de malla",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Maquinaria",precio: "",stock: "consultar",foto: "filtro-hidraulico-malla.webp"},
      {nombre: "Elementos hidráulicos largos",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Maquinaria",precio: "",stock: "consultar",foto: "filtros-hidraulicos-largos.webp"},
      {nombre: "Elemento hidráulico con tapa de acero",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Maquinaria e industria",precio: "",stock: "consultar",foto: "filtro-hidraulico-tapa-negra.webp"},
      {nombre: "Elemento coalescente",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Industrial",precio: "",stock: "consultar",foto: "filtro-coalescente.webp"},
      {nombre: "Filtros de aceite pequeños",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Motores y equipos menores",precio: "",stock: "consultar",foto: "filtros-de-aceite-pequenos.webp"},
      {nombre: "Filtros de aceite roscados",fabricante: "",tipo: "aceite",codigo: "",aplicacion: "Equipos hidráulicos",precio: "",stock: "consultar",foto: "filtros-de-aceite-roscados.webp"},
      {nombre: "Separador aire-aceite para compresor",fabricante: "",tipo: "separador",codigo: "",aplicacion: "Compresores de tornillo",precio: "",stock: "consultar",foto: "filtro-separador-aire-aceite.webp"},
      {nombre: "Separador aire-aceite de tubo",fabricante: "",tipo: "separador",codigo: "",aplicacion: "Compresores",precio: "",stock: "consultar",foto: "filtro-separador.webp"},
      {nombre: "Separador agua-combustible",fabricante: "",tipo: "separador",codigo: "",aplicacion: "Motores diésel",precio: "",stock: "consultar",foto: "filtros-de-aceite-roscados.webp"},
      {nombre: "Filtro de panel para barredora",fabricante: "",tipo: "especial",codigo: "",aplicacion: "Barredoras",precio: "",stock: "consultar",foto: "filtros-de-aire-malla-negra.webp"},
      {nombre: "Filtro para compresor",fabricante: "",tipo: "especial",codigo: "",aplicacion: "Compresores",precio: "",stock: "consultar",foto: "filtros-para-compresores.webp"},
      {nombre: "Filtro para gas",fabricante: "",tipo: "especial",codigo: "",aplicacion: "Líneas de gas",precio: "",stock: "consultar",foto: "filtros-de-aceite-pequenos.webp"}
    ]
  };
})();
