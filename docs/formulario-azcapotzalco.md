# Solicitud web de Azcapotzalco

## Alcance y marca

Autorización de publicación: Jorge, en el chat de atribución de Azcapotzalco, 6-dic-2026. Exclusivamente Ventas 4052125777 y Contratos 9068669404.

Fuente de identidad y tono consultada: `Proyectos/Al-Gym/Carruseles/marca-algym.md`, versión 1.0 del 10-nov-2026, de Jorge; consolida el manual de marca. Para la web se conservan DIN Pro, logotipo y componentes existentes, naranja #FD3502, blancos y grises. Trato de tú, práctico y cercano, sin presión, culpa, precios ni nuevas promociones. Las reglas de formato y omisión del nombre de la sede son específicas de carruseles; este formulario identifica explícitamente Azcapotzalco. El teléfono y WhatsApp se toman de la configuración operativa actual, no de una CTA histórica de redes.

## Recorrido

`Me interesa` → `/informes/azcapotzalco` → `/api/informes` → backend existente `/intake/web-form` → recibo durable → control compartido de identidad y reserva → crear o actualizar una sola ficha.

El origen se conserva por separado del canal Formulario web. GCLID/GBRAID/WBRAID, UTM, anuncio, grupo, campaña y landing viajan juntos; Google genérico no se convierte automáticamente en orgánico. La declaración del visitante se guarda como declaración y no fabrica identificadores pagados. El enlace transporta sólo parámetros publicitarios permitidos, sin nombre, teléfono ni correo.

El backend utiliza la búsqueda completa de identidad de Ventas y Contratos, también compartida por WhatsApp, Meta y voz. Una coincidencia ambigua o una creación incierta se retiene para conciliación; no se vuelve a crear a ciegas. Se conserva el origen respaldado y el avance comercial. Los reintentos HTTP reutilizan el mismo UUID y el mismo contenido. La pantalla confirma recepción durable, no promete que toda escritura o contacto comercial haya terminado.

La API exige el origen de la página, JSON y un máximo de 16 KiB. Reutiliza `ALGYM_WEB_ATTRIBUTION_SECRET` sólo en el servidor. No se exponen secretos, teléfonos, correos ni identificadores de Monday en la respuesta. No se agrega Zap ni conversión de navegador al enviar el formulario.

## Validación y límites

TypeScript, compilación Next, pruebas de atribución/transporte y controles de API. Validación visual en escritorio y móvil de 390 px, sin desbordamiento; envío vacío bloqueado por campos requeridos, sin solicitud comercial de prueba. La prueba de alta, actualización y concurrencia utiliza Monday simulado y red externa bloqueada en el paquete del backend.

Las páginas de otras ubicaciones conservan su destino anterior. El WorkForm nativo histórico no se desactiva con este cambio: quien conserve su enlace directo puede seguir entrando por esa vía sin el control previo de esta página. Su retirada o redirección requiere conciliar los enlaces compartidos y los usos existentes; no se presenta como deduplicación universal de ese formulario histórico.

Pendiente de aceptación: solicitud comercial legítima por la nueva página, una sola ficha y, si trae evidencia Google Ads, acuse/contabilización de la conversión correspondiente sin reenvíos de prueba.
