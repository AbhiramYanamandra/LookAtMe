import { profile } from "@/content/profile";

const handle = (url) => url.split("/").filter(Boolean).pop();

export function SiteFooter() {
  const rows = [
    { label: "Email", value: profile.email, cta: "Open", link: { href: `mailto:${profile.email}` } },
    { label: "GitHub", value: handle(profile.github), cta: "Open", link: { href: profile.github, target: "_blank", rel: "noopener noreferrer" } },
    { label: "LinkedIn", value: profile.name, cta: "Open", link: { href: profile.linkedin, target: "_blank", rel: "noopener noreferrer" } },
    { label: "Résumé", value: "One page, PDF", cta: "Download", link: { href: profile.resume, download: true } },
  ];
  return (
    <footer id="contact" className="al-footer">
      <h2 className="al-hd">{profile.footer.invitation}</h2>
      <ul>
        {rows.map((row) => (
          <li key={row.label}>
            <a {...row.link}>
              <span className="al-footer-label">{row.label}</span>
              <span className="al-footer-value">{row.value}</span>
              <span className="al-chip">{row.cta}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="al-footer-base">
        <span className="al-footer-mark" aria-hidden="true">ay<span>.</span></span>
        <span>© {new Date().getFullYear()} {profile.name}</span>
      </div>
    </footer>
  );
}
