/* Guarda de login + entrega do conteúdo pago.
   Fluxo: confere a sessão -> lê o acesso da pessoa -> pede o conteúdo da página ao Supabase
   (que só devolve o que a compra libera) -> injeta na tela -> carrega o app.js. */
(function () {
  var AP = window.AP = window.AP || {};
  var B = document.body;
  var page = B.getAttribute("data-page");
  var slug = B.getAttribute("data-slug");

  function mostrar() { document.documentElement.classList.remove("guard"); }
  function irLogin() { location.replace("/login"); }
  function aviso(msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg; t.classList.add("on");
    setTimeout(function () { t.classList.remove("on"); }, 2600);
  }
  function suporte() {
    return AP.SUPORTE_INSTAGRAM ? ' Dúvidas: <b>' + AP.SUPORTE_INSTAGRAM + '</b>.' : "";
  }
  var CADEADO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10.5" width="16" height="10" rx="3"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/></svg>';
  function bloqueio(titulo, texto) {
    return '<main class="lp"><div class="gate show">' + CADEADO + '<div><b>' + titulo + '</b> ' + texto + suporte() + '</div></div></main>';
  }

  if (!AP.SUPABASE_URL || !AP.SUPABASE_ANON || !window.supabase) {
    var c = document.getElementById("conteudo") || B;
    c.innerHTML = bloqueio("Área em configuração.", "O login ainda não foi ligado.");
    return mostrar();
  }

  var sb = AP.sb = window.supabase.createClient(AP.SUPABASE_URL, AP.SUPABASE_ANON, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
  });

  AP.sair = function () { sb.auth.signOut().then(irLogin, irLogin); };
  sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_OUT") irLogin(); });

  function carregarApp() {
    var s = document.createElement("script");
    s.src = "assets/app.js";
    document.body.appendChild(s);
  }

  function semAcesso() {
    var c = document.getElementById("conteudo");
    var html = bloqueio("Não encontramos acesso para este e-mail.",
      "Entre com o mesmo e-mail usado na compra. Se acabou de comprar, aguarde alguns minutos.") +
      '<p class="lg-help" style="text-align:center"><a class="lg-link" href="/">Voltar aos meus produtos</a> · <button class="lg-link" type="button" id="trocar">Entrar com outro e-mail</button></p>';
    if (c) c.innerHTML = html; else { var m = document.querySelector("main"); if (m) m.outerHTML = html; else B.insertAdjacentHTML("afterbegin", html); }
    var t = document.getElementById("trocar");
    if (t) t.addEventListener("click", AP.sair);
    mostrar();
  }

  sb.auth.getSession().then(function (r) {
    var sessao = r && r.data && r.data.session;
    if (!sessao) return irLogin();
    var email = String(sessao.user.email || "").toLowerCase();
    AP.UID = sessao.user.id;
    return sb.from("acessos").select("produtos,ativo").eq("email", email).maybeSingle()
      .then(function (a) {
        var ac = a && a.data, pr = (ac && ac.produtos) || [];
        function tem(k) { return pr.indexOf("agentepronto-" + k) > -1; }
        if (!ac || !ac.ativo || !tem("base")) return semAcesso();
        AP.ACESSO_REAL = { base: tem("base"), bump: tem("bump"), avancado: tem("avancado"), downsell: tem("downsell") };
        if (page !== "lesson" && page !== "files") { mostrar(); return carregarApp(); }
        return sb.from("conteudo").select("html").eq("slug", "ap-" + slug).maybeSingle().then(function (c) {
          var alvo = document.getElementById("conteudo");
          if (c && c.data && c.data.html) {
            alvo.innerHTML = c.data.html;
          } else {
            alvo.innerHTML = bloqueio("Conteúdo bloqueado.", "Esta parte não está no seu acesso.");
          }
          mostrar();
          carregarApp();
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
    if (!a || !AP.sb) return;
    e.preventDefault();
    AP.sb.storage.from("arquivos").createSignedUrl(a.getAttribute("data-arq"), 60, { download: true }).then(function (r) {
      if (r.error || !r.data) return aviso("Não foi possível baixar. Tente de novo.");
      window.location.href = r.data.signedUrl;
    });
  });
})();
