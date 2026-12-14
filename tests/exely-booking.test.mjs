import assert from "node:assert/strict"
import test from "node:test"
import { runInNewContext } from "node:vm"

import {
  EXELY_CONTEXT,
  batumiRoomTypes,
  getBatumiBookingHref,
  getExelyBootstrapScript,
  getExelyPreloadScript,
  isExelySearchFormReady,
} from "../lib/exely-booking.ts"

test("search form is ready only when both date controls are present", () => {
  const documentWith = (...selectors) => ({
    querySelector(selector) { return selectors.includes(selector) ? {} : null },
  })
  assert.equal(isExelySearchFormReady(null), false)
  assert.equal(isExelySearchFormReady(documentWith()), false)
  assert.equal(isExelySearchFormReady(documentWith(".sfl-arrival-date-control")), false)
  assert.equal(isExelySearchFormReady(documentWith(".sfl-arrival-date-control", ".sfl-departure-date-control")), true)
})

function loaderEnvironment(language, script = getExelyBootstrapScript(language), search = "", pathname = "/") {
  const scripts = []
  const links = []
  const head = {
    appendChild(element) { (element.tagName === "LINK" ? links : scripts).push(element) },
    removeChild(script) { scripts.splice(scripts.indexOf(script), 1) },
  }
  const document = {
    getElementsByTagName() { return [head] },
    getElementById(id) { return [...links, ...scripts].find((element) => element.id === id) },
    createElement(tag) { return { tagName: tag.toUpperCase() } },
  }
  const window = { document, location: { search, pathname } }
  runInNewContext(script, { window, URLSearchParams })
  return { window, scripts, links }
}

test("legal pages do not load booking scripts even when returning to Batumi", () => {
  const { scripts, links } = loaderEnvironment("ru", getExelyPreloadScript(), "?city=batumi", "/happy-lounge/legal/privacy-policy/ru/")
  assert.equal(scripts.length, 0)
  assert.equal(links.length, 0)
})

for (const search of ["", "?city=tbilisi&lang=ru", "?city=other"]) {
  test(`early loader does not contact Exely on a non-Batumi page: ${search}`, () => {
    const { window, scripts, links } = loaderEnvironment("ru", getExelyPreloadScript(), search)
    assert.equal(scripts.length, 0)
    assert.equal(links.length, 0)
    assert.equal(window.bookingengine, undefined)
  })
}

test("Batumi preloads the runtime before the search form is mounted", () => {
  const { window, scripts, links } = loaderEnvironment("ru", getExelyPreloadScript(), "?city=batumi&lang=ru")
  assert.equal(scripts.length, 1)
  assert.equal(scripts[0].src, "https://ge-ibe.hopenapi.com/integration/loader.js")
  assert.equal(scripts[0].async, true)
  assert.equal(scripts[0].fetchPriority, "high")
  assert.deepEqual(JSON.parse(JSON.stringify(window.bookingengine.integration.__cq)), [])
  assert.deepEqual(links.filter(({ rel }) => rel === "preconnect").map(({ href }) => href), [
    "https://ge-ibe.hopenapi.com", "https://cdn.behopenapi.com",
  ])
  const preload = links.find(({ rel }) => rel === "preload")
  assert.equal(preload.href, scripts[0].src)
  assert.equal(preload.as, "script")
  assert.equal(preload.fetchPriority, "high")
})

for (const loaded of [false, true]) {
  test(`warmup and form mounting share one loader when loaded=${loaded}`, () => {
    const { window, scripts, links } = loaderEnvironment("ka", getExelyPreloadScript(), "?city=batumi&lang=ka")
    window.bookingengine.integration.loaded = loaded
    runInNewContext(getExelyPreloadScript(), { window, URLSearchParams })
    runInNewContext(getExelyBootstrapScript("ka"), { window })
    assert.equal(scripts.length, 1)
    assert.equal(links.length, 5)
    assert.deepEqual(JSON.parse(JSON.stringify(window.bookingengine.integration.__cq)), [
      ["setContext", EXELY_CONTEXT, "ka"],
      ["embed", "search-form", { container: "be-search-form" }],
    ])
  })
}

for (const language of ["en", "ru", "ka"]) {
  test(`bootstrap sets the supplied Batumi context and ${language} locale`, () => {
    const { window, scripts } = loaderEnvironment(language)
    assert.deepEqual(JSON.parse(JSON.stringify(window.bookingengine.integration.__cq)), [
      ["setContext", EXELY_CONTEXT, language],
      ["embed", "search-form", { container: "be-search-form" }],
    ])
    assert.equal(scripts.length, 1)
    assert.equal(scripts[0].src, "https://ge-ibe.hopenapi.com/integration/loader.js")
    assert.equal(scripts[0].async, true)
  })

  test(`booking link keeps Batumi and ${language}, without a room filter`, () => {
    const params = new URLSearchParams(getBatumiBookingHref(language).slice(1))
    assert.equal(params.get("city"), "batumi")
    assert.equal(params.get("lang"), language)
    assert.equal(params.get("be-booking-open"), "true")
    assert.equal(params.has("room-type"), false)
  })
}

test("loader tries all three supplied hosts in order", () => {
  const { scripts } = loaderEnvironment("ru")
  scripts[0].onerror()
  assert.equal(scripts[0].src, "https://ibe.hopenapi.com/integration/loader.js")
  scripts[0].onerror()
  assert.equal(scripts[0].src, "https://ibe.behopenapi.com/integration/loader.js")
  scripts[0].onerror()
  assert.equal(scripts.length, 0)
})

test("successful loader does not start a fallback or duplicate loader", () => {
  const { window, scripts } = loaderEnvironment("en")
  window.bookingengine.integration.loaded = true
  scripts[0].onload()
  runInNewContext(getExelyBootstrapScript("en"), { window })
  assert.equal(scripts.length, 1)
})

test("room links use the IDs supplied by Exely", () => {
  assert.deepEqual(batumiRoomTypes.map(({ id }) => id), ["5081198", "5081199", "5081200"])
  for (const room of batumiRoomTypes) {
    const params = new URLSearchParams(getBatumiBookingHref("ru", room.id).slice(1))
    assert.equal(params.get("room-type"), room.id)
    assert.equal(params.get("city"), "batumi")
  }
})
