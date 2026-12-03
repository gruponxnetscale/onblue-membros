(function () {
  var KN = window.KN || {};
  var B = document.body;
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var CADEADO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10.5" width="16" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/></svg>';
  var OK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10" /> <path d="m16 9-5.5 5.5L8 12" /></svg>', FESTA = '<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2.015a3 3 0 01.836 3.216" /> <path d="M14.53 8.849c0-.798.37-1.596 1.755-1.596 1.126 0 1.855-.515 1.855-1.684C18.153 2.948 20.6 2 22 2" /> <path d="M15 2h.01" /> <path d="M21 16h.01" /> <path d="M22 11.764a3 3 0 00-4.246.247" /> <path d="M22 7h.01" /> <path d="M3.828 15.828 8.13 20.13" /> <path d="m5.46 11.462 7.001 7" /> <path d="M6 3h.01" /> <path d="M6.591 8.465a1 1 0 011.585-.249l7.595 7.454a1 1 0 01-.341 1.646l-12.134 4.68A1 1 0 012 20.713L6.54 8.579z" /></svg>', DOWN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3" /> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /> <path d="m7 10 5 5 5-5" /></svg>';
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* checkout com o e-mail da conta já preenchido (a liberação é feita pelo e-mail da compra) */
  function comLink(u) {
    if (!u || KN.PREENCHER_EMAIL === false || !KN.EMAIL || /[?&]email=/.test(u)) return u;
    return u + (u.indexOf("?") > -1 ? "&" : "?") + "email=" + encodeURIComponent(KN.EMAIL);
  }
  /* depois de clicar em comprar: espera o pagamento ser aprovado e libera na mesma tela */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("[data-espera]") : null;
    if (!a || a.closest("#mdl")) return;
    var chave = a.getAttribute("data-espera");
    if (KN.SIMULAR_PAGAMENTO) { e.preventDefault(); KN.SIMULAR_PAGAMENTO(chave); }
    if (!KN.aguardar || a.__espera) return; a.__espera = true;
    if (KN.aviso) KN.aviso("Quando o pagamento for aprovado, o conteúdo abre aqui.");
    KN.aguardar(chave, function () { if (KN.aviso) KN.aviso("Pagamento confirmado! Liberando…"); setTimeout(function () { location.reload(); }, 900); });
  });


  /* popup de produto/oferta: foto, resumo, valor, botão de compra e link da página completa; libera na mesma tela */
  var css0 = document.querySelector('link[href$="assets/kn.css"]');
  var BASE = css0 ? css0.getAttribute("href").replace(/assets\/kn\.css$/, "") : "";
  var mdl = null, mc = null, espera = null;
  function fechar() {
    if (espera) { espera.parar(); espera = null; }
    if (mdl) mdl.hidden = true; B.classList.remove("mdl-on");
  }
  function modal() {
    if (mdl) return;
    mdl = document.getElementById("mdl");
    if (!mdl) {
      mdl = document.createElement("div"); mdl.className = "mdl"; mdl.id = "mdl"; mdl.hidden = true;
      mdl.setAttribute("role", "dialog"); mdl.setAttribute("aria-modal", "true"); mdl.setAttribute("aria-labelledby", "mdl-t");
      mdl.innerHTML = '<div class="mdl-bg" data-fechar></div><div class="mdl-box"><button class="mdl-x" type="button" data-fechar aria-label="Fechar">×</button><div id="mdl-c"></div></div>';
      B.appendChild(mdl);
    }
    mc = document.getElementById("mdl-c");
    $$("[data-fechar]", mdl).forEach(function (x) { x.addEventListener("click", fechar); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mdl && !mdl.hidden) fechar(); });
  }
  function foto(f) { return /^(https?:)?\/\//.test(f || "") ? f : BASE + (f || ""); }
  function mostrar(d) {
    var itens = (d.itens || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
    var botao = d.url
      ? '<a class="btn-lg" id="mdl-buy" href="' + esc(d.url) + '" target="_blank" rel="noopener">' + esc(d.rotulo || "Comprar agora") + '</a>'
      : '<a class="btn-lg off" href="#" id="mdl-buy">Link em breve</a>';
    mc.innerHTML = '<img class="mdl-img" src="' + esc(foto(d.foto)) + '" alt="' + esc(d.nome) + '">' +
      '<div class="mdl-b"><span class="pc-tag">' + esc(d.selo || "Kit") + '</span><h3 id="mdl-t">' + esc(d.nome) + '</h3><p>' + esc(d.chamada) + '</p>' +
      (itens ? '<ul class="mdl-l">' + itens + '</ul>' : "") +
      '<div class="mdl-p">' + (d.de ? '<s>de ' + esc(d.de) + '</s>' : "") + '<b>' + esc(d.preco) + '</b><small>' + (d.libera === false ? 'Pagamento único. O acesso chega no seu e-mail assim que o pagamento for aprovado.' : 'Pagamento único. Libera aqui assim que o pagamento for aprovado.') + '</small></div>' +
      botao + (d.lpUrl ? '<a class="mdl-lp" href="' + esc(d.lpUrl) + '" target="_blank" rel="noopener">Ver a página completa do produto</a>' : "") + '</div>';
    mdl.hidden = false; B.classList.add("mdl-on"); mc.parentNode.scrollTop = 0;
    var b = document.getElementById("mdl-buy");
    if (d.url) b.addEventListener("click", function (e) {
      if (KN.SIMULAR_PAGAMENTO) { e.preventDefault(); KN.SIMULAR_PAGAMENTO(d.chave); }
      if (d.libera !== false) aguardando(d);
    });
  }
  function aguardando(d) {
    mc.innerHTML = '<div class="mdl-w"><div class="mdl-sp" aria-hidden="true"></div><h3>Aguardando o pagamento</h3>' +
      '<p>Conclua o pagamento na aba da Cakto. Assim que for aprovado, <b>' + esc(d.nome) + '</b> abre aqui sozinho. Com Pix costuma ser na hora.</p>' +
      '<button class="btn-lg" type="button" id="mdl-ja">Já paguei, verificar agora</button>' +
      '<button class="mdl-sec" type="button" id="mdl-v">Voltar</button></div>';
    if (espera) espera.parar();
    espera = KN.aguardar(d.chave, function () { espera = null; liberado(d); });
    document.getElementById("mdl-ja").addEventListener("click", function () { if (espera) espera.checar(); if (KN.aviso) KN.aviso("Conferindo…"); });
    document.getElementById("mdl-v").addEventListener("click", function () { if (espera) { espera.parar(); espera = null; } mostrar(d); });
  }
  function liberado(d) {
    if (d.aoLiberar) d.aoLiberar();
    mc.innerHTML = '<div class="mdl-w"><div class="mdl-ok" aria-hidden="true">' + FESTA + '</div><h3>Pagamento confirmado!</h3>' +
      '<p><b>' + esc(d.nome) + '</b> foi liberado.</p>' +
      (d.destino ? '<a class="btn-lg" href="' + esc(d.destino) + '">Abrir agora</a><button class="mdl-sec" type="button" id="mdl-f">Ficar nesta tela</button>'
                 : '<button class="btn-lg" type="button" id="mdl-f">Ver agora</button>') + '</div>';
    document.getElementById("mdl-f").addEventListener("click", function () { if (d.destino) fechar(); else location.reload(); });
  }
  KN.popup = function (d) { modal(); mostrar(d); };

  function trancado(el) {
    if (!el.getAttribute("data-lock-titulo")) { el.hidden = true; return; }
    var up = KN.comprar ? KN.comprar(el.getAttribute("data-req")) : "";
    var b = up ? '<a class="btn-lg" href="' + esc(up) + '" target="_blank" rel="noopener" data-espera="' + esc(el.getAttribute("data-req")) + '">Desbloquear agora</a>' : "";
    el.innerHTML = '<div class="lockbox">' + CADEADO + '<div><b>' + esc(el.getAttribute("data-lock-titulo")) + '</b><p>' + esc(el.getAttribute("data-lock-texto")) + '</p>' + b + '</div></div>';
  }
  // cartões de oferta: escondem o que a pessoa já comprou; o botão usa o link de compra do config.js
  function ofertas(el) {
    var cards = $$(".oferta", el), vis = 0;
    cards.forEach(function (o) {
      var h = o.getAttribute("data-hide-if");
      if (h && KN.tem(h)) o.hidden = true; else vis++;
    });
    // ofertas do mesmo assunto (ex.: duas de receitas): só a mais cara aparece
    var grupos = {};
    cards.forEach(function (o) {
      var g = o.getAttribute("data-grupo"); if (!g || o.hidden) return;
      var v = parseFloat(String(($$(".of-preco", o)[0] || {}).textContent || "0").replace(/[^\d,]/g, "").replace(",", ".")) || 0;
      if (!grupos[g] || v > grupos[g].v) { if (grupos[g]) { grupos[g].o.hidden = true; vis--; } grupos[g] = { o: o, v: v }; }
      else { o.hidden = true; vis--; }
    });
    if (cards.length && !vis) { el.hidden = true; return; }
    cards.forEach(function (o) {
      var b = $$("[data-buy]", o)[0]; if (!b) return;
      var buy = b.getAttribute("data-buy"), hub = /^hub:/.test(buy) ? buy.slice(4) : "";
      var url = hub ? ((KN.COMPRA_HUB || {})[hub] || "") : ((KN.COMPRA || {})[buy] || "");
      var pop = {}; try { pop = JSON.parse(o.getAttribute("data-pop") || "{}"); } catch (e) {}
      pop.url = url ? comLink(url) : ""; pop.chave = hub ? hub + "-basico" : buy; pop.lpUrl = (KN.LPS || {})[pop.lp || hub] || "";
      pop.rotulo = pop.rotulo || b.getAttribute("data-rotulo");
      if (!pop.nome) pop.nome = (($$("h3", o)[0] || {}).textContent) || "";
      b.href = "#"; b.removeAttribute("target"); b.removeAttribute("rel");
      o.classList.add("clicavel");
      o.addEventListener("click", function (e) { e.preventDefault(); KN.popup(pop); });
    });
  }

  if (B.getAttribute("data-page") === "hub") {
    /* tela "Meus produtos": abre o que a pessoa tem; o resto abre o popup "Conhecer" com resumo, foto e valor */
    var HUB = {}; try { HUB = JSON.parse(document.getElementById("hub-data").textContent); } catch (e) {}
    modal();
    var gMeus = document.getElementById("g-meus"), gMais = document.getElementById("g-mais");
    var tMeus = document.getElementById("t-meus"), tMais = document.getElementById("t-mais");
    var ORDEM = $$(".pcard").map(function (c) { return c.getAttribute("data-prod"); });
    function pintar(novo) {
      var cards = $$(".pcard");
      cards.sort(function (x, y) { return ORDEM.indexOf(x.getAttribute("data-prod")) - ORDEM.indexOf(y.getAttribute("data-prod")); });
      cards.forEach(function (c) {
        var aqui = KN.permitido(c.getAttribute("data-req")), fora = !aqui && !!c.getAttribute("data-fora") && (KN.FORA || {})[c.getAttribute("data-prod")];
        var tem = aqui || !!fora, a = c.querySelector(".pc-go"), tag = c.querySelector(".pc-tag"), prod = c.getAttribute("data-prod");
        var lp = c.getAttribute("data-lp") || "";
        c.classList.toggle("on", tem); c.classList.toggle("off", !tem);
        a.classList.remove("off"); a.removeAttribute("target"); a.removeAttribute("rel");
        if (tem) { a.textContent = "Abrir"; a.href = aqui ? c.getAttribute("data-url") : c.getAttribute("data-fora"); a.onclick = null; if (tag) tag.innerHTML = OK + " Liberado"; }
        else if (lp && !HUB[prod]) {
          a.textContent = "Conhecer"; a.href = lp; a.target = "_blank"; a.rel = "noopener"; a.onclick = null;
          if (tag) tag.innerHTML = CADEADO + " Não incluso";
        } else {
          a.textContent = "Conhecer"; a.href = "#"; a.onclick = function (e) { e.preventDefault(); abrir(prod); };
          if (tag) tag.innerHTML = CADEADO + " Não incluso";
        }
        if (gMeus && gMais) (tem ? gMeus : gMais).appendChild(c);
        if (novo && novo === prod) { c.classList.remove("novo"); void c.offsetWidth; c.classList.add("novo"); }
      });
      var qtd = $$(".pcard.on").length, n = document.getElementById("hub-n");
      if (n) n.textContent = qtd === 1 ? "1 produto liberado" : qtd + " produtos liberados";
      var temMais = !!(gMais && gMais.children.length);
      if (gMais) gMais.hidden = !temMais; if (tMais) tMais.hidden = !temMais;
      if (tMeus) tMeus.hidden = !qtd; if (gMeus) gMeus.hidden = !qtd;
    }
    /* Agente Pronto: o acesso agora fica aqui (chave agentepronto-base). Quem só tem conta na área antiga
       (outro banco) é descoberto pela pergunta "este e-mail comprou?" (sim/não) e continua indo para lá. */
    function checarAgentePronto() {
      if (KN.permitido("agentepronto-base")) return;
      if (!KN.AP_URL || !KN.AP_ANON || !KN.EMAIL || !window.fetch) return;
      fetch(KN.AP_URL + "/rest/v1/rpc/tem_compra", {
        method: "POST", headers: { "Content-Type": "application/json", apikey: KN.AP_ANON, Authorization: "Bearer " + KN.AP_ANON },
        body: JSON.stringify({ p_email: KN.EMAIL })
      }).then(function (r) { return r.ok ? r.json() : false; }).then(function (ok) {
        if (ok === true) { KN.FORA = KN.FORA || {}; KN.FORA.agentepronto = true; pintar(); }
      }).catch(function () {});
    }
    function abrir(prod) {
      var d = HUB[prod]; if (!d) return;
      var c = document.querySelector('.pcard[data-prod="' + prod + '"]');
      KN.popup({ nome: d.nome, chamada: d.chamada, foto: d.foto, selo: d.selo, de: d.de, preco: d.preco, rotulo: d.rotulo, itens: d.itens,
                 url: ((KN.COMPRA_HUB || {})[prod] ? comLink(KN.COMPRA_HUB[prod]) : ""), lpUrl: (KN.LPS || {})[prod] || "",
                 chave: d.chave || prod + "-basico", libera: d.libera, destino: c ? c.getAttribute("data-url") : "/" + prod, aoLiberar: function () { pintar(prod); } });
    }
    pintar();
    checarAgentePronto();
  } else {
    // cada bloco da página vem do banco só se a compra libera; senão aparece o cartão "Desbloquear"
    $$("[data-frag]").forEach(function (el) {
      var hide = el.getAttribute("data-hide-if");
      if (hide && KN.tem(hide)) { el.hidden = true; return; }
      if (!KN.permitido(el.getAttribute("data-req"))) return trancado(el);
      if (!KN.sb) return;
      KN.sb.from("conteudo").select("html").eq("slug", el.getAttribute("data-frag")).maybeSingle().then(function (r) {
        if (r && r.data && r.data.html) { el.innerHTML = r.data.html; ofertas(el); if (window.KNprog) window.KNprog(); } else trancado(el);
      });
    });
  }
  if (window.KNprog) window.KNprog();
  $$(".js-sup").forEach(function (e) { if (KN.SUPORTE) e.textContent = KN.SUPORTE; });
  $$(".js-help").forEach(function (e) { if (!KN.SUPORTE) e.style.display = "none"; });
  var LPS = KN.LPS || {}, dono = B.getAttribute("data-prod") || "natal";
  $$("[data-lp]").forEach(function (a) {
    var base = LPS[dono] || LPS.natal || LPS.correio || LPS.caixinha;
    if (base) a.href = base.replace(/\/$/, "") + "/" + a.getAttribute("data-lp"); else a.removeAttribute("href");
  });
  $$(".js-sair").forEach(function (b) { b.addEventListener("click", function () { KN.sair && KN.sair(); }); });
  var nm = document.getElementById("hub-email"); if (nm && KN.EMAIL) nm.textContent = KN.EMAIL;
})();
