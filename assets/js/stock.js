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
      // ---- Aire
      { nombre: "Filtro de aire primario y secundario", tipo: "aire", codigo: "", aplicacion: "Camiones y buses", precio: "", stock: "consultar", foto: "filtros-de-aire-nuevos.webp" },
      { nombre: "Filtro de aire industrial de gran diámetro", tipo: "aire", codigo: "", aplicacion: "Maquinaria e industria", precio: "", stock: "consultar", foto: "filtro-de-aire-industrial.webp" },
      { nombre: "Filtro de aire con tapa de poliuretano", tipo: "aire", codigo: "", aplicacion: "Camiones y buses", precio: "", stock: "consultar", foto: "filtros-de-aire-importados.webp" },
      { nombre: "Filtro de aire de malla expandida", tipo: "aire", codigo: "", aplicacion: "Trabajo pesado", precio: "", stock: "consultar", foto: "filtros-de-aire-reciclados.webp" },
      { nombre: "Filtro de aire compacto", tipo: "aire", codigo: "", aplicacion: "Compresores y motores", precio: "", stock: "consultar", foto: "filtros-de-aire-compactos.webp" },
      { nombre: "Filtro de aire con manga de goma", tipo: "aire", codigo: "", aplicacion: "Maquinaria", precio: "", stock: "consultar", foto: "filtro-de-aire-con-manga.webp" },
      { nombre: "Filtro de aire con malla negra", tipo: "aire", codigo: "", aplicacion: "Industrial", precio: "", stock: "consultar", foto: "filtros-de-aire-malla-negra.webp" },
      { nombre: "Filtro de aire de poliéster", tipo: "aire", codigo: "", aplicacion: "Industrial", precio: "", stock: "consultar", foto: "filtro-de-aire-de-poliester.webp" },
      // ---- Aceite e hidráulicos
      { nombre: "Filtro de succión hidráulico", tipo: "aceite", codigo: "", aplicacion: "Estanques hidráulicos", precio: "", stock: "consultar", foto: "filtros-de-aceite.webp" },
      { nombre: "Filtro hidráulico de retorno", tipo: "aceite", codigo: "", aplicacion: "Maquinaria e industria", precio: "", stock: "consultar", foto: "filtros-de-aceite-hidraulicos.webp" },
      { nombre: "Elemento hidráulico de tubo perforado", tipo: "aceite", codigo: "", aplicacion: "Maquinaria e industria", precio: "", stock: "consultar", foto: "filtro-hidraulico-perforado.webp" },
      { nombre: "Elemento hidráulico plisado de acero", tipo: "aceite", codigo: "", aplicacion: "Industrial", precio: "", stock: "consultar", foto: "filtros-acero-inoxidable.webp" },
      { nombre: "Elemento hidráulico de malla", tipo: "aceite", codigo: "", aplicacion: "Maquinaria", precio: "", stock: "consultar", foto: "filtro-hidraulico-malla.webp" },
      { nombre: "Elementos hidráulicos largos", tipo: "aceite", codigo: "", aplicacion: "Maquinaria", precio: "", stock: "consultar", foto: "filtros-hidraulicos-largos.webp" },
      { nombre: "Elemento hidráulico con tapa de acero", tipo: "aceite", codigo: "", aplicacion: "Maquinaria e industria", precio: "", stock: "consultar", foto: "filtro-hidraulico-tapa-negra.webp" },
      { nombre: "Elemento coalescente", tipo: "aceite", codigo: "", aplicacion: "Industrial", precio: "", stock: "consultar", foto: "filtro-coalescente.webp" },
      { nombre: "Filtros de aceite pequeños", tipo: "aceite", codigo: "", aplicacion: "Motores y equipos menores", precio: "", stock: "consultar", foto: "filtros-de-aceite-pequenos.webp" },
      { nombre: "Filtros de aceite roscados", tipo: "aceite", codigo: "", aplicacion: "Equipos hidráulicos", precio: "", stock: "consultar", foto: "filtros-de-aceite-roscados.webp" },
      // ---- Separadores
      { nombre: "Separador aire-aceite para compresor", tipo: "separador", codigo: "", aplicacion: "Compresores de tornillo", precio: "", stock: "consultar", foto: "filtro-separador-aire-aceite.webp" },
      { nombre: "Separador aire-aceite de tubo", tipo: "separador", codigo: "", aplicacion: "Compresores", precio: "", stock: "consultar", foto: "filtro-separador.webp" },
      { nombre: "Separador agua-combustible", tipo: "separador", codigo: "", aplicacion: "Motores diésel", precio: "", stock: "consultar", foto: "filtros-para-combustible.webp" },
      // ---- Especiales
      { nombre: "Filtro de panel para barredora", tipo: "especial", codigo: "", aplicacion: "Barredoras", precio: "", stock: "consultar", foto: "filtros-para-barredoras.webp" },
      { nombre: "Filtro para compresor", tipo: "especial", codigo: "", aplicacion: "Compresores", precio: "", stock: "consultar", foto: "filtros-para-compresores.webp" },
      { nombre: "Filtro para gas", tipo: "especial", codigo: "", aplicacion: "Líneas de gas", precio: "", stock: "consultar", foto: "filtro-para-gas.webp" }
    ]
  };
})();
