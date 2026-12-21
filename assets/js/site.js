const CONFIG = {
  PHONE: "(000) 000-0000",
  EMAIL: "info@inorderestate.com",
  WEBHOOK_URL: "https://hook.us1.make.com/dwx16lhy53ikb5w11fp2l2b8lru0dpie",
  PAY_LINK: "",        // checkout link for the $874 Last Forever plan
  MEMBER_PAY_LINK: "", // checkout link for the $100 member price
};

// Member groups (churches, community centers). Key = the code in their link, /g/<code>/.
// To add a group: add a line here, then copy /g/example/ to /g/<code>/ and change data-org on its <body>.
const ORGS = {
  example: "Example Community Church",
};
const PLANS = {
  public: { price: "$874", product: "last-forever" },
  member: { price: "$100", product: "member-kit" },
};

const post = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
// localStorage can throw (private mode, blocked storage); the site must still work without it.
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};
const el = (tag, props) => Object.assign(document.createElement(tag), props);

// A member link (/g/<code>/ or ?org=<code>) is remembered on this device, so the member price
// follows them to the will builder. shortcut: anyone who learns a code can use it; add a
// member code check if that becomes a problem.
const orgCode = (() => {
  const fromPage = document.body.dataset.org || new URLSearchParams(location.search).get("org");
  if (fromPage && ORGS[fromPage]) store.set("ioe-org", fromPage);
  const saved = store.get("ioe-org");
  return saved && ORGS[saved] ? saved : null;
})();
const plan = orgCode ? PLANS.member : PLANS.public;
document.querySelectorAll("[data-org-name]").forEach((n) => { if (orgCode) n.textContent = ORGS[orgCode]; });
document.querySelectorAll("[data-price]").forEach((n) => { n.textContent = plan.price; });
document.querySelectorAll("[data-org-link]").forEach((n) => { if (orgCode) n.textContent = `${location.host}/g/${orgCode}/`; });
document.querySelectorAll("[data-member-only]").forEach((n) => { n.hidden = !orgCode; });
document.querySelectorAll("[data-public-only]").forEach((n) => { n.hidden = !!orgCode; });

// Text size control. The saved size is applied before paint by the inline script in each page's head.
document.querySelectorAll(".text-size").forEach((group) => {
  const buttons = [...group.querySelectorAll("button[data-size]")];
  const mark = () => {
    const now = document.documentElement.style.fontSize || "100%";
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.size === now)));
  };
  buttons.forEach((b) => b.addEventListener("click", () => {
    const size = b.dataset.size === "100%" ? "" : b.dataset.size;
    document.documentElement.style.fontSize = size;
    size ? store.set("ioe-text-size", size) : store.del("ioe-text-size");
    mark();
  }));
  mark();
  group.hidden = false;
});

document.querySelectorAll("[data-print]").forEach((b) => {
  b.hidden = false;
  b.addEventListener("click", () => window.print());
});

// Inline errors: one message per .field or .group, linked to its inputs with aria-describedby.
let errId = 0;
const describe = (f, id, on) => {
  const ids = new Set((f.getAttribute("aria-describedby") || "").split(" ").filter(Boolean));
  on ? ids.add(id) : ids.delete(id);
  ids.size ? f.setAttribute("aria-describedby", [...ids].join(" ")) : f.removeAttribute("aria-describedby");
};
const validate = (fields) => {
  const boxes = new Map();
  fields.filter((f) => f.willValidate).forEach((f) => {
    const box = f.closest(".field, .group, .blank");
    if (box) boxes.set(box, [...(boxes.get(box) || []), f]);
  });
  let first = null;
  boxes.forEach((list, box) => {
    const bad = list.find((f) => !f.checkValidity());
    let err = box.querySelector(":scope > .field-error");
    if (!bad) {
      if (err) { list.forEach((f) => describe(f, err.id, false)); err.remove(); }
      list.forEach((f) => f.removeAttribute("aria-invalid"));
      return;
    }
    if (!err) box.append(err = el(box.tagName === "SPAN" ? "span" : "p", { className: "field-error", id: "err-" + ++errId }));
    err.textContent = bad.validationMessage;
    list.forEach((f) => { f.setAttribute("aria-invalid", "true"); describe(f, err.id, true); });
    first = first || bad;
  });
  return first;
};
document.addEventListener("input", (e) => {
  const box = e.target.closest?.(".field, .group, .blank");
  if (box && box.querySelector(":scope > .field-error")) validate([...box.querySelectorAll("input, select, textarea")]);
});
document.addEventListener("change", (e) => {
  const box = e.target.closest?.(".field, .group, .blank");
  if (box && box.querySelector(":scope > .field-error")) validate([...box.querySelectorAll("input, select, textarea")]);
});

