// Shared by the forms.
// Browsers accept an address without an ending (name@company); this asks for one, as the script that saves the answers does.
export const emailPattern = "[^@\\s]+@[^@\\s]+\\.[^@\\s]+";
export const field = "peer mt-2 w-full rounded-md border border-deep/30 bg-white px-3.5 py-2.5 text-base text-heading transition hover:border-deep/60 focus:border-deep focus:outline-none focus:ring-4 focus:ring-deep/15 user-invalid:border-red-700 user-invalid:ring-red-700/10";
export const label = "block text-base font-medium leading-snug text-heading text-pretty";
const error = "mt-1.5 hidden text-sm text-red-700 peer-user-invalid:block";
const pill = "relative flex min-h-11 cursor-pointer items-center gap-3 border border-deep/30 bg-white px-5 py-2 text-base leading-snug text-heading transition hover:border-deep has-[:checked]:border-deep has-[:checked]:bg-deep has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ember";

export function Text({ name, title, type = "text", autoComplete, pattern = type === "email" ? emailPattern : undefined, hint }: { name: string; title: string; type?: string; autoComplete?: string; pattern?: string; hint: string }) {
  return (
    <div>
      <label htmlFor={`a-${name}`} className={label}>{title}</label>
      {/* The key gives each field a box of its own, so it never inherits the rules of another, such as the number pattern of a phone field. */}
      <input key={`${name}-${type}`} id={`a-${name}`} name={name} type={type} autoComplete={autoComplete} {...(pattern && { pattern })} maxLength={type === "email" ? 254 : 200} required className={field} />
      <p className={error}>{hint}</p>
    </div>
  );
}

export function Long({ name, title, note, optional }: { name: string; title: string; note?: string; optional?: boolean }) {
  return (
    <div className="sm:col-span-2">
      <label htmlFor={`a-${name}`} className={label}>{title}</label>
      {note && <p id={`a-${name}-note`} className="mt-1.5 text-sm leading-relaxed">{note}</p>}
      <textarea id={`a-${name}`} name={name} rows={3} maxLength={5000} required={!optional} aria-describedby={note && `a-${name}-note`} className={field} />
      <p className={error}>Please answer this question.</p>
    </div>
  );
}

export function Choice({ name, title, options, stacked }: { name: string; title: string; options: string[]; stacked?: boolean }) {
  return (
    <fieldset className="sm:col-span-2">
      <legend className={label}>{title}</legend>
      <div className={`mt-3 flex gap-2.5 ${stacked ? "flex-col" : "flex-wrap"}`}>
        {options.map((o) => (
          <label key={o} className={`${pill} ${stacked ? "rounded-md py-3" : "rounded-full"}`}>
            <input type="radio" name={name} value={o} required className="sr-only" />
            {o}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
