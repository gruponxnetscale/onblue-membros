/* Guarda de login + entrega do conteúdo pago.
   Fluxo: confere a sessão -> lê o acesso da pessoa -> pede o conteúdo da página ao Supabase
   (que só devolve o que a compra libera) -> injeta na tela -> carrega o app.js. */
(function () {
  var KN = window.KN = window.KN || {};
  var B = document.body;
  var page = B.getAttribute("data-page");
  var slug = B.getAttribute("data-slug");
  var req = B.getAttribute("data-req") || "";
  var prod = B.getAttribute("data-prod") || "";
  var AUTH_SRC = (document.currentScript && document.currentScript.src) || "assets/auth.js";

  function mostrar() { document.documentElement.classList.remove("guard"); }
  function irLogin() { location.replace("login.html"); }
  function aviso(msg) {
    var t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("on");
    setTimeout(function () { t.classList.remove("on"); }, 2600);
  }
  KN.aviso = aviso;
  var CADEADO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10.5" width="16" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/></svg>';
  function suporte() { return KN.SUPORTE ? ' Dúvidas: <b>' + KN.SUPORTE + '</b>.' : ""; }
  function bloqueio(titulo, texto, link, rotulo) {
    var l = link ? '<br><a href="' + link + '">' + rotulo + '</a>' : "";
    return '<main class="w"><div class="gate">' + CADEADO + '<div><b>' + titulo + '</b> ' + texto + suporte() + l + '</div></div></main>';
  }

  /* "x-completo" também vale como "x-basico" */
  function expandir(lista) {
    var set = {};
    (lista || []).forEach(function (k) { set[k] = 1; if (/-completo$/.test(k)) set[k.replace(/-completo$/, "-basico")] = 1; });
    return Object.keys(set);
  }
  /* lê de novo o acesso da pessoa (usado depois de uma compra, sem recarregar a tela) */
  KN.atualizar = function () {
    if (!KN.sb || !KN.EMAIL) return Promise.resolve(KN.PROD);
    return KN.sb.from("acessos").select("produtos,ativo").eq("email", KN.EMAIL).maybeSingle().then(function (a) {
      var ac = a && a.data;
      if (ac && ac.ativo && ac.produtos) KN.PROD = expandir(ac.produtos);
      return KN.PROD;
    }, function () { return KN.PROD; });
  };
  /* espera a compra ser aprovada: confere de 4 em 4 segundos (e quando a pessoa volta para a aba) por até 15 minutos */
  KN.aguardar = function (chave, aoLiberar) {
    var fim = Date.now() + 15 * 60 * 1000, parou = false, ocupado = false, tm = null;
    function checar() {
      if (parou || ocupado) return; ocupado = true;
      KN.atualizar().then(function () {
        ocupado = false; if (parou) return;
        if (KN.permitido(chave)) { parar(); aoLiberar(); }
        else if (Date.now() > fim) parar();
      });
    }
    function volta() { if (!document.hidden) checar(); }
    function parar() { parou = true; clearInterval(tm); document.removeEventListener("visibilitychange", volta); window.removeEventListener("focus", checar); }
    tm = setInterval(checar, 4000);
    document.addEventListener("visibilitychange", volta); window.addEventListener("focus", checar);
    return { parar: parar, checar: checar };
  };

  /* o que a pessoa tem: "x-completo" também vale como "x-basico" */
  KN.PROD = [];
  KN.tem = function (k) { return KN.PROD.indexOf(String(k).trim()) > -1; };
  KN.permitido = function (r) {
    return String(r || "").split(",").some(function (grupo) {
      return grupo.split("+").every(function (k) { return KN.tem(k); });
    });
  };
  /* para onde o botão "Desbloquear" leva: checkout da chave pedida; se não houver, a página de vendas do produto */
  KN.comprar = function (r) {
    var COMPRA = KN.COMPRA || {}, LPS = KN.LPS || {};
    var chaves = String(r || "").split(/[,+]/);
    for (var i = 0; i < chaves.length; i++) { var k = chaves[i].trim(); if (!KN.tem(k) && COMPRA[k]) return COMPRA[k]; }
    var p = (chaves[0] || "").trim().split("-")[0];
    return LPS[p] || "";
  };

  if (!KN.SUPABASE_URL || !KN.SUPABASE_ANON || !window.supabase) {
    var c0 = document.getElementById("conteudo") || document.querySelector("main") || B;
    c0.innerHTML = bloqueio("Área em configuração.", "O login ainda não foi ligado.");
    return mostrar();
  }
  var sb = KN.sb = window.supabase.createClient(KN.SUPABASE_URL, KN.SUPABASE_ANON, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });
  KN.sair = function () { sb.auth.signOut().then(irLogin, irLogin); };
  sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_OUT") irLogin(); });

  function carregarApp() { var s = document.createElement("script"); s.src = AUTH_SRC.replace(/auth\.js(\?.*)?$/, "app.js"); document.body.appendChild(s); }

  function semAcesso() {
    var html = bloqueio("Não encontramos acesso para este e-mail.", "Entre com o mesmo e-mail usado na compra. Se acabou de comprar, aguarde alguns minutos.") +
      '<p class="lg-help" style="text-align:center"><button class="lg-link" type="button" id="trocar">Entrar com outro e-mail</button></p>';
    var m = document.querySelector("main"); if (m) m.outerHTML = html; else B.insertAdjacentHTML("afterbegin", html);
    var t = document.getElementById("trocar"); if (t) t.addEventListener("click", KN.sair);
    mostrar();
  }

  sb.auth.getSession().then(function (r) {
    var sessao = r && r.data && r.data.session;
    if (!sessao) return irLogin();
    var email = String(sessao.user.email || "").toLowerCase();
    KN.UID = sessao.user.id; KN.EMAIL = email;
    return sb.from("acessos").select("produtos,ativo").eq("email", email).maybeSingle().then(function (a) {
      var ac = a && a.data;
      if (!ac || !ac.ativo || !ac.produtos || !ac.produtos.length) return semAcesso();
      KN.PROD = expandir(ac.produtos);
      if (page !== "lesson") { mostrar(); return carregarApp(); }
      return sb.from("conteudo").select("html").eq("slug", slug).maybeSingle().then(function (c) {
        var alvo = document.getElementById("conteudo");
        if (c && c.data && c.data.html) alvo.innerHTML = c.data.html;
        else {
          var up = KN.comprar(req);
          alvo.innerHTML = bloqueio("Conteúdo bloqueado.", "Esta parte não está no seu acesso.", up, up ? "Conhecer o produto" : "");
        }
        mostrar(); carregarApp();
      });
    });
  }).catch(function () {
    var c = document.getElementById("conteudo") || document.querySelector("main") || B;
    c.innerHTML = bloqueio("Não foi possível carregar.", "Confira sua conexão e atualize a página.");
    mostrar();
  });

  /* downloads: o arquivo fica em um cofre privado; cada clique pede um link que vale 60 segundos */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[data-arq]") : null;
    if (!a || !KN.sb) return;
    e.preventDefault();
    KN.sb.storage.from("arquivos").createSignedUrl(a.getAttribute("data-arq"), 60, { download: true }).then(function (r) {
      if (r.error || !r.data) return aviso("Não foi possível baixar. Tente de novo.");
      window.location.href = r.data.signedUrl;
    });
  });
})();