// Save progress on this device only, and restore it on reload.
document.querySelectorAll("form[data-save]").forEach((form) => {
  const key = form.dataset.save;
  const fields = () => [...form.elements].filter((f) => f.name && f.name !== "website" && !f.hasAttribute("data-nosave"));
  try {
    const saved = JSON.parse(store.get(key) || "{}");
    fields().forEach((f) => {
      if (!(f.name in saved)) return;
      if (f.type === "radio") f.checked = saved[f.name] === f.value;
      else if (f.type === "checkbox") f.checked = !!saved[f.name];
      else f.value = saved[f.name];
    });
  } catch {} // unreadable saved data: start fresh
  const save = () => {
    const o = {};
    fields().forEach((f) => {
      if (f.type === "radio") { if (f.checked) o[f.name] = f.value; }
      else o[f.name] = f.type === "checkbox" ? f.checked : f.value;
    });
    store.set(key, JSON.stringify(o));
  };
  form.addEventListener("input", save);
  form.addEventListener("change", save);
  const tools = form.querySelector(".form-tools");
  if (tools) tools.hidden = false;
  form.querySelector("[data-clear]")?.addEventListener("click", () => {
    if (!confirm("Clear all your answers from this device? This cannot be undone.")) return;
    store.del(key);
    form.reset();
    form.querySelectorAll("[data-repeat]").forEach((b) => b.refreshRows?.());
    form.querySelectorAll(".sentence").forEach((b) => b.restart?.());
    form.goTo?.(0);
  });
});

// Repeating rows (gifts): show the first few, plus any already filled; "Add another" reveals the next.
document.querySelectorAll("[data-repeat]").forEach((box) => {
  const rows = [...box.querySelectorAll("[data-row]")];
  const add = box.querySelector("[data-add-row]");
  const min = Number(box.dataset.repeat) || 1;
  const filled = (r) => [...r.querySelectorAll("input, textarea")].some((f) => f.value.trim());
  box.refreshRows = () => {
    const last = rows.reduce((m, r, i) => (filled(r) ? i : m), min - 1);
    rows.forEach((r, i) => { r.hidden = i > last; });
    add.hidden = last >= rows.length - 1;
  };
  add.addEventListener("click", () => {
    const r = rows.find((x) => x.hidden);
    r.hidden = false;
    r.querySelector("input, textarea").focus();
    add.hidden = !rows.some((x) => x.hidden);
  });
  box.refreshRows();
});

// A Global Privacy Control signal from the browser means "do not share": the privacy policy promises it.
if (navigator.globalPrivacyControl) document.querySelectorAll("#share_consent").forEach((box) => {
  box.checked = false;
  box.disabled = true;
  box.closest(".field").append(el("p", { className: "hint", textContent: "Your browser's privacy setting is on, so we will not share your information." }));
});

