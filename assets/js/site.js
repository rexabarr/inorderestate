const CONFIG = {
  PHONE: "(000) 000-0000",
  EMAIL: "info@inorderestate.com",
  WEBHOOK_URL: "https://hook.us1.make.com/dwx16lhy53ikb5w11fp2l2b8lru0dpie",
  PAY_LINK: "",
  QUOTE_URL: "", // for the owner's future pricing system: POST the quote, expects {price} or {price_low, price_high}
};
const TEL = "tel:+1" + CONFIG.PHONE.replace(/\D/g, "");

const post = (url, body) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body });
const money = (n) => "$" + Number(n).toLocaleString("en-US");

// Multi-step forms: without JS every step shows and the form still works.
document.querySelectorAll("form[data-steps]").forEach((form) => {
  const steps = [...form.querySelectorAll("fieldset.step")];
  const submit = form.querySelector("button[type=submit]");
  const progress = document.createElement("p");
  progress.className = "form-progress";
  const back = Object.assign(document.createElement("button"), { type: "button", className: "btn btn-secondary", textContent: "Back" });
  const next = Object.assign(document.createElement("button"), { type: "button", className: "btn next", textContent: "Continue" });
  submit.before(back, next);
  form.prepend(progress);
  form.classList.add("is-stepped");
  let current = 0;

  const show = (n, focus) => {
    current = n;
    steps.forEach((s, k) => { s.hidden = k !== n; });
    progress.textContent = `Step ${n + 1} of ${steps.length}`;
    back.hidden = n === 0;
    next.hidden = n === steps.length - 1;
    submit.hidden = n !== steps.length - 1;
    if (!focus) return;
    const legend = steps[n].querySelector("legend");
    legend.tabIndex = -1;
    progress.scrollIntoView({ block: "start" });
    legend.focus({ preventScroll: true });
  };
  const advance = () => {
    const bad = [...steps[current].elements].find((f) => !f.checkValidity());
    if (bad) return bad.reportValidity();
    show(current + 1, true);
  };

  next.addEventListener("click", advance);
  back.addEventListener("click", () => show(current - 1, true));
  // Enter on an earlier step means Continue, not submit. Registered before the submit handler below.
  form.addEventListener("submit", (e) => {
    if (current < steps.length - 1) { e.preventDefault(); e.stopImmediatePropagation(); advance(); }
  });
  show(0, false);
});

document.querySelectorAll("form[data-source]").forEach((form) => {
  const button = form.querySelector("button[type=submit]");
  const status = form.querySelector(".status");

  const done = (text, link) => {
    [...form.children].forEach((c) => { if (c !== status) c.hidden = true; });
    status.classList.remove("error");
    status.textContent = text;
    if (link) {
      const a = Object.assign(document.createElement("a"), { className: "btn", href: link.href, textContent: link.label });
      if (link.blank) Object.assign(a, { target: "_blank", rel: "noopener" });
      status.append(document.createElement("br"), a);
    }
    status.tabIndex = -1;
    status.focus();
  };

  const succeed = async (body) => {
    if (form.id === "quote-form" && CONFIG.QUOTE_URL && body) {
      try {
        const q = await (await post(CONFIG.QUOTE_URL, body)).json();
        const price = q.price != null ? money(q.price) : q.price_low != null && q.price_high != null ? `${money(q.price_low)} to ${money(q.price_high)}` : "";
        if (price) return done(`Your estimated price: ${price}`, { href: TEL, label: "Call to schedule" });
      } catch {} // pricing is optional; the request already reached us
    }
    if ("pay" in form.dataset) {
      return CONFIG.PAY_LINK
        ? done("Thank you. Next step: pay $99 securely.", { href: CONFIG.PAY_LINK, label: "Pay $99 securely", blank: true })
        : done("Thank you. We'll email you a secure link to pay $99, then mail your kit.");
    }
    done(form.dataset.success || "Thank you. We received your request and will be in touch soon.");
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const data = Object.fromEntries(new FormData(form));
    if (data.website) return succeed(null); // honeypot filled: pretend success, send nothing
    delete data.website;

    button.disabled = true;
    status.classList.remove("error");
    status.textContent = "Sending...";
    const body = JSON.stringify({ source: form.dataset.source, page: location.pathname, submitted_at: new Date().toISOString(), ...data });
    try {
      if (!CONFIG.WEBHOOK_URL) throw new Error("no webhook");
      if (!(await post(CONFIG.WEBHOOK_URL, body)).ok) throw new Error("bad response");
      await succeed(body);
    } catch {
      status.classList.add("error");
      status.textContent = `Sorry, your request did not go through. Please call us at ${CONFIG.PHONE}.`;
      button.disabled = false;
    }
  });
});
