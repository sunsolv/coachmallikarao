import { useEffect, useMemo, useState, type ReactNode } from "react";

const url = import.meta.env.AMPLIFY_BACKEND_URL;
const key = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

type Row = { id: number; created_at: string; replied_at: string | null } & Record<string, unknown>;
type Table = "contact_messages" | "inneredge_applications" | "speak_registrations";

const forms: { table: Table; title: string; name: string; about: (r: Row) => string; labels: Record<string, string> }[] = [
  { table: "contact_messages", title: "Messages", name: "name", about: (r) => String(r.topic), labels: { topic: "About", email: "Email", phone: "Phone", company: "Company", role: "Role", size: "Team size", message: "Message" } },
  {
    table: "inneredge_applications", title: "InnerEdge™", name: "full_name", about: (r) => String(r.location),
    labels: { email: "Email", mobile: "Mobile", contact_by: "Best way to reach", location: "Location", profile_url: "Profile", role: "Role", experience: "Experience", revenue: "Revenue", about: "About", goal: "Goal", tried_so_far: "Tried so far", urgency: "Urgency", readiness: "Readiness", timeline: "Timeline", notes: "Notes" },
  },
  { table: "speak_registrations", title: "Speak with Impact™", name: "full_name", about: () => "Registration", labels: { whatsapp: "WhatsApp", purpose: "Purpose", ratings: "Self-assessment", payment: "Payment", agreement: "Agreement" } },
];

let made: Promise<any> | undefined;
const backend = () => (made ??= import("@aws-amplifygen3/backend-client-js").then(({ createClient }) => createClient<any>(url, key)));

const when = (d: string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const field = "mt-1 block w-full rounded-lg border border-deep/30 bg-white px-3.5 py-2.5 text-ink";
const button = "cursor-pointer rounded-lg bg-ember-dark px-5 py-2.5 font-semibold text-white transition-colors hover:bg-[#a9470b] disabled:opacity-60";
const quiet = "cursor-pointer rounded-lg border border-deep/40 bg-white px-4 py-2 font-medium text-deep transition-colors hover:border-deep hover:bg-sage disabled:opacity-60";

function Box({ title, children }: { title: string; children: ReactNode }) {
  return <main className="mx-auto max-w-md px-5 py-16"><div className="rounded-xl bg-white p-7 shadow-soft"><h1 className="text-2xl text-heading">{title}</h1>{children}</div></main>;
}

function SignIn({ done }: { done: () => void }) {
  // The link in a "reset your password" email comes back here with a token.
  const [token, setToken] = useState(() => new URLSearchParams(location.search).get("token"));
  const [forgot, setForgot] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (e: { preventDefault(): void; currentTarget: HTMLFormElement }) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "").trim(), password = String(data.get("password") ?? "");
    setBusy(true); setNote("");
    const { auth } = await backend();
    const reach = "The server cannot be reached. Please try again in a minute.";
    if (token) {
      const { error } = await auth.resetPassword({ token, newPassword: password });
      if (error) setNote(error.status === 0 ? reach : error.code === "PASSWORD_TOO_SHORT" ? "Please choose a longer password." : "This link no longer works. Ask for a new one.");
      else { history.replaceState(null, "", location.pathname); setToken(null); setNote("Your password is saved. You can sign in now."); }
    } else if (forgot) {
      const { error } = await auth.requestPasswordReset({ email, redirectTo: location.origin + location.pathname });
      // The same words whether or not the address is known, so nobody can find out who has an account.
      setNote(error?.status === 0 ? reach : "If this address has an account, an email with a link is on its way.");
    } else {
      const { error } = await auth.signIn.email({ email, password });
      if (!error) return done();
      setNote(error.status === 0 || error.status >= 500 ? reach : error.status === 429 ? "Too many tries. Please wait a minute." : "The email or password is not right.");
    }
    setBusy(false);
  };

  return (
    <Box title={token ? "Choose a password" : forgot ? "Reset your password" : "Form answers"}>
      <form onSubmit={send} className="mt-5 space-y-4">
        {!token && <label className="block">Email<input name="email" type="email" autoComplete="username" required className={field} /></label>}
        {!forgot && <label className="block">{token ? "New password" : "Password"}<input key={token ? "new" : "old"} name="password" type="password" autoComplete={token ? "new-password" : "current-password"} minLength={token ? 12 : undefined} required className={field} /></label>}
        <p role="status" className={note ? "text-heading" : "sr-only"}>{note}</p>
        <button disabled={busy} className={button}>{token ? "Save password" : forgot ? "Send the link" : "Sign in"}</button>
        {!token && <button type="button" onClick={() => { setForgot(!forgot); setNote(""); }} className="ml-4 cursor-pointer text-deep underline underline-offset-4">{forgot ? "Back to sign in" : "Forgot password?"}</button>}
      </form>
    </Box>
  );
}

