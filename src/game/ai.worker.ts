import { chooseMove } from "./search";
import type { State } from "./engine";
self.onmessage = (
  event: MessageEvent<{ state: State; difficulty: "easy" | "medium" }>,
) => {
  try {
    self.postMessage({
      ok: true,
      ...chooseMove(event.data.state, event.data.difficulty),
    });
  } catch {
    self.postMessage({ ok: false });
  }
};
