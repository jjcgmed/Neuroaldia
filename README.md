# Neuro al Día
[Leer el blog](https://jjcgmed.github.io/Neuroaldia/) · [Archivo](https://jjcgmed.github.io/Neuroaldia/archivo/) · [RSS](https://jjcgmed.github.io/Neuroaldia/feed.xml)

Revista digital de formación continuada en neurología. Cada lectura científica enlaza el original, identifica el material consultado y termina con sus posibles implicaciones. Las fichas de formación se comprueban en convocatorias oficiales.

## Publicación
La unidad de publicación es una edición completa en `ediciones/AAAA-MM-DD.json`. Un único cambio incorpora todas sus lecturas, actualiza el archivo y genera los canales de distribución. Las URL de los artículos siguen la forma `lecturas/<slug>/`. Conserva los slugs y las ediciones anteriores.

El generador funciona con Node 22 o superior, sin dependencias externas. En un checkout limpio con BLOG_URL definido como el origen HTTPS de publicación, incluido el prefijo del sitio si existe, ejecuta `node generar.mjs` y `node comprobar.mjs`. Publica únicamente la carpeta `public`. En GitHub Pages el flujo de publicación toma el origen de la configuración de Pages. El dominio example.invalid se reserva para pruebas locales. No se requieren claves ni archivos privados en la web.

## Criterios de edición
- Investiga las tres líneas. Incluye al menos tres publicaciones por fecha. Abre la edición con un original de interés para la práctica. Alterna subespecialidades. Si no hay convocatoria vigente nueva, completa la selección con ciencia verificada.
- Prioriza artículos originales revisados por pares, contrasta cada estudio con otra investigación y detalla si solo accediste al resumen. Comprueba cifras, denominadores, incertidumbre, desenlaces principales, daños y comparabilidad. Distingue hipótesis, resultados y conclusiones. No completes datos que falten.
- Para los cursos identifica al organizador, el público, la edición, su vigencia, coste, fechas, modalidad, créditos y estado de inscripción. Explica las dudas relevantes.
- Publica solo texto original y material gráfico propio o con licencia. Nada de contenido confidencial, datos personales, rutas privadas ni claves. Cita fuentes HTTPS y comprueba su destino. Los marcadores de lectura permanecen en el navegador.

## Formato
Usa la primera edición como ejemplo. Guarda date en formato ISO y una lista posts de 3 a 16 registros (hasta 12 en las ediciones diarias ordinarias y hasta 16 en ampliaciones especiales). Consulta `validar.mjs` para los límites. Antes de escribir revisa archivo.json en la web y busca duplicados por título, DOI o PMID y edición del curso. Respeta las anotaciones y correcciones existentes.
- key es el DOI en minúsculas o pmid- seguido del identificador. Para formación, curso-nombre-edicion. slug es único, solo letras minúsculas ASCII, dígitos y guiones.
- kind admite novedad, clasico o formacion. Incluye topic, title, lead, byline con fuente y fecha, access con documentos leídos y take con las implicaciones de la lectura.
- sections contiene al menos tres listas de subtítulo y párrafos en texto plano. refs es una lista de pares de rótulo y URL HTTPS, con un mínimo de dos enlaces distintos en ciencia y uno en formación. El enlace original debe ser https://doi.org/DOI o https://pubmed.ncbi.nlm.nih.gov/PMID/ y corresponder exactamente a la clave.
- En formación añade status, cost, format y until. Este último es el límite ISO para archivar el aviso. No presupongas que hay plazas.
- En ciencia se puede añadir chart con title, rows de dos a seis pares de etiqueta y porcentaje numérico, y caption con fuente y denominadores. Solo representa resultados comparables.
- Si se incluye image indica un fichero de imagen disponible en imagenes, con alt y credit. La ilustración predeterminada es conceptual y se generó con IA.

Las etiquetas de las entradas distinguen los textos elaborados mediante inteligencia artificial. El contenido tiene carácter educativo y requiere contrastarse con los originales antes de utilizarlo en decisiones asistenciales.