// Fill-in-the-sentence forms. Every blank is in the HTML and visible; JS hides the later ones on load,
// so a failed script still leaves a working form. Revealing never re-hides anything.
const sizer = el("span", { className: "blank-sizer" });
sizer.setAttribute("aria-hidden", "true");
document.body.append(sizer);
const fit = (f) => {
  if (f.tagName === "TEXTAREA" || !f.offsetParent) return;
  const cs = getComputedStyle(f);
  sizer.style.font = cs.font;
  sizer.style.letterSpacing = cs.letterSpacing;
  sizer.textContent = (f.tagName === "SELECT" ? f.selectedOptions[0]?.text : f.value) || f.placeholder || "";
  const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + (f.tagName === "SELECT" ? 28 : 0);
  const max = f.closest(".sentence").clientWidth;
  f.style.width = `${Math.min(sizer.offsetWidth + pad + 5, max)}px`;
};
const fitAll = () => document.querySelectorAll(".sentence input, .sentence select").forEach(fit);
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".sentence[data-reveal]").forEach((box) => {
  const parts = [...box.querySelectorAll(":scope > .blank")];
  const field = (p) => p.querySelector("input, select, textarea");
  let upto;
  const typeIn = (p) => {
    const w = p.querySelector(".words");
    if (!w || reduceMotion) return;
    const words = (w.dataset.text ??= w.textContent).split(" ");
    w.textContent = "";
    words.forEach((word, i) => setTimeout(() => { w.textContent = words.slice(0, i + 1).join(" "); }, i * 70));
  };
  const show = (i, focus) => {
    if (!parts[i]) return;
    if (i > upto) {
      for (let k = upto + 1; k <= i; k++) { parts[k].hidden = false; fit(field(parts[k])); }
      typeIn(parts[i]);
      upto = i;
    }
    if (focus) field(parts[i]).focus();
  };
  box.restart = () => {
    // Show everything up to the first blank after the last answered one (saved answers come back visible).
    const last = parts.reduce((m, p, i) => (field(p).value.trim() ? i : m), -1);
    upto = reduceMotion ? parts.length - 1 : Math.min(last + 1, parts.length - 1);
    parts.forEach((p, i) => { p.hidden = i > upto; });
  };
  box.revealAll = () => show(parts.length - 1, false);
  parts.forEach((p, i) => {
    const f = field(p);
    f.addEventListener("keydown", (e) => {
      if (i === parts.length - 1) return; // last blank: Enter continues the form, Tab moves on as usual
      if ((e.key === "Enter" && f.tagName !== "TEXTAREA") || (e.key === "Tab" && !e.shiftKey && i === upto)) {
        e.preventDefault();
        show(i + 1, true);
      }
    });
    if (f.tagName === "SELECT") f.addEventListener("change", () => show(i + 1, true));
    f.addEventListener("blur", () => show(i + 1, false)); // never steals focus from wherever the visitor went
    if (!f.required && f.tagName !== "SELECT") {
      const hint = f.placeholder;
      const mark = (e) => {
        if (e.type === "blur") f.dataset.touched = "1";
        f.placeholder = !f.value.trim() && f.dataset.touched ? "None" : hint;
        if (f.tagName !== "TEXTAREA") fit(f);
      };
      f.addEventListener("blur", mark);
      f.addEventListener("input", mark);
    }
  });
  box.restart();
});
document.addEventListener("input", (e) => { if (e.target.closest?.(".sentence")) fit(e.target); });
addEventListener("resize", fitAll);
document.fonts?.ready.then(fitAll);
document.querySelectorAll(".text-size button").forEach((b) => b.addEventListener("click", fitAll));
fitAll();

