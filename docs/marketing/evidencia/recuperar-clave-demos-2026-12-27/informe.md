# Recuperar contraseña, tablero de demos y bandeja de revisión — 2026-12-27T03:08:31.841Z

**Resultado: APROBADA** (34/34 comprobaciones). Todo en local; correos a Mailpit. Usuario y lead temporales, borrados al terminar; las contraseñas se generaron al azar y no se registraron.

| Parte | Comprobación | Resultado | Detalle |
|---|---|---|---|
| A · Recuperar contraseña | sesión abierta antes de restablecer (para comprobar que se cierra) | OK | / |
| A · Recuperar contraseña | el inicio de sesión ofrece «¿Olvidó su contraseña?» | OK |  |
| A · Recuperar contraseña | correo inexistente: misma respuesta, sin revelar si la cuenta existe | OK |  |
| A · Recuperar contraseña | correo inexistente: no se envía nada | OK |  |
| A · Recuperar contraseña | cuenta real: la misma respuesta que para un correo inexistente | OK |  |
| A · Recuperar contraseña | llega el correo con el botón «Elegir una nueva contraseña» | OK |  |
| A · Recuperar contraseña | el correo indica un solo uso y 60 minutos | OK |  |
| A · Recuperar contraseña | el CRM guarda el correo sin el enlace (nadie puede reutilizarlo desde la bandeja) | OK |  |
| A · Recuperar contraseña | solo se guarda el hash del enlace, con vencimiento a 60 minutos | OK |  |
| A · Recuperar contraseña | un enlace nuevo anula el anterior | OK |  |
| A · Recuperar contraseña | el enlace abre el formulario de nueva contraseña | OK |  |
| A · Recuperar contraseña | avisa si las contraseñas no coinciden | OK |  |
| A · Recuperar contraseña | aplica la política de contraseñas (letras y números) | OK |  |
| A · Recuperar contraseña | no acepta repetir la contraseña anterior | OK |  |
| A · Recuperar contraseña | un intento fallido no consume el enlace | OK |  |
| A · Recuperar contraseña | guarda y vuelve al inicio de sesión con confirmación | OK |  |
| A · Recuperar contraseña | se cierran las sesiones abiertas de esa cuenta | OK | /login |
| A · Recuperar contraseña | el enlace ya usado no sirve otra vez | OK |  |
| A · Recuperar contraseña | la contraseña anterior deja de funcionar | OK |  |
| A · Recuperar contraseña | ingresa con la nueva contraseña | OK | / |
| A · Recuperar contraseña | un enlace vencido muestra el aviso y ofrece pedir otro | OK |  |
| A · Recuperar contraseña | un enlace inventado no es válido | OK |  |
| A · Recuperar contraseña | limita las solicitudes desde una misma conexión | OK |  |
| A · Recuperar contraseña | queda en auditoría (solicitudes y restablecimiento) | OK | {"password_reset.completed":1,"password_reset.requested":2} |
| B · Bandeja de revisión | la bandeja muestra el tiempo de espera en horas hábiles | OK |  |
| B · Bandeja de revisión | marca la solicitud fuera de plazo y lo resume arriba | OK |  |
| B · Bandeja de revisión | ordena la más antigua primero | OK |  |
| B · Bandeja de revisión | el motor escala la solicitud fuera de plazo al equipo comercial y al superusuario | OK | avisos 2 · escalados en esta corrida del motor: 1 |
| B · Bandeja de revisión | el aviso de escalamiento llega por correo con el enlace a la solicitud | OK |  |
| B · Bandeja de revisión | el escalamiento se envía una sola vez | OK |  |
| C · Tablero de demos | el dashboard tiene la pestaña «Demos de autoservicio» | OK |  |
| C · Tablero de demos | muestra el embudo solicitada → otorgada → ingreso → hito → oportunidad | OK |  |
| C · Tablero de demos | cuenta las solicitudes en revisión ahora (incluida la de prueba) | OK |  |
| C · Tablero de demos | muestra decisión, motivos de revisión, perfil y uso dentro de la demo | OK |  |