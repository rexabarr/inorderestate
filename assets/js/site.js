const CONFIG = { PHONE: "(000) 000-0000", EMAIL: "info@inorderestate.com", WEBHOOK_URL: "https://hook.us1.make.com/dwx16lhy53ikb5w11fp2l2b8lru0dpie" };

document.querySelectorAll("form[data-source]").forEach((form) => {
  const button = form.querySelector("button[type=submit]");
  const status = form.querySelector(".status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) return form.reportValidity();

    const success = () => {
      [...form.children].forEach((c) => { if (c !== status) c.hidden = true; });
      status.classList.remove("error");
      status.textContent = form.dataset.success || "Thank you. We received your request and will call you within one business day.";
    };

    const data = Object.fromEntries(new FormData(form));
    if (data.website) return success(); // honeypot filled: pretend success, send nothing
    delete data.website;

    button.disabled = true;
    status.classList.remove("error");
    status.textContent = "Sending...";
    try {
      if (!CONFIG.WEBHOOK_URL) throw new Error("no webhook");
      const res = await fetch(CONFIG.WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: form.dataset.source, page: location.pathname, submitted_at: new Date().toISOString(), ...data }),
      });
      if (!res.ok) throw new Error("bad response");
      success();
    } catch {
      status.classList.add("error");
      status.textContent = "Sorry, your request did not go through. Please call us at " + CONFIG.PHONE + " and we will take it from there.";
      button.disabled = false;
    }
  });
});
