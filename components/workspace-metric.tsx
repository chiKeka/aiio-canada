/** A shared readout for comparable figures in decision tools. */
export function WorkspaceMetric({
  label,
  value,
  emphasized = false,
}: {
  label: string;
  value: string;
  emphasized?: boolean;
}) {
  return (
    <dl
      className={`min-w-0 border-y px-2 py-3 sm:px-3 ${emphasized ? 'border-brand/40 bg-brand-soft' : 'border-line bg-transparent'}`}
    >
      <dt className="text-xs leading-5 text-subtle">{label}</dt>
      <dd
        className={`mt-2 break-words font-[Georgia,serif] text-[30px] font-normal tracking-tight tabular-nums ${emphasized ? 'text-brand' : 'text-ink'}`}
      >
        {value}
      </dd>
    </dl>
  );
}
