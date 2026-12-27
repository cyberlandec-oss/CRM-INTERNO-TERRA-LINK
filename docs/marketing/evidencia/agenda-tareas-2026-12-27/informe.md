# Prueba local · agenda de demos guiadas y tareas del comercial

Fecha: 2026-12-27T03:23:40.887Z · CRM http://localhost:3002 · Mailpit http://localhost:8025

Resultado: **36/36** APROBADA

| Parte | Comprobación | Resultado | Detalle |
|---|---|---|---|
| A · Mi agenda | la página «Mi agenda» abre para el comercial | ✔ |  |
| A · Mi agenda | rechaza un enlace de reunión sin https | ✔ |  |
| A · Mi agenda | no publica sin sala de videollamada | ✔ |  |
| A · Mi agenda | rechaza una franja con inicio posterior al fin | ✔ |  |
| A · Mi agenda | publica la agenda con la sala y las franjas por defecto | ✔ |  |
| A · Mi agenda | muestra los próximos horarios que verá el lead | ✔ |  |
| B · Agenda del lead | un enlace alterado no abre la agenda | ✔ |  |
| B · Agenda del lead | el enlace del lead apunta al CRM y va firmado | ✔ |  |
| B · Agenda del lead | muestra horarios libres del comercial | ✔ | 130 horarios |
| B · Agenda del lead | dice con quién es la demo | ✔ |  |
| B · Agenda del lead | confirma la reserva en pantalla | ✔ |  |
| B · Agenda del lead | crea el handoff AGENDADO a la hora elegida | ✔ | AGENDADA 2026-12-27T12:00:00.000Z |
| B · Agenda del lead | usa la sala del comercial y lo deja como responsable | ✔ |  |
| B · Agenda del lead | envía al lead el correo D2 con la invitación de calendario (.ics) | ✔ | demostracion-terra-link.ics |
| B · Agenda del lead | el correo D2 lleva el enlace de la sala | ✔ |  |
| B · Agenda del lead | avisa al comercial que el lead agendó | ✔ |  |
| B · Agenda del lead | el horario tomado ya no se ofrece a otro lead | ✔ |  |
| B · Agenda del lead | el lead puede reagendar desde el mismo enlace | ✔ |  |
| B · Agenda del lead | reagendar envía una nueva invitación | ✔ |  |
| B · Agenda del lead | el horario liberado vuelve a ofrecerse | ✔ |  |
| C · Tareas | crea «preparar» y «registrar resultado» para la demo agendada | ✔ |  |
| C · Tareas | las tareas de la fecha anterior se cierran solas al reagendar | ✔ | prep:a2:abierta result::abierta prep:a2:resuelta sola: la demo se reagendó o cerró result::resuelta sola: la demo se reagendó o cerró |
| C · Tareas | crea la tarea de primer contacto con el vencimiento del SLA | ✔ |  |
| C · Tareas | avisa al comercial cuando la tarea vence | ✔ |  |
| C · Tareas | el aviso de vencimiento se envía una sola vez | ✔ | 1 → 1 |
| C · Tareas | el aviso de tarea vencida llega también por correo | ✔ |  |
| C · Tareas | «Mis tareas» lista las tareas del comercial | ✔ |  |
| C · Tareas | marca las vencidas | ✔ |  |
| C · Tareas | el menú muestra el número de tareas vencidas | ✔ | Mis tareas1 |
| C · Tareas | crea una tarea manual | ✔ |  |
| C · Tareas | otro comercial no ve las tareas ajenas en «Mis tareas» | ✔ |  |
| C · Tareas | en la ficha ajena, otro comercial no tiene botones para cerrarla | ✔ |  |
| C · Tareas | la ficha del contacto muestra sus tareas | ✔ |  |
| C · Tareas | pospone una tarea | ✔ |  |
| C · Tareas | marca una tarea como hecha | ✔ |  |
| C · Tareas | la tarea de primer contacto se cierra sola al registrar el contacto | ✔ |  |

Usuarios y leads temporales con contraseñas aleatorias no registradas; se borran al terminar.