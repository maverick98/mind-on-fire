"use strict";

(() => {
  const get = id => document.getElementById(id);
  const endpoint = "/api/study-account";
  const form = get("account-form");
  const status = get("account-status");
  const name = get("account-name");
  const password = get("account-password");
  const recovery = get("account-recovery-input");
  const submit = get("account-submit");
  const mode = {
    login: { title: "Sign in", password: "Password" },
    register: { title: "Create a local account", button: "Register", password: "Choose a password" },
    reset: { title: "Reset your password", button: "Reset password", password: "New password" }
  };
  let action = "login";
  const starting = new URLSearchParams(location.search).get("start") === "1";
  const landing = "/index.html" + (starting && location.hash ? location.hash : "#home");
  get("account-continue").href = landing;

  function choose(next, focus = true) {
    action = next;
    const settings = mode[next];
    get("account-form-title").textContent = settings.title;
    get("account-password-label").textContent = settings.password;
    password.autocomplete = next === "login" ? "current-password" : "new-password";
    password.value = recovery.value = "";
    get("account-recovery-field").hidden = !(recovery.required = next === "reset");
    get("show-login").hidden = next === "login";
    get("show-register").hidden = next !== "login";
    get("show-reset").hidden = next !== "login";
    submit.textContent = settings.button || settings.title;
    if (focus) name.focus();
  }

  function show(username, recoveryCode) {
    get("account-options").hidden = Boolean(username);
    get("account-active").hidden = !username || Boolean(recoveryCode);
    get("account-recovery").hidden = !recoveryCode;
    get("account-user").textContent = username ? "Signed in as " + username : "";
    const career = get("account-career");
    career.textContent = "Add your LinkedIn résumé and goal";
    if (username) void fetch("/api/career-profile?status=1").then(async response => {
      if (response.ok && (await response.json()).hasProfile && get("account-user").textContent === "Signed in as " + username) {
        career.textContent = "Open your career study plan";
      }
    }).catch(() => {});
    get("account-recovery-code").textContent = recoveryCode || "";
  }

  function notifyAccountChange() {
    try { localStorage.setItem("mind-on-fire.auth-change", crypto.randomUUID()); } catch {}
  }

  async function request(data) {
    const response = await fetch(endpoint, data ? {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    } : { cache: "no-store" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Account request failed.");
    return result;
  }

  for (const [id, next] of [["show-login", "login"], ["show-register", "register"], ["show-reset", "reset"]]) {
    get(id).onclick = () => {
      status.textContent = "";
      choose(next);
    };
  }
  form.onsubmit = async event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    submit.disabled = true;
    status.textContent = "Working…";
    try {
      const account = await request({ ...values, action });
      form.reset();
      show(account.username, account.recoveryCode);
      notifyAccountChange();
      status.textContent = action === "reset" ? "Password reset. Previous sign-ins have ended." : "Signed in.";
      if (account.recoveryCode) get("account-recovery-done").focus();
      else if (starting) location.replace(landing);
      else get("account-continue").focus();
    } catch (error) { status.textContent = error.message; }
    finally { submit.disabled = false; }
  };
  get("account-recovery-done").onclick = () => {
    get("account-recovery-code").textContent = "";
    get("account-recovery").hidden = true;
    if (starting) location.replace(landing);
    else {
      get("account-active").hidden = false;
      get("account-continue").focus();
    }
  };
  get("account-logout").onclick = async event => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await request({ action: "logout" });
      notifyAccountChange();
      status.textContent = "Signed out. Your study history is saved.";
      show("");
      choose("login");
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  };

  void request().then(account => {
    show(account.username);
    status.textContent = "";
    if (!account.username) choose("login", false);
  }).catch(error => { status.textContent = error.message; });
})();
