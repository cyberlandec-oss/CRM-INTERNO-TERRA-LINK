/** Etiquetas en español del resumen del motor (para mensajes y la tabla de ejecuciones). */
export const ENGINE_LABELS: Record<string, string> = {
  processed: "pasos revisados",
  sent: "correos generados",
  deferred: "aplazados por el tope de frecuencia u horario",
  completed: "secuencias terminadas",
  skipped: "omitidos",
  inactive: "contactos pasados a inactivo",
  reengagementEntered: "entradas a re-engagement",
  slaAlerts: "alertas de SLA",
  reminders: "recordatorios D3",
  abmAlerts: "alertas ABM",
  oppAlerts: "oportunidades con paso vencido",
  pendingPurged: "formularios sin confirmar borrados",
  webPurged: "registros web vencidos borrados",
};

export function describeEngine(summary: Record<string, number> | null | undefined): string {
  const parts = Object.entries(summary ?? {}).filter(([, v]) => v).map(([k, v]) => `${v} ${ENGINE_LABELS[k] ?? k}`);
  return parts.length ? parts.join(" · ") : "sin cambios pendientes";
}
