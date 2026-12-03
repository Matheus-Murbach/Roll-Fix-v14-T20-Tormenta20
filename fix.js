Hooks.once("ready", () => {
  if (ChatMessage.applyMode._patched) return;
  const original = ChatMessage.applyMode;
  const map = { roll: "public", publicroll: "public", gmroll: "gm", blindroll: "blind", selfroll: "self" };
  ChatMessage.applyMode = function (data, mode) {
    const m = map[mode] ?? mode;
    if (!CONFIG.ChatMessage.modes[m]) {
      console.warn("t20-v14-fix | modo inválido recebido:", mode);
      return original.call(this, data, "public");
    }
    return original.call(this, data, m);
  };
  ChatMessage.applyMode._patched = true;
});
