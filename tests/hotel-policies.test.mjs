import assert from "node:assert/strict"
import fs from "node:fs"
import test from "node:test"

const policies = JSON.parse(fs.readFileSync(new URL("../lib/hotel-policies.json", import.meta.url), "utf8"))

test("all four supplied policies have complete EN/RU/KA versions", () => {
  assert.equal(Object.keys(policies).length, 4)
  for (const [slug, translations] of Object.entries(policies)) {
    assert.deepEqual(Object.keys(translations), ["en", "ru", "ka"])
    for (const policy of Object.values(translations)) {
      assert.ok(policy.title)
      const expected = slug === "accommodation-payment-information" ? 17 : slug === "cancellation-refund-policy" ? 7 : 10
      assert.equal(policy.paragraphs.length, expected)
      const text = policy.paragraphs.join(" ")
      assert.ok(text.includes("404774749"))
      assert.ok(text.includes("tbilisicapsulehotel@gmail.com"))
      assert.ok(text.includes("+995 591 11 93 63"))
      assert.doesNotMatch(text, /\[(insert date|указать дату|მიუთითეთ თარიღი)\]/)
    }
  }
})
