(function () {
  function cardOf(node) {
    return node.closest("[data-card]");
  }
  function message(card) {
    return card.getAttribute("data-share").replace(/\\n/g, "\n");
  }
  function urlOf(card) {
    return card.getAttribute("data-url") || location.href;
  }
  function mark(button, label) {
    var old = button.textContent;
    button.textContent = label;
    window.setTimeout(function () { button.textContent = old; }, 1600);
  }
  function copyText(value) {
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(value);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      var ok = document.execCommand("copy");
      area.remove();
      if (ok) resolve();
      else reject();
    });
  }
  document.addEventListener("click", function (event) {
    var copy = event.target.closest("[data-copy]");
    var send = event.target.closest("[data-send]");
    if (!copy && !send) return;
    var card = cardOf(event.target);
    if (!card) return;
    var url = urlOf(card);
    if (copy) {
      copyText(url).then(function () { mark(copy, "Copied"); }).catch(function () {
        var line = card.querySelector(".share-url");
        if (line) {
          var range = document.createRange();
          range.selectNodeContents(line);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
        mark(copy, "Select link");
      });
      return;
    }
    var payload = message(card) + "\n" + url;
    if (navigator.share) {
      navigator.share({ text: payload }).catch(function () {});
      return;
    }
    window.open("https://wa.me/?text=" + encodeURIComponent(payload), "_blank", "noopener");
  });
})();
