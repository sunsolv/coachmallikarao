import { useEffect, useState } from "react";

// False until the form's script is running. Submit buttons stay off until then; otherwise the
// browser would submit the form itself and put the visitor's details in the page address.
export function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
