const MOD = "t20-v14-fix";
const SOCKET = `module.${MOD}`;
const released = new Set();
const isStream = () => location.pathname.endsWith("/stream");

function revealMessage(id) {
  released.add(id);
  const els = document.querySelectorAll(`.chat-message[data-message-id="${id}"]`);
  els.forEach((el) => el.classList.remove("obsds-hold"));
  if (els.length) {
    try { ui.chat?.scrollBottom?.(); } catch (e) { /* ignora */ }
  }
}

Hooks.once("init", () => {
  game.settings.register(MOD, "fallbackMs", {
    name: "Tempo máximo de espera no /stream (ms)",
    hint: "Se o aviso do Dice So Nice não chegar, a mensagem aparece depois deste tempo.",
    scope: "world",
    config: true,
    type: Number,
    default: 8000,
  });
});

Hooks.once("ready", () => {
  if (isStream()) {
    // /stream: segura mensagens com rolagem até o /game avisar que a animação acabou
    game.socket.on(SOCKET, (data) => {
      if (data?.type === "release" && data.messageId) revealMessage(data.messageId);
    });

    Hooks.on("renderChatMessageHTML", (message, html) => {
      if (!message?.rolls?.length) return;
      if (released.has(message.id)) return;
      if (Date.now() - (message.timestamp ?? 0) > 15000) return; // mensagens antigas não seguram
      html.classList.add("obsds-hold");
      setTimeout(() => revealMessage(message.id), game.settings.get(MOD, "fallbackMs"));
    });
  } else {
    // /game (ou qualquer cliente que anima): avisa quando a animação termina
    const isObsClient = typeof window.obsstudio !== "undefined" || game.user?.name === "-OBS";
    if (!isObsClient) return;
    Hooks.on("diceSoNiceRollComplete", (messageId) => {
      game.socket.emit(SOCKET, { type: "release", messageId });
    });
  }
});
