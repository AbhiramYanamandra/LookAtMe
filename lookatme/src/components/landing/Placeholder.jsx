import "@/styles/placeholder.css";

/** Marks where a landing section will go. Delete once no section uses it. */
export function Placeholder({ id, label, only, children }) {
  return (
    <section className="al-placeholder" id={id} data-only={only} aria-label={label}>
      <p>{label} section, coming soon</p>
      {children}
    </section>
  );
}