// Multi-step forms: without JS every step shows and the form still works.
const labelText = (f) => {
  if (f.getAttribute("aria-label")) return f.getAttribute("aria-label");
  const src = f.type === "radio" ? f.closest("fieldset").querySelector("legend") : f.labels && f.labels[0];
  if (!src) return f.name;
  const c = src.cloneNode(true);
  c.querySelectorAll(".req, .hint, .visually-hidden").forEach((x) => x.remove());
  const text = c.textContent.replace(/\s+/g, " ").trim();
  const legend = f.closest("[data-row]")?.querySelector("legend");
  return legend ? `${legend.textContent.trim()}: ${text}` : text;
};
document.querySelectorAll("form[data-steps]").forEach((form) => {
  const steps = [...form.querySelectorAll("fieldset.step")];
  const submit = form.querySelector("button[type=submit]");
  const review = form.querySelector("[data-review]");
  const progress = el("p", { className: "form-progress" });
  const back = el("button", { type: "button", className: "btn btn-secondary", textContent: "Back" });
  const next = el("button", { type: "button", className: "btn next", textContent: "Continue" });
  submit.before(back, next);
  form.prepend(progress);
  form.classList.add("is-stepped");
  let current = 0;

  const renderReview = () => {
    review.replaceChildren();
    steps.slice(0, -1).forEach((step, i) => {
      const title = step.querySelector("legend").textContent.trim();
      const dl = el("dl");
      const seen = new Set();
      [...step.elements].forEach((f) => {
        if (!f.name || f.name === "website" || f.closest(".hp") || seen.has(f.name)) return;
        const row = f.closest("[data-row]");
        if (row && (row.hidden || ![...row.querySelectorAll("input")].some((x) => x.value.trim()))) return;
        if (f.type === "checkbox" && f.hasAttribute("data-nosave")) return;
        let value;
        if (f.type === "radio") {
          seen.add(f.name);
          const on = form.querySelector(`input[name="${f.name}"]:checked`);
          value = on ? on.labels[0].textContent.trim() : "";
        } else if (f.type === "checkbox") value = f.checked ? "Yes" : "No";
        else if (f.tagName === "SELECT") value = f.value ? f.selectedOptions[0].text : "";
        else value = f.value.trim();
        dl.append(el("dt", { textContent: labelText(f) }), el("dd", { textContent: value || "None" }));
      });
      const edit = el("button", { type: "button", className: "btn btn-secondary btn-small" });
      edit.append("Edit", el("span", { className: "visually-hidden", textContent: ` ${title}` }));
      edit.addEventListener("click", () => show(i, true));
      const head = el("div", { className: "review-head" });
      head.append(el("h3", { textContent: title }), edit);
      const sec = el("section", { className: "review-step" });
      sec.append(head, dl);
      review.append(sec);
    });
  };

  const show = (n, focus) => {
    current = n;
    steps.forEach((s, k) => { s.hidden = k !== n; });
    progress.textContent = `Step ${n + 1} of ${steps.length}`;
    back.hidden = n === 0;
    next.hidden = n === steps.length - 1;
    submit.hidden = n !== steps.length - 1;
    if (review && steps[n].contains(review)) renderReview();
    fitAll(); // blanks on a hidden step could not be measured
    if (!focus) return;
    const legend = steps[n].querySelector("legend");
    legend.tabIndex = -1;
    progress.scrollIntoView({ block: "start" });
    legend.focus({ preventScroll: true });
  };
  const advance = () => {
    steps[current].querySelectorAll(".sentence").forEach((b) => b.revealAll?.());
    const bad = validate([...steps[current].elements]);
    if (bad) return bad.focus();
    show(current + 1, true);
  };

  form.goTo = (n) => show(n, true);
  form.stepOf = (f) => steps.indexOf(f.closest("fieldset.step"));
  next.addEventListener("click", advance);
  back.addEventListener("click", () => show(current - 1, true));
  // Enter on an earlier step means Continue, not submit. Registered before the submit handler below.
  form.addEventListener("submit", (e) => {
    if (current < steps.length - 1) { e.preventDefault(); e.stopImmediatePropagation(); advance(); }
  });
  show(0, false);
});

// Voice input: one shared recognizer; buttons appear only where the browser supports it.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (Recognition) {
  const live = el("p", { className: "visually-hidden" });
  live.setAttribute("role", "status");
  document.body.append(live);
  let rec = null;
  let active = null;
  const reset = () => { if (active) active.setAttribute("aria-pressed", "false"); active = null; rec = null; };
  document.querySelectorAll("form[data-voice]").forEach((form) => {
    form.querySelectorAll("textarea, input[type=text]:not([inputmode])").forEach((field) => {
      if (field.closest(".hp") || (field.closest(".sentence") && field.tagName !== "TEXTAREA")) return;
      const name = field.getAttribute("aria-label") || field.labels[0]?.textContent.trim();
      if (!name) return;
      const btn = el("button", { type: "button", className: "mic", textContent: "Speak your answer" });
      btn.setAttribute("aria-pressed", "false");
      btn.append(el("span", { className: "visually-hidden", textContent: `: ${name}` }));
      field.after(btn);
      btn.addEventListener("click", () => {
        if (active === btn) { rec.stop(); return; }
        if (rec) rec.abort();
        reset();
        const me = rec = new Recognition();
        rec.lang = "en-US";
        rec.continuous = true;
        rec.interimResults = false;
        active = btn;
        btn.setAttribute("aria-pressed", "true");
        live.textContent = "Listening. Speak now, then press the button again to stop.";
        rec.onresult = (e) => {
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (!e.results[i].isFinal) continue;
            const said = e.results[i][0].transcript.trim();
            field.value = field.value.trim() ? `${field.value.trimEnd()} ${said}` : said;
            field.dispatchEvent(new Event("input", { bubbles: true }));
          }
        };
        rec.onerror = (e) => {
          live.textContent = e.error === "not-allowed" || e.error === "service-not-allowed"
            ? "Microphone access is blocked. You can type your answer instead."
            : "Sorry, we could not hear that. Please try again or type your answer.";
        };
        rec.onend = () => {
          if (rec !== me) return;
          if (live.textContent.startsWith("Listening")) live.textContent = "Stopped listening. Please check the words in the box.";
          reset();
        };
        try { rec.start(); } catch { reset(); }
      });
    });
  });
}

