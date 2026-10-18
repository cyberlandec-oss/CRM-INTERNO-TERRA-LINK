import type { HomeContent } from "@/lib/marketing/types";
import { Section } from "@/components/ui/Section";
import { Icon } from "@/components/ui/Icon";

/** Roles de la plataforma (doc. raíz 07 RBAC y 14 UX por rol): quién ve y hace qué en la cadena. */
export function RolesSection({ content }: { content: HomeContent["roles"] }) {
  return (
    <Section id="roles" tone="marfil" eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle}>
      <ul className="grid grid--3 roles">
        {content.groups.map((g) => (
          <li key={g.id} className="card roles__group">
            <p className="roles__label"><span className="card__icon card__icon--sm"><Icon name={g.icon} size={20} /></span>{g.label}</p>
            <dl className="roles__list">
              {g.roles.map((r) => (
                <div key={r.name}>
                  <dt>{r.name}</dt>
                  <dd>{r.does}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      <p className="roles__note"><Icon name="lock" size={18} /> {content.note}</p>
    </Section>
  );
}
