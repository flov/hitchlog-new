import { describe, expect, it } from "vitest";

import { parseYoutubeId } from "./youtube";

describe("parseYoutubeId", () => {
  it.each([
    ["dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s", "dQw4w9WgXcQ"],
    ["https://youtu.be/dQw4w9WgXcQ?si=abc", "dQw4w9WgXcQ"],
    ["youtube.com/shorts/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
    ["https://m.youtube.com/embed/dQw4w9WgXcQ", "dQw4w9WgXcQ"],
  ])("parses %s", (input, id) => {
    expect(parseYoutubeId(input)).toBe(id);
  });

  it.each(["", "hello", "https://vimeo.com/123456", "https://youtube.com/watch?v=short"])("rejects %s", (input) => {
    expect(parseYoutubeId(input)).toBeNull();
  });
});
