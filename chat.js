// Kunden-Chat auf der Webseite – nutzt dieselbe KI wie der WhatsApp-Bot
(function () {
  const verlauf = [];
  const html = `
    <button id="chat-knopf" aria-label="Chat öffnen">💬 Fragen? Chatten Sie mit uns</button>
    <div id="chat-fenster" hidden>
      <div class="chat-kopf"><span>💬 Flintrops Service-Chat</span><button id="chat-zu" aria-label="Schließen">✕</button></div>
      <div id="chat-nachrichten"></div>
      <form id="chat-form"><input id="chat-eingabe" autocomplete="off" placeholder="Ihre Frage …" maxlength="1000"><button>Senden</button></form>
      <div class="chat-hinweis">Antworten kommen von einem KI-Assistenten. Kieran meldet sich persönlich mit dem Angebot.</div>
    </div>`;
  document.body.insertAdjacentHTML("beforeend", html);
  const $ = (id) => document.getElementById(id);
  const fenster = $("chat-fenster"), liste = $("chat-nachrichten"), eingabe = $("chat-eingabe");

  function zeige(rolle, text) {
    const d = document.createElement("div");
    d.className = "chat-blase " + rolle;
    d.textContent = text;
    liste.appendChild(d);
    liste.scrollTop = liste.scrollHeight;
    return d;
  }

  $("chat-knopf").onclick = () => {
    fenster.hidden = false; $("chat-knopf").hidden = true; eingabe.focus();
    if (!liste.children.length) zeige("bot", "Hallo! 👋 Wie kann ich Ihnen helfen? Schreiben Sie einfach, was gemacht werden soll – z. B. Streichen, Umzug oder Gartenarbeit.");
  };
  $("chat-zu").onclick = () => { fenster.hidden = true; $("chat-knopf").hidden = false; };

  $("chat-form").onsubmit = async (e) => {
    e.preventDefault();
    const text = eingabe.value.trim();
    if (!text) return;
    eingabe.value = "";
    zeige("kunde", text);
    verlauf.push({ rolle: "kunde", text });
    const warte = zeige("bot laedt", "schreibt …");
    eingabe.disabled = true;
    try {
      const r = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ verlauf }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.fehler || r.status);
      warte.remove();
      zeige("bot", d.antwort);
      verlauf.push({ rolle: "bot", text: d.antwort });
    } catch (err) {
      warte.remove();
      zeige("bot", "Der Chat ist gerade nicht erreichbar. Bitte schreiben Sie uns per WhatsApp oder E-Mail.");
    }
    eingabe.disabled = false; eingabe.focus();
  };
})();
