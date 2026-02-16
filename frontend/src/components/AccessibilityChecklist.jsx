import { Section } from "./ui.jsx";

export default function AccessibilityChecklist() {
  return (
    <Section
      title="Accessibility Checklist"
      subtitle="Quick keyboard and screen reader support highlights."
    >
      <ul className="checklist">
        <li>Skip-to-content link for keyboard navigation.</li>
        <li>Visible focus rings for interactive controls.</li>
        <li>ARIA labels and descriptions for form feedback.</li>
        <li>Validation summaries when fields need attention.</li>
      </ul>
    </Section>
  );
}