document.querySelectorAll("form[data-source]").forEach((form) => {
  const button = form.querySelector("button[type=submit]");
  const status = form.querySelector(".status");
  form.noValidate = true; // our inline errors replace the browser bubbles; without JS the browser validates

  const done = (text, link) => {
    [...form.children].forEach((c) => { if (c !== status) c.hidden = true; });
    status.classList.remove("error");
    status.textContent = text;
    if (link) {
      const a = el("a", { className: "btn", href: link.href, textContent: link.label });
      if (link.blank) Object.assign(a, { target: "_blank", rel: "noopener" });
      status.append(document.createElement("br"), a);
    }
    status.tabIndex = -1;
    status.focus();
  };

  const succeed = (data) => {
    if (form.dataset.save) store.del(form.dataset.save);
    if ("pay" in form.dataset) {
      const link = orgCode ? CONFIG.MEMBER_PAY_LINK : CONFIG.PAY_LINK;
      return link
        ? done(`Thank you. Next step: pay ${plan.price} securely.`, { href: link, label: `Pay ${plan.price} securely`, blank: true })
        : done(`Thank you. We'll email you a secure link to pay ${plan.price}, then send your will to print.`);
    }
    done(form.dataset.success || "Thank you. We received your request and will be in touch soon.");
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const bad = validate([...form.elements]);
    if (bad) {
      if (form.goTo && bad.closest("fieldset.step").hidden) form.goTo(form.stepOf(bad));
      bad.closest(".sentence")?.revealAll?.();
      bad.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    // Bot checks: honeypot filled, or sent within 3 seconds of load. Pretend success, send nothing.
    if (data.website || performance.now() < 3000) return succeed(null);
    delete data.website;
    if ("answers" in form.dataset) {
      // Will content fields (a_*) travel as one JSON string; the Make pipeline maps the top-level names.
      const answers = {};
      Object.keys(data).filter((k) => k.startsWith("a_")).forEach((k) => {
        const v = data[k].trim();
        if (v || !k.startsWith("a_gift_")) answers[k.slice(2)] = v || "None";
        delete data[k];
      });
      data.answers = JSON.stringify(answers);
    }
    if (form.elements.share_consent) data.share_consent = form.elements.share_consent.checked && !navigator.globalPrivacyControl ? "yes" : "no";
    if ("pay" in form.dataset) data.product = orgCode ? `${plan.product}:${orgCode}` : plan.product;

    button.disabled = true;
    status.classList.remove("error");
    status.textContent = "Sending...";
    const body = JSON.stringify({ source: form.dataset.source, page: location.pathname, submitted_at: new Date().toISOString(), ...data });
    try {
      if (!CONFIG.WEBHOOK_URL) throw new Error("no webhook");
      if (!(await post(CONFIG.WEBHOOK_URL, body)).ok) throw new Error("bad response");
      succeed(data);
    } catch {
      status.classList.add("error");
      status.textContent = `Sorry, your request did not go through. Please call us at ${CONFIG.PHONE}.` +
        (form.dataset.save ? " Your answers are still saved on this device." : "");
      button.disabled = false;
    }
  });
});
