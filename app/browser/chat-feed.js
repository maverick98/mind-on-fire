"use strict";

(() => {
  const get = id => document.getElementById("chat-" + id);
  const endpoint = "/api/chat-feed";
  const status = get("status"), form = get("import-form"), file = get("file"), transcript = get("transcript");
  let opening = 0;
  const element = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });

  async function request(url, options) {
    const response = await fetch(url, options);
    const data = await response.json();
    if (response.status === 401) get("signin").hidden = false;
    if (!response.ok) throw new Error(data.error || "Chat feed is unavailable.");
    return data;
  }

  async function open(id) {
    const current = ++opening;
    try {
      const chat = await request(endpoint + "?" + new URLSearchParams({ id }));
      if (current !== opening) return;
      get("conversation").hidden = false;
      get("heading").textContent = chat.title;
      get("messages").replaceChildren(...chat.messages.map(message => {
        const item = element("li", "");
        const body = element("p", message.text);
        body.style.whiteSpace = "pre-wrap";
        body.style.overflowWrap = "anywhere";
        item.append(element("strong", (message.role === "user" ? "You" : "Assistant") + (message.day ? " · " + message.day : "")), body);
        return item;
      }));
      get("heading").focus();
    } catch (error) { if (current === opening) status.textContent = error.message; }
  }

  async function refresh() {
    const { chats, primaryOnly } = await request(endpoint);
    get("import").hidden = Boolean(primaryOnly);
    get("collection").hidden = !chats.length;
    get("list").replaceChildren(...chats.map(chat => {
      const item = element("li", "");
      const button = element("button", chat.title + " · " + chat.count + (chat.count === 1 ? " learning question" : " learning questions"));
      button.type = "button";
      button.onclick = () => void open(chat.id);
      item.append(button);
      return item;
    }));
    return chats;
  }

  form.onsubmit = async event => {
    event.preventDefault();
    const buttons = form.querySelectorAll("button");
    const share = event.submitter?.value === "share";
    for (const button of buttons) button.disabled = true;
    status.textContent = share ? "Reading the shared page…" : "Importing your transcript…";
    try {
      const selected = file.files[0];
      if (!share && selected?.size > 8 * 1024 * 1024) throw new Error("Use a chat file under 8 MB.");
      const content = share ? { share: get("share").value.trim() } :
        { transcript: selected ? await selected.text() : transcript.value };
      if (share && !content.share) throw new Error("Enter a ChatGPT shared link.");
      const result = await request(endpoint, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...content, title: get("title").value })
      });
      await refresh();
      status.textContent = result.chats + (result.chats === 1 ? " conversation imported." : " conversations imported.");
      if (share) get("share").value = "";
      else { transcript.value = ""; file.value = ""; }
      await open(result.id);
    } catch (error) { status.textContent = error.message; }
    finally { for (const button of buttons) button.disabled = false; }
  };

  void refresh().then(chats => { status.textContent = chats.length ? "" : "Connect a Codex chat or import a conversation to start."; })
    .catch(error => { status.textContent = get("signin").hidden ? error.message : ""; });
})();
