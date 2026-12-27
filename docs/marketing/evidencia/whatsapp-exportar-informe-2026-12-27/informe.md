# Prueba local · WhatsApp, Excel, respaldo e informe semanal

Fecha: 2026-12-27T04:02:31.577Z · CRM http://localhost:3002 · Mailpit http://localhost:8025

Resultado: **32/32** APROBADA

| Parte | Comprobación | Resultado | Detalle |
|---|---|---|---|
| A · WhatsApp | rechaza un .txt que no es un chat de WhatsApp | ✔ |  |
| A · WhatsApp | importa el chat y lo informa | ✔ |  |
| A · WhatsApp | guarda los 4 mensajes (omite el aviso del sistema y une líneas) | ✔ |  |
| A · WhatsApp | reconoce al contacto por su nombre y separa los del equipo | ✔ |  |
| A · WhatsApp | marca los adjuntos omitidos | ✔ |  |
| A · WhatsApp | la ficha muestra la conversación | ✔ |  |
| A · WhatsApp | reimportar el mismo chat no duplica mensajes | ✔ |  |
| A · WhatsApp | deja una sola actividad de resumen | ✔ |  |
| A · WhatsApp | importar mensajes pasados no cierra el SLA del primer contacto | ✔ |  |
| A · WhatsApp | se puede corregir quién es el contacto en el chat | ✔ |  |
| B · Excel | un comercial no puede descargar la exportación | ✔ |  |
| B · Excel | la página de exportar es solo para el superusuario | ✔ |  |
| B · Excel | descarga el libro completo como .xlsx | ✔ |  |
| B · Excel | Excel lo abre con las 4 hojas | ✔ | Contactos, Oportunidades, Demos y handoff, Tareas |
| B · Excel | la hoja Contactos trae el contacto con su canal de origen | ✔ |  |
| B · Excel | un texto que empieza con «=» queda como texto, no como fórmula | ✔ |  |
| B · Excel | no exporta contraseñas ni tokens | ✔ |  |
| B · Excel | descarga una sola hoja (Oportunidades) con la proyección | ✔ |  |
| B · Excel | cada descarga queda en Auditoría | ✔ |  |
| C · Respaldo | crea el respaldo y lo verifica | ✔ | Respaldo creado y verificado: crm-20261226-2302. |
| C · Respaldo | conserva solo las últimas copias (BACKUP_KEEP=2) | ✔ | crm-20200103-0000.dump, crm-20261226-2302.dump |
| C · Respaldo | el respaldo contiene las tablas del CRM (pg_restore) | ✔ |  |
| C · Respaldo | la página lista la copia | ✔ |  |
| C · Respaldo | el motor crea el respaldo diario si aún no hay uno hoy | ✔ | {"backupOk":1} |
| C · Respaldo | no repite el respaldo el mismo día | ✔ |  |
| C · Respaldo | el respaldo diario queda en Auditoría sin la URL de la base | ✔ |  |
| D · Informe semanal | muestra la vista previa con asunto y estado | ✔ |  |
| D · Informe semanal | envía una prueba al superusuario | ✔ |  |
| D · Informe semanal | el correo llega con embudo, origen, proyección y equipo | ✔ |  |
| D · Informe semanal | lleva la marca Terra Link y no expone datos de contacto | ✔ |  |
| D · Informe semanal | el envío automático sale una sola vez por semana | ✔ | SENT → SKIPPED |
| A · WhatsApp | al eliminar el contacto se borran sus mensajes de WhatsApp | ✔ |  |

Usuarios y contacto temporales con contraseñas aleatorias no registradas; se borran al terminar. Las copias de respaldo de prueba se borraron. Los libros .xlsx de prueba no se versionan (contienen datos locales).