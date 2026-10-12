/* MAGERANTE - Guide « Comment ça marche »
   Profils : Visiteur, Propriétaire, Gérant, Admin (visible seulement dans le panneau admin).
   Contenu public : aucun mot de passe, aucune clé, aucune donnée privée. */
(function () {
  "use strict";
  if (window.__mgGuideLoaded) return;
  window.__mgGuideLoaded = true;

  var isAdminPage = /(^|\/)(admin|dashboard)\.html$/i.test(location.pathname);

  var PROFILES = [
    {
      id: "visiteur",
      label: "Visiteur",
      intro: "Vous n'avez pas besoin de compte pour essayer MAGERANTE.",
      steps: [
        "Ouvrez le menu ☰ puis « Facture » pour préparer une addition.",
        "Ajoutez les articles et les quantités : le total se calcule tout seul.",
        "« Historique » retrouve les factures déjà faites.",
        "« Mode d'emploi » (📖) explique chaque écran en détail.",
        "Pour gérer votre bar au quotidien, choisissez « Connexion propriétaire »."
      ]
    },
    {
      id: "proprietaire",
      label: "Propriétaire",
      intro: "Le propriétaire gère l'établissement et son équipe.",
      steps: [
        "Connectez-vous avec « Connexion propriétaire » dans le menu ☰.",
        "« Renommer mon établissement » met à jour le nom affiché sur les factures.",
        "« Inventaire » sert à suivre le stock et les mouvements.",
        "Invitez vos gérants pour qu'ils puissent encaisser et clôturer la journée.",
        "« Tableau de bord » montre les ventes et l'activité de l'établissement.",
        "« Devenir Gérant-Propriétaire » permet de tenir aussi la caisse vous-même."
      ]
    },
    {
      id: "gerant",
      label: "Gérant",
      intro: "Le gérant tient la caisse et le stock au quotidien.",
      steps: [
        "Connectez-vous avec « Connexion gérant » dans le menu ☰.",
        "Enregistrez les ventes avec « Facture ».",
        "Consultez les factures passées dans « Historique ».",
        "Mettez le stock à jour dans « Inventaire ».",
        "En fin de journée, faites la clôture pour figer les ventes du jour."
      ]
    },
    {
      id: "admin",
      label: "Admin",
      adminOnly: true,
      intro: "Le panneau admin sert à superviser l'ensemble de la plateforme.",
      steps: [
        "Suivez les établissements inscrits et leur activité.",
        "Vérifiez les abonnements et les accès.",
        "Utilisez les graphiques pour repérer les tendances.",
        "Pensez à ne jamais partager vos accès admin."
      ]
    }
  ];

  var profiles = PROFILES.filter(function (p) { return !p.adminOnly || isAdminPage; });
  var current = isAdminPage ? "admin" : "visiteur";

  var css =
    ".mgg-bubble{position:fixed;right:14px;bottom:84px;z-index:99998;max-width:220px;padding:10px 14px;" +
    "border-radius:14px 14px 4px 14px;background:#1f2937;color:#fff;font:600 14px/1.3 system-ui,sans-serif;" +
    "box-shadow:0 6px 18px rgba(0,0,0,.28);cursor:pointer;opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s}" +
    ".mgg-bubble.on{opacity:1;transform:none}" +
    ".mgg-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}" +
    ".mgg-ov[hidden]{display:none}" +
    ".mgg-panel{width:100%;max-width:520px;max-height:86vh;overflow:auto;background:#fff;color:#111827;" +
    "border-radius:18px 18px 0 0;padding:18px 18px 26px;font:15px/1.5 system-ui,sans-serif}" +
    ".mgg-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}" +
    ".mgg-head h2{margin:0;font-size:18px}" +
    ".mgg-x{border:0;background:#eef0f3;border-radius:50%;width:34px;height:34px;font-size:18px;cursor:pointer}" +
    ".mgg-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}" +
    ".mgg-tab{border:1px solid #d1d5db;background:#fff;border-radius:999px;padding:6px 14px;font:600 14px system-ui,sans-serif;cursor:pointer;color:#374151}" +
    ".mgg-tab[aria-selected=true]{background:#1f2937;border-color:#1f2937;color:#fff}" +
    ".mgg-intro{margin:0 0 10px;font-weight:600}" +
    ".mgg-list{margin:0;padding-left:20px}.mgg-list li{margin:0 0 8px}" +
    ".mgg-x:focus-visible,.mgg-tab:focus-visible{outline:3px solid #2563eb;outline-offset:2px}" +
    "@media (prefers-reduced-motion:reduce){.mgg-bubble{transition:none}}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var overlay = document.createElement("div");
  overlay.className = "mgg-ov";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Comment ça marche");
  overlay.innerHTML =
    '<div class="mgg-panel"><div class="mgg-head"><h2>Comment ça marche ?</h2>' +
    '<button type="button" class="mgg-x" aria-label="Fermer">✕</button></div>' +
    '<div class="mgg-tabs" role="tablist"></div><div class="mgg-body"></div></div>';
  document.body.appendChild(overlay);

  var tabsEl = overlay.querySelector(".mgg-tabs");
  var bodyEl = overlay.querySelector(".mgg-body");

  function render() {
    tabsEl.innerHTML = "";
    profiles.forEach(function (p) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mgg-tab";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", p.id === current ? "true" : "false");
      b.textContent = p.label;
      b.addEventListener("click", function () { current = p.id; render(); });
      tabsEl.appendChild(b);
    });
    var p = profiles.filter(function (x) { return x.id === current; })[0] || profiles[0];
    var html = '<p class="mgg-intro"></p><ul class="mgg-list"></ul>';
    bodyEl.innerHTML = html;
    bodyEl.querySelector(".mgg-intro").textContent = p.intro;
    var ul = bodyEl.querySelector(".mgg-list");
    p.steps.forEach(function (s) {
      var li = document.createElement("li");
      li.textContent = s;
      ul.appendChild(li);
    });
  }

  function open() {
    removeBubble();
    render();
    overlay.hidden = false;
    var x = overlay.querySelector(".mgg-x");
    if (x) x.focus();
  }
  function close() { overlay.hidden = true; }

  overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
  overlay.querySelector(".mgg-x").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !overlay.hidden) close(); });

  /* Ligne du menu ☰ : juste après « Renommer mon établissement » */
  function addMenuLine() {
    if (document.getElementById("menuGuideCommentCaMarche")) return true;
    var ref = document.getElementById("menuRenameEstablishment");
    var li = ref && ref.closest("li");
    if (!li || !li.parentNode) return false;
    var item = document.createElement("li");
    var btn = document.createElement("button");
    btn.className = ref.className;
    btn.id = "menuGuideCommentCaMarche";
    btn.type = "button";
    btn.textContent = "❓ Comment ça marche";
    btn.addEventListener("click", function () {
      var menu = document.getElementById("sideMenu");
      if (menu) menu.hidden = true;
      open();
    });
    item.appendChild(btn);
    li.parentNode.insertBefore(item, li.nextSibling);
    return true;
  }

  /* Bulle d'invitation : apparaît après 5 s puis disparaît seule */
  var bubble = null;
  function removeBubble() {
    if (bubble && bubble.parentNode) bubble.parentNode.removeChild(bubble);
    bubble = null;
  }
  function showBubble() {
    bubble = document.createElement("div");
    bubble.className = "mgg-bubble";
    bubble.textContent = "❓ Comment ça marche ?";
    bubble.addEventListener("click", open);
    document.body.appendChild(bubble);
    requestAnimationFrame(function () { if (bubble) bubble.classList.add("on"); });
    setTimeout(function () {
      if (!bubble) return;
      bubble.classList.remove("on");
      setTimeout(removeBubble, 400);
    }, 7000);
  }

  function init() {
    if (!addMenuLine()) {
      var tries = 0;
      var t = setInterval(function () {
        if (addMenuLine() || ++tries > 20) clearInterval(t);
      }, 500);
    }
    setTimeout(showBubble, 5000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
