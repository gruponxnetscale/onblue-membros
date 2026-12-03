(function () {
  var KN = window.KN || {};
  var $ = function (s) { return document.querySelector(s); };
  var forms = { login: $("#f-login"), email: $("#f-email"), code: $("#f-code"), pass: $("#f-pass") };
  var msg = $("#lg-msg"), sub = $("#lg-sub");
  var SUB_LOGIN = 'Use o e-mail e a senha da sua conta. Se é a primeira vez, toque em "Primeiro acesso".';
  var sup = document.querySelector(".js-sup"); if (sup && KN.SUPORTE) sup.textContent = KN.SUPORTE;
  var email = "", modo = "primeiro", timer;

  function dizer(t, ok) { msg.textContent = t || ""; msg.className = "lg-msg" + (t ? (ok ? " ok" : " err") : ""); }
  function ver(nome) {
    Object.keys(forms).forEach(function (k) { forms[k].hidden = (k !== nome); });
    dizer("");
    var f = forms[nome].querySelector("input"); if (f) f.focus();
  }
  function ocupado(btn, on, txt) { btn.disabled = on; if (txt) btn.textContent = txt; }
  function emailOk(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  if (!KN.SUPABASE_URL || !KN.SUPABASE_ANON || !window.supabase) {
    dizer("O login ainda não foi ligado. Volte em alguns minutos.", false); $("#b-login").disabled = true; return;
  }
  var sb = window.supabase.createClient(KN.SUPABASE_URL, KN.SUPABASE_ANON, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
  sb.auth.getSession().then(function (r) { if (r.data && r.data.session && !window.__criandoSenha) location.replace("index.html"); });

  /* ---- entrar com e-mail e senha ---- */
  forms.login.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var e = $("#l-email").value.trim().toLowerCase(), p = $("#l-pass").value;
    if (!emailOk(e)) return dizer("Digite um e-mail válido.", false);
    if (!p) return dizer("Digite sua senha.", false);
    ocupado($("#b-login"), true, "Entrando…"); dizer("");
    sb.auth.signInWithPassword({ email: e, password: p }).then(function (r) {
      if (r.error) { ocupado($("#b-login"), false, "Entrar"); return dizer("E-mail ou senha incorretos. Se é a primeira vez, use \"Primeiro acesso\".", false); }
      location.replace("index.html");
    });
  });
  function irPara(m) {
    modo = m; $("#email").value = $("#l-email").value.trim();
    sub.textContent = m === "primeiro" ? "Digite o e-mail usado na compra. Vamos conferir a compra e enviar um código para ele."
                                        : "Digite o e-mail da sua conta. Enviamos um código para você criar uma nova senha.";
    ver("email");
  }
  $("#b-first").addEventListener("click", function () { irPara("primeiro"); });
  $("#b-forgot").addEventListener("click", function () { irPara("esqueci"); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-volta]"), function (b) {
    b.addEventListener("click", function () { clearInterval(timer); sub.textContent = SUB_LOGIN; ver("login"); });
  });

  /* ---- confere a compra e envia o código ---- */
  function contagem() {
    var n = 45, bRe = $("#b-resend"); bRe.disabled = true; clearInterval(timer);
    bRe.textContent = "Reenviar código (" + n + "s)";
    timer = setInterval(function () {
      n--; bRe.textContent = n > 0 ? "Reenviar código (" + n + "s)" : "Reenviar código";
      if (n <= 0) { clearInterval(timer); bRe.disabled = false; }
    }, 1000);
  }
  function enviarCodigo(depois) {
    dizer(""); ocupado($("#b-email"), true, "Conferindo…");
    return sb.rpc("tem_compra", { p_email: email }).then(function (c) {
      if (c.error || c.data !== true) {
        ocupado($("#b-email"), false, "Enviar código");
        dizer(c.error ? "Não foi possível conferir agora. Tente de novo." : "Não encontramos uma compra aprovada com este e-mail. Se acabou de comprar, aguarde alguns minutos e tente de novo.", false);
        return false;
      }
      return sb.auth.signInWithOtp({ email: email, options: { shouldCreateUser: false } }).then(function (r) {
        ocupado($("#b-email"), false, "Enviar código");
        if (r.error) {
          var m = (r.error.message || "").toLowerCase();
          dizer(r.error.status === 429 || m.indexOf("seconds") > -1 || m.indexOf("rate") > -1
            ? "Espere um minuto antes de pedir outro código." : "Não foi possível enviar o código agora. Tente de novo.", false);
          return false;
        }
        depois && depois(); return true;
      });
    });
  }
  forms.email.addEventListener("submit", function (ev) {
    ev.preventDefault();
    email = $("#email").value.trim().toLowerCase();
    if (!emailOk(email)) return dizer("Digite um e-mail válido.", false);
    enviarCodigo(function () {
      $("#lg-to").textContent = email;
      sub.textContent = "Abra o e-mail e digite o código que chegou.";
      ver("code"); dizer("Compra encontrada. Código enviado.", true); contagem();
    });
  });
  $("#b-resend").addEventListener("click", function () { enviarCodigo(function () { dizer("Novo código enviado.", true); contagem(); }); });

  /* ---- confirma o código e pede a nova senha ---- */
  forms.code.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var t = $("#code").value.replace(/\D/g, "");
    if (t.length < 6) return dizer("Digite o código completo.", false);
    ocupado($("#b-code"), true, "Confirmando…"); dizer("");
    window.__criandoSenha = true;
    sb.auth.verifyOtp({ email: email, token: t, type: "email" }).then(function (r) {
      ocupado($("#b-code"), false, "Confirmar código");
      if (r.error) { window.__criandoSenha = false; return dizer("Código incorreto ou vencido. Peça um novo.", false); }
      clearInterval(timer);
      sub.textContent = "E-mail confirmado. Agora crie a senha que você vai usar nos próximos acessos.";
      ver("pass");
    });
  });
  forms.pass.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var a = $("#n-pass").value, b = $("#n-pass2").value;
    if (a.length < 8) return dizer("A senha precisa ter pelo menos 8 caracteres.", false);
    if (a !== b) return dizer("As duas senhas não são iguais.", false);
    ocupado($("#b-pass"), true, "Salvando…"); dizer("");
    sb.auth.updateUser({ password: a }).then(function (r) {
      if (r.error) { ocupado($("#b-pass"), false, "Salvar senha e entrar"); return dizer("Não foi possível salvar a senha. Use uma senha diferente e tente de novo.", false); }
      location.replace("index.html");
    });
  });
})();
