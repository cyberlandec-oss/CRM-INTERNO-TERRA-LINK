import { and, count, eq, inArray, isNull, lte } from "drizzle-orm";
import { db } from "@/db";
import { handoffs, notifications, tasks, trials } from "@/db/schema";
import { Nav, type NavItem } from "@/components/Nav";
import { MobileNav } from "@/components/MobileNav";
import { logoutAction } from "@/app/login/actions";
import { requireUser } from "@/lib/auth/session";
import { smtpConfigured } from "@/lib/email/transport";
import { getSetting } from "@/lib/settings";
import { addDays, fmtDate } from "@/lib/time/business";

const ROLE_LABEL = { SUPERADMIN: "Superusuario", MARKETING: "Marketing", COMERCIAL: "Comercial", LECTURA: "Solo lectura" } as const;

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [[open], [unread], [review], [dueTasks]] = await Promise.all([
    db.select({ n: count() }).from(handoffs).where(inArray(handoffs.status, ["SOLICITADA", "CONTACTADA", "AGENDADA"])),
    db.select({ n: count() }).from(notifications).where(and(eq(notifications.userId, user.id), isNull(notifications.readAt))),
    db.select({ n: count() }).from(trials).where(inArray(trials.status, ["EN_REVISION", "ERROR_PROVISION"])),
    db.select({ n: count() }).from(tasks).where(and(eq(tasks.ownerId, user.id), isNull(tasks.doneAt), lte(tasks.dueAt, new Date()))),
  ]);
  // Datos que salen en cada correo al cliente: sin ellos la firma o el pie muestran «[Nombre]» / «[Razón social]».
  const general = await getSetting("general");
  const missing = [
    general.senderName.includes("[") && "nombre de quien firma",
    general.companyLegalName.includes("[") && "razón social del pie legal",
    smtpConfigured() && !general.replyTo && "correo de respuesta",
  ].filter(Boolean) as string[];
  const campaignEnd = addDays(new Date(`${general.campaignStart}T12:00:00-05:00`), 90);
  const campaignOver = campaignEnd < new Date();
  const items: NavItem[] = [
    { href: "/", label: "Dashboard", group: "Control" },
    { href: "/avisos", label: "Avisos", count: unread?.n, group: "Control" },
    { href: "/tareas", label: "Mis tareas", count: dueTasks?.n, group: "Control" },
    ...(user.role === "COMERCIAL" || user.role === "SUPERADMIN" ? [{ href: "/mi-agenda", label: "Mi agenda", group: "Control" }] : []),
    { href: "/contactos", label: "Contactos (leads)", group: "Embudo" },
    { href: "/demos", label: "Demos y handoff", count: open?.n, group: "Embudo" },
    { href: "/demos/autoservicio", label: "Demos de autoservicio", count: review?.n, group: "Embudo" },
    { href: "/oportunidades", label: "Oportunidades", group: "Embudo" },
    { href: "/cuentas", label: "Cuentas ABM", group: "Embudo" },
    { href: "/workflows", label: "Workflows", group: "Automatización" },
    { href: "/correos", label: "Correos", group: "Automatización" },
    { href: "/lopdp", label: "Consentimiento y LOPDP", group: "Automatización" },
  ];
  if (user.role === "SUPERADMIN") {
    items.push({ href: "/configuracion", label: "Configuración", group: "Administración" }, { href: "/auditoria", label: "Auditoría", group: "Administración" }, { href: "/exportar", label: "Exportar y respaldos", group: "Administración" }, { href: "/informe-semanal", label: "Informe semanal", group: "Administración" });
  }
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <strong>AGRODEVEC</strong>
          <span>CRM comercial de</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="brand-logo" src="/marca/terra-link-cabecera-blanco-32px@1x.png" srcSet="/marca/terra-link-cabecera-blanco-32px@1x.png 1x, /marca/terra-link-cabecera-blanco-32px@2x.png 2x" alt="Terra Link" height={28} />
        </div>
        <Nav items={items} />
        <div className="sidebar-foot">
          <strong>{user.name}</strong>
          {ROLE_LABEL[user.role]}
          <div>
            <a href="/cambiar-clave" style={{ color: "var(--hoja)" }}>Cambiar contraseña</a>
          </div>
          <form action={logoutAction}>
            <button className="linklike" type="submit">Cerrar sesión</button>
          </form>
        </div>
      </aside>
      <MobileNav items={items}>
        <div className="sidebar-foot">
          <strong>{user.name}</strong>
          {ROLE_LABEL[user.role]}
          <div>
            <a href="/cambiar-clave" style={{ color: "var(--hoja)" }}>Cambiar contraseña</a>
          </div>
          <form action={logoutAction}>
            <button className="linklike" type="submit">Cerrar sesión</button>
          </form>
        </div>
      </MobileNav>
      <main className="main" id="contenido">
        {!smtpConfigured() && (
          <div className="mode-banner" role="status">
            <strong>Modo prueba de correo:</strong> no hay servidor SMTP configurado. Los correos se generan y quedan en Correos → Bandeja, pero no salen.
          </div>
        )}
        {user.role === "SUPERADMIN" && (missing.length > 0 || campaignOver) && (
          <div className="mode-banner" role="status">
            {missing.length > 0 && <><strong>Configuración incompleta:</strong> falta {missing.join(", ")}; aparece así en los correos a clientes. </>}
            {campaignOver && <><strong>Plan de 90 días vencido</strong> el {fmtDate(campaignEnd)}: actualice el inicio del periodo para medir el nuevo ciclo. </>}
            <a href="/configuracion">Ir a Configuración</a>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
