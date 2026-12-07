import assert from "node:assert/strict";
import { test } from "node:test";
import { descriptionContent, descriptionImageKey, descriptionImageUrl, descriptionLink } from "../lib/products/description.ts";

test("existing plain descriptions retain literal characters and line breaks in the editor", () => {
  const content = descriptionContent("Pressure < 5 & > 1\nSecond line");
  assert.equal(content.content[0].content[0].text, "Pressure < 5 & > 1");
  assert.equal(content.content[1].content[0].text, "Second line");
  assert.equal(descriptionContent(null).content[0].type, "paragraph");
  assert.equal(descriptionContent("<h2>Details</h2><p><strong>Meter</strong></p>"), "<h2>Details</h2><p><strong>Meter</strong></p>");
});

test("description images use durable storage references rather than signed URLs", () => {
  const key = "products/images/00000000-0000-4000-8000-000000000001.png";
  assert.equal(descriptionImageKey(key), key);
  assert.equal(descriptionImageKey(descriptionImageUrl(key)), key);
  for (const source of ["https://example.com/image.png?signature=expired", "data:image/png;base64,abc", "products/documents/00000000-0000-4000-8000-000000000001.pdf", "javascript:alert(1)"]) {
    assert.equal(descriptionImageKey(source), null);
  }
});

test("editor links allow web, email and telephone links and reject executable protocols", () => {
  assert.equal(descriptionLink("example.com/path"), "https://example.com/path");
  assert.equal(descriptionLink("mailto:admin@example.com"), "mailto:admin@example.com");
  assert.equal(descriptionLink("tel:+911234567890"), "tel:+911234567890");
  for (const link of ["javascript:alert(1)", "data:text/html,test", "vbscript:test", "file:///etc/passwd", ""]) assert.equal(descriptionLink(link), null);
});
