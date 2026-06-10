export function AmbientBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="ambient-orb ambient-orb-teal" />
      <div className="ambient-orb ambient-orb-warm" />
      <div className="ambient-orb ambient-orb-cream" />
    </div>
  );
}
