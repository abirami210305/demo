let s = !1, r, i;
const l = "_zcStorefrontDomain";
function m() {
  const t = globalThis, e = t[l];
  return typeof e == "string" && e.length > 0 ? new URL(e).origin : t.location.origin;
}
async function a(t) {
  if (!t.hasAttribute("data-form-layout"))
    return;
  const e = t.dataset.formId, n = t.dataset.submissionId, o = m();
  if (!e || !n)
    return;
  let d;
  try {
    d = (await (await fetch(`${o}/forms/${e}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    })).json()).module_record;
  } catch (c) {
    console.error(c.message);
    return;
  }
  const { mount: f } = await import("./form-layout.js");
  f(t, { moduleRecord: d, formId: e, submissionId: n, storefrontRootUrl: o });
}
function g() {
  document.querySelectorAll("[data-form-layout]").forEach(a);
}
const u = new MutationObserver((t) => {
  var e;
  for (const n of t)
    if (n.type === "attributes")
      a(n.target);
    else
      for (const o of n.addedNodes)
        o.nodeType === 1 && (a(o), (e = o.querySelectorAll) == null || e.call(o, "[data-form-layout]").forEach(a));
});
function p() {
  if (s)
    return;
  const t = () => {
    g(), u.observe(document.body, {
      childList: !0,
      subtree: !0,
      attributes: !0,
      attributeFilter: ["data-form-value"]
    });
  };
  document.readyState === "loading" ? (r = () => {
    t(), r = void 0;
  }, document.addEventListener("DOMContentLoaded", r, { once: !0 })) : t(), i = () => {
    y();
  }, window.addEventListener("pagehide", i), s = !0;
}
function y() {
  u.disconnect(), r && (document.removeEventListener("DOMContentLoaded", r), r = void 0), i && (window.removeEventListener("pagehide", i), i = void 0), s = !1;
}
p();
