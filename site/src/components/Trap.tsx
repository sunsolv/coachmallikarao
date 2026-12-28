import { trap } from "@/data/submit";

// Catches simple bots; hidden from people, keyboards and screen readers.
export default function Trap() {
  return <div aria-hidden="true" className="hidden"><input name={trap} tabIndex={-1} autoComplete="off" /></div>;
}
