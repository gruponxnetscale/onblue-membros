(function () {
  var AP = window.AP || {};
  var B = document.body;
  var TOTAL = parseInt(B.getAttribute("data-total") || "6", 10);

  var PFX = AP.UID ? AP.UID.slice(0, 8) + ":" : "";
  function get(k, d) { try { var v = localStorage.getItem(PFX + k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(PFX + k, v); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- acesso (visual; vira real quando houver login) ---------- */
  var NIVEIS = {
    basico:   { bump: false, avancado: false, downsell: false },
    bonus:    { bump: true,  avancado: false, downsell: false },
    completo: { bump: true,  avancado: true,  downsell: true }
  };
  var q = (location.search.match(/[?&]acesso=(\w+)/) || [])[1];
  if (q && NIVEIS[q]) set("ap_nivel", q);
  var nivel = get("ap_nivel", "");
  var acesso = AP.ACESSO_REAL || NIVEIS[nivel] || AP.ACESSO_PADRAO || NIVEIS.completo;

  function permitido(req) {
    return req.split(",").some(function (r) { return !!acesso[r.trim()]; });
  }
  $$("[data-req]").forEach(function (el) {
    var ok = permitido(el.getAttribute("data-req"));
    if (el.hasAttribute("data-lock")) { el.classList.toggle("show", !ok); return; }
    if (el.classList.contains("lcard")) { el.classList.toggle("locked", !ok); return; }
    if (!ok) el.style.display = "none";
  });

  /* ---------- progresso ---------- */
  var feitas = [];
  try { feitas = JSON.parse(get("ap_feitas", "[]")); } catch (e) { feitas = []; }
  function salvarFeitas() { set("ap_feitas", JSON.stringify(feitas)); }
  function pintar() {
    var n = feitas.filter(function (s) { return /^aula-/.test(s); }).length;
    $$(".js-num").forEach(function (e) { e.textContent = n + " de " + TOTAL + " aulas"; });
    $$(".js-bar").forEach(function (e) { e.style.width = Math.round((n / TOTAL) * 100) + "%"; });
    $$("[data-aula]").forEach(function (e) {
      var done = feitas.indexOf(e.getAttribute("data-aula")) > -1;
      e.classList.toggle("done", done);
      var b = $(".btn-s", e);
      if (b) b.innerHTML = (done ? "Revisar aula" : (b.getAttribute("data-start") || "Começar aula")) + " <b>→</b>";
    });
  }
  pintar();

  var btn = $("#concluir");
  if (btn) {
    var id = btn.getAttribute("data-aula-id");
    function estado() {
      var on = feitas.indexOf(id) > -1;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "Aula concluída ✓" : "Marcar aula como concluída";
    }
    estado();
    btn.addEventListener("click", function () {
      var i = feitas.indexOf(id);
      if (i > -1) feitas.splice(i, 1); else feitas.push(id);
      salvarFeitas(); estado(); pintar();
      toast(i > -1 ? "Aula desmarcada." : "Aula concluída. Bom trabalho!");
    });
  }

  /* ---------- caixas de conferência ---------- */
  $$("input[type=checkbox][data-k]").forEach(function (c) {
    var k = "ap_ck_" + c.getAttribute("data-k");
    c.checked = get(k, "0") === "1";
    c.addEventListener("change", function () { set(k, c.checked ? "1" : "0"); });
  });

  /* ---------- copiar código ---------- */
  $$(".copy").forEach(function (b) {
    b.addEventListener("click", function () {
      var pre = $("pre", b.parentNode);
      var t = pre ? pre.innerText : "";
      function ok() { b.classList.add("ok"); b.textContent = "Copiado"; setTimeout(function () { b.classList.remove("ok"); b.textContent = "Copiar"; }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fallback);
      else fallback();
      function fallback() {
        var ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); ok(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  /* ---------- barra de leitura ---------- */
  var rp = $("#rp");
  if (rp) {
    var tick = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      rp.style.width = (max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0) + "%";
    };
    window.addEventListener("scroll", tick, { passive: true });
    tick();
  }

  /* ---------- suporte, sair, toast ---------- */
  var tEl = $("#toast"), tT;
  function toast(msg) {
    if (!tEl) return;
    tEl.textContent = msg; tEl.classList.add("on");
    clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove("on"); }, 2200);
  }
  $$(".js-sup").forEach(function (e) { if (AP.SUPORTE_INSTAGRAM) e.textContent = AP.SUPORTE_INSTAGRAM; });
  $$(".js-sup-wrap").forEach(function (e) { if (AP.SUPORTE_INSTAGRAM) e.hidden = false; });
  $$(".js-sair").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (AP.sair) AP.sair(); else toast("O botão Sair funciona quando o login estiver ligado.");
    });
  });

  /* ---------- prévia de acesso ---------- */
  if (AP.PREVIEW && !AP.ACESSO_REAL) {
    var p = document.createElement("div");
    p.className = "preview";
    p.innerHTML = '<span>Prévia como:</span>' +
      '<button data-n="basico">Só o curso</button><button data-n="bonus">+ Bônus</button><button data-n="completo">Completo</button>';
    document.body.appendChild(p);
    var atual = nivel || "completo";
    $$("button", p).forEach(function (b) {
      if (b.getAttribute("data-n") === atual) b.classList.add("on");
      b.addEventListener("click", function () { set("ap_nivel", b.getAttribute("data-n")); location.search = ""; location.reload(); });
    });
  }
})();
