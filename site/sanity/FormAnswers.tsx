import { Badge, Box, Button, Card, Flex, Label, Stack, Text, TextInput } from "@sanity/ui";
import { useCallback, useEffect, useState } from "react";

// Shows the answers from Mallika's private Google Sheet. They are fetched when this opens and never enter Sanity, whose free plan is public.
// The address comes from sanity/.env; the key is typed in once and stays in this browser. The steps are in google/STEPS.md.
const url = process.env.SANITY_STUDIO_FORMS_URL;
const forms = [
  ["inneredge_applications", "InnerEdge™ applications"],
  ["speak_registrations", "Speak with Impact™ assessments"],
  ["contact_messages", "Contact messages"],
  ["newsletter_signups", "InnerEdge Weekly sign-ups"],
] as const;

type Cell = string | number | boolean;
type Answers = { headings: string[]; rows: Cell[][]; sheet: string };
const stored = "form-answers-key";
const day = (value: Cell) => new Date(String(value)).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });

function Entry({ headings, row }: { headings: string[]; row: Cell[] }) {
  const get = (heading: string) => row[headings.indexOf(heading)];
  const fields = headings.map((heading, i) => [heading, row[i]] as const).filter(([heading, value]) => !["Replied", "Received"].includes(heading) && value !== "");
  return (
    <Card border radius={3}>
      <details>
        <summary style={{ cursor: "pointer", padding: "1rem" }}>
          <Flex as="span" align="center" gap={3} wrap="wrap" style={{ display: "inline-flex", verticalAlign: "middle", width: "calc(100% - 1.5rem)" }}>
            <Box flex={1}><Text as="span" weight="semibold">{String(get("Name") ?? get("First name") ?? "")}</Text></Box>
            {get("Overall score") && <Badge>{String(get("Overall score"))}</Badge>}
            {get("Replied") === true && <Badge tone="positive">Replied</Badge>}
            <Text as="span" size={1} muted>{day(get("Received"))}</Text>
          </Flex>
        </summary>
        <Box padding={4} paddingTop={2}>
          <Stack gap={4}>
            {fields.map(([heading, value]) => (
              <Stack key={heading} gap={2}>
                <Label size={1} muted>{heading}</Label>
                <Text size={2} style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{heading === "Email" ? <a href={`mailto:${value}`}>{value}</a> : String(value)}</Text>
              </Stack>
            ))}
          </Stack>
        </Box>
      </details>
    </Card>
  );
}

export function FormAnswers() {
  const [key, setKey] = useState(() => localStorage.getItem(stored) ?? "");
  const [typed, setTyped] = useState("");
  const [form, setForm] = useState<string>(forms[0][0]);
  const [answers, setAnswers] = useState<Answers>();
  const [problem, setProblem] = useState("");
  const [round, setRound] = useState(0);

  const forget = useCallback((why = "") => { localStorage.removeItem(stored); setKey(""); setAnswers(undefined); setProblem(why); }, []);

  useEffect(() => {
    if (!url || !key) return;
    const stop = new AbortController();
    setAnswers(undefined);
    setProblem("");
    // Sent as plain text: Google's scripts do not answer the extra question browsers ask before sending JSON.
    fetch(url, { method: "POST", body: JSON.stringify({ view: form, key }), headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: stop.signal })
      .then((reply) => reply.json())
      .then((result) => {
        if (stop.signal.aborted) return;
        if (result.error === "wrong key") return forget("That key is not right. Please check it and try again.");
        if (!result.ok) throw new Error(result.error);
        localStorage.setItem(stored, key);
        setAnswers(result);
      })
      .catch(() => { if (!stop.signal.aborted) setProblem("The answers could not be loaded. Please check your connection and press Refresh."); });
    return () => stop.abort();
  }, [form, key, round, forget]);

  if (!url) return <Card padding={4}><Text size={1} muted>The Google Sheet is not connected yet.</Text></Card>;

  if (!key) return (
    <Card padding={4}>
      <form onSubmit={(e) => { e.preventDefault(); setKey(typed.trim()); setTyped(""); }}>
        <Stack gap={4}>
          <Text size={1} muted>Enter the admin key to read the answers. It is asked once in this browser.</Text>
          {problem && <Card padding={3} radius={2} tone="critical"><Text size={1} role="alert">{problem}</Text></Card>}
          <TextInput type="password" aria-label="Admin key" autoComplete="off" value={typed} onChange={(e) => setTyped(e.currentTarget.value)} />
          <Button type="submit" text="Show answers" tone="primary" disabled={!typed.trim()} />
        </Stack>
      </form>
    </Card>
  );

  return (
    <Card padding={4}>
      <Stack gap={4}>
        <Flex gap={2} wrap="wrap">
          {forms.map(([id, title]) => <Button key={id} mode="bleed" text={title} selected={form === id} onClick={() => setForm(id)} />)}
        </Flex>
        <Flex gap={2} align="center" wrap="wrap">
          <Box flex={1}><Text size={1} muted role="status">{answers ? (answers.rows.length ? `${answers.rows.length} shown, newest first. Press a name to read everything.` : "Nothing has been sent yet.") : problem ? "" : "Loading…"}</Text></Box>
          <Button mode="ghost" fontSize={1} padding={2} text="Refresh" onClick={() => setRound(round + 1)} />
          {answers && <Button as="a" href={answers.sheet} target="_blank" rel="noopener noreferrer" mode="ghost" fontSize={1} padding={2} text="Open in Google Sheets" />}
          <Button mode="ghost" fontSize={1} padding={2} text="Lock" onClick={() => forget()} />
        </Flex>
        {problem && <Card padding={3} radius={2} tone="critical"><Text size={1} role="alert">{problem}</Text></Card>}
        {answers?.rows.map((row, i) => <Entry key={`${form}-${answers.rows.length - i}`} headings={answers.headings} row={row} />)}
      </Stack>
    </Card>
  );
}