function Value({ name, value }: { name: string; value: unknown }) {
  const text = String(value);
  if (name === "ratings" && Array.isArray(value)) {
    const sum = value.reduce((a: number, b: number) => a + b, 0);
    return <>{sum} of {value.length * 5}<span className="mt-1 block text-sm text-body">{value.map((v, i) => `${i + 1}: ${v}`).join("  ·  ")}</span></>;
  }
  const href = name === "email" ? `mailto:${text}` : name === "phone" || name === "mobile" || name === "whatsapp" ? `tel:${text.replace(/[^+\d]/g, "")}` : name === "profile_url" && /^https?:\/\//i.test(text) ? text : "";
  return href ? <a href={href} target={name === "profile_url" ? "_blank" : undefined} rel="noopener noreferrer" className="break-all text-deep underline underline-offset-4">{text}</a> : <span className="whitespace-pre-wrap break-words">{text}</span>;
}

function Desk({ email, leave }: { email: string; leave: () => void }) {
  const [rows, setRows] = useState<Record<Table, Row[]> | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "closed" | "failed">("loading");
  const [at, setAt] = useState(0);
  const [find, setFind] = useState("");
  const [open, setOpen] = useState(true);
  const [note, setNote] = useState("");

  const load = async () => {
    setState("loading");
    const db = await backend();
    const me = await db.from("admins").select("user_id");
    if (me.error) return setState("failed");
    if (!me.data.length) return setState("closed");
    const found = await Promise.all(forms.map((f) => db.from(f.table).select("*").order("created_at", { ascending: false }).limit(1000)));
    if (found.some((r) => r.error)) return setState("failed");
    setRows(Object.fromEntries(forms.map((f, i) => [f.table, found[i].data])) as Record<Table, Row[]>);
    setState("ready");
  };
  useEffect(() => { load().catch(() => setState("failed")); }, []);

  const form = forms[at];
  const shown = useMemo(() => (rows?.[form.table] ?? []).filter((r) => (!open || !r.replied_at) && Object.values(r).join(" ").toLowerCase().includes(find.trim().toLowerCase())), [rows, at, find, open]);

  const mark = async (row: Row) => {
    setNote("");
    const replied_at = row.replied_at ? null : new Date().toISOString();
    const { data, error } = await (await backend()).from(form.table).update({ replied_at }).eq("id", row.id).select("id");
    if (error || !data?.length) return setNote("This could not be saved. Please try again.");
    setRows((all) => all && { ...all, [form.table]: all[form.table].map((r) => (r.id === row.id ? { ...r, replied_at } : r)) });
    setNote(replied_at ? "Marked as replied." : "Moved back to waiting.");
  };

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl text-heading">Form answers</h1>
        <p className="flex flex-wrap items-center gap-3 text-sm"><span className="break-all">{email}</span><button type="button" onClick={leave} className={quiet}>Sign out</button></p>
      </header>
      {state === "loading" && <p role="status" className="mt-8">Loading…</p>}
      {state === "closed" && <p role="status" className="mt-8">This account may not read the answers. Please ask Sunsolv to add it.</p>}
      {state === "failed" && <div className="mt-8"><p role="alert">The answers could not be loaded.</p><button type="button" onClick={() => load().catch(() => setState("failed"))} className={`mt-3 ${quiet}`}>Try again</button></div>}
      {state === "ready" && rows && (
        <>
          <nav aria-label="Forms" className="mt-6 flex flex-wrap gap-2">
            {forms.map((f, i) => {
              const waiting = rows[f.table].filter((r) => !r.replied_at).length;
              return <button type="button" key={f.table} aria-pressed={i === at} onClick={() => { setAt(i); setNote(""); }} className={`cursor-pointer rounded-lg px-4 py-2.5 font-medium transition-colors ${i === at ? "bg-deep text-white" : "bg-white text-deep hover:bg-sage"}`}>{f.title} <span className="ml-1 font-normal">{waiting} waiting</span></button>;
            })}
          </nav>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
            <label className="min-w-60 flex-1"><span className="sr-only">Search</span><input type="search" value={find} onInput={(e) => setFind(e.currentTarget.value)} placeholder="Search a name, email or word" className={field} /></label>
            <label className="flex cursor-pointer items-center gap-2"><input type="checkbox" checked={open} onChange={() => setOpen(!open)} className="size-5 accent-[#105d55]" />Only those waiting for a reply</label>
          </div>
          <p role="status" className="mt-4 min-h-6 text-sm">{note || `${shown.length} shown${rows[form.table].length === 1000 ? " (the newest 1000 are loaded)" : ""}`}</p>
          <ul className="mt-2 space-y-3">
            {shown.map((r) => (
              <li key={`${form.table}-${r.id}`} className="rounded-xl bg-white shadow-soft">
                <details className="group">
                  <summary className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-4">
                    <span className="font-semibold text-heading">{String(r[form.name])}</span><span className="text-body">{form.about(r)}</span>
                    <span className="ml-auto text-sm">{when(r.created_at)}{r.replied_at && <span className="ml-3 rounded-full bg-sage px-3 py-1 text-deep">Replied</span>}<span aria-hidden="true" className="ml-3 inline-block text-ember-dark transition-transform group-open:rotate-90">→</span></span>
                  </summary>
                  <div className="border-t border-deep/10 px-5 py-4">
                    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[11rem_1fr]">
                      {Object.entries(form.labels).filter(([k]) => r[k] != null).map(([k, label]) => <div key={k} className="contents"><dt className="text-body">{label}</dt><dd className="max-sm:-mt-2"><Value name={k} value={r[k]} /></dd></div>)}
                    </dl>
                    <button type="button" onClick={() => mark(r)} className={`mt-5 ${r.replied_at ? quiet : button}`}>{r.replied_at ? "Move back to waiting" : "Mark as replied"}</button>
                  </div>
                </details>
              </li>
            ))}
            {!shown.length && <li className="rounded-xl bg-white px-5 py-8 text-center">{find ? "Nothing matches your search." : open ? "Nobody is waiting for a reply." : "No answers yet."}</li>}
          </ul>
        </>
      )}
    </main>
  );
}

export default function Answers() {
  const [email, setEmail] = useState<string | null | undefined>(undefined);
  const check = async () => {
    const { data } = await (await backend()).auth.getSession();
    setEmail(data?.session?.user ? data.session.user.email ?? "Signed in" : null);
  };
  useEffect(() => { if (url && key) check().catch(() => setEmail(null)); }, []);
  if (!url || !key) return <Box title="Form answers"><p className="mt-4">This copy of the website is not connected to the database, so there are no answers to show.</p></Box>;
  if (email === undefined) return <Box title="Form answers"><p role="status" className="mt-4">Checking sign-in…</p></Box>;
  if (email === null) return <SignIn done={check} />;
  return <Desk email={email} leave={async () => { await (await backend()).auth.signOut(); setEmail(null); }} />;
}
