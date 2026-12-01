/**
 * A visible "fill me in" block. Every placeholder says what belongs there, so the
 * page doubles as a template. Delete the <Placeholder> and drop the real thing in.
 */
export function Placeholder({
  label,
  hint,
  ratio,
  className = '',
}: {
  label: string;
  hint?: string;
  ratio?: string;
  className?: string;
}) {
  return (
    <div className={`placeholder ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      <strong>{label}</strong>
      {hint && <span>{hint}</span>}
    </div>
  );
}
