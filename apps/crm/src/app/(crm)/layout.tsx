import { and, count, eq, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { handoffs, notifications, trials } from "@/db/schema";
import { Nav, type NavItem } from "@/components/Nav";
import { MobileNav } from "@/components/MobileNav";
import { logoutAction } from "@/app/login/actions";
import { requireUser } from "@/lib/auth/session";
import { smtpConfigured } from "@/lib/email/transport";

const ROLE_LABEL = { SUPERADMIN: "Superusuario", MARKETING: "Marketing", COMERCIAL: "Comercial", LECTURA: "Solo lectura" } as const;

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [[open], [unread], [review]] = await Promise.all([
    db.select({ n: count() }).from(handoffs).where(inArray(handoffs.status, ["SOLICITADA", "CONTACTADA", "AGENDADA"])),
    db.select({ n: count() }).from(notifications).where(and(eq(notifications.userId, user.id), isNull(notifications.readAt))),
    db.select({ n: count() }).from(trials).where(inArray(trials.status, ["EN_REVISION", "ERROR_PROVISION"])),
  ]);
  const items: NavItem[] = [
    { href: "/", label: "Dashboard", group: "Control" },
    { href: "/avisos", label: "Avisos", count: unread?.n, group: "Control" },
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
    items.push({ href: "/configuracion", label: "Configuración", group: "Administración" }, { href: "/auditoria", label: "Auditoría", group: "Administración" });
  }
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <strong>AGRODEVEC</strong>
          <span>CRM · Terra Link</span>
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
        {children}
      </main>
    </div>
  );
}
