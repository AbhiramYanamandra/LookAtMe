import "@/styles/part.css";

/** A collapsible part of Background: a spaced label on a hairline, then content. */
export function Part({ id, label, defaultOpen = false, children }) {
  return (
    <div className="al-part" id={id}>
      <details open={defaultOpen}>
        <summary>
          <h2 className="al-part-label">{label}</h2>
        </summary>
        {children}
      </details>
    </div>
  );
}
