// Autenticação e acesso a dados (Supabase) da área de membros JusPronto
(function () {
  const C = window.JP_CONFIG || {};
  const DEMO = !!C.DEMO || !C.SUPABASE_URL;
  let sb = null;
  if (!DEMO && window.supabase) {
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON, {
      auth: { persistSession: true, autoRefreshToken: true }
    });
  }

  const JP = {
    demo: DEMO,
    sb,
    user: null,
    acesso: null,

    // ---------- sessão ----------
    async session() {
      if (DEMO) return { user: { email: "demo@juspronto.app" } };
      const { data } = await sb.auth.getSession();
      return data.session;
    },

    async requireAuth() {
      if (DEMO) {
        this.user = { email: "demo@juspronto.app" };
        this.acesso = { base: true, bump: true, ativo: true };
        const f = document.createElement("div");
        f.className = "demo-flag"; f.textContent = "Modo demonstração";
        document.body.appendChild(f);
        return true;
      }
      const s = await this.session();
      if (!s) { location.replace("/login"); return false; }
      this.user = s.user;
      const email = (s.user.email || "").toLowerCase();
      // tabela compartilhada dos produtos onblue: acessos(email, nome, produtos[], ativo)
      const { data, error } = await sb.from("acessos").select("produtos,ativo").eq("email", email).maybeSingle();
      const prods = new Set((data && data.produtos) || []);
      [...prods].forEach((p) => { if (p.endsWith("-completo")) prods.add(p.replace(/-completo$/, "-basico")); });
      const base = prods.has(C.PRODUTO_BASE || "juspronto-basico");
      const bump = (C.PRODUTOS_BUMP || ["juspronto-completo", "juspronto-kit"]).some((p) => prods.has(p));
      if (error || !data || !data.ativo || !base) { this.acesso = null; return "sem-acesso"; }
      this.acesso = { base, bump, ativo: true };
      return true;
    },

    async logout() {
      if (!DEMO) await sb.auth.signOut();
      location.replace(DEMO ? "index.html" : "/login");
    },

    // ---------- login ----------
    async login(email, senha) {
      return sb.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: senha });
    },
    async enviarCodigo(email) {
      return sb.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true } });
    },
    async confirmarCodigo(email, codigo) {
      return sb.auth.verifyOtp({ email: email.trim().toLowerCase(), token: String(codigo).replace(/\D/g, ""), type: "email" });
    },
    async definirSenha(senha) {
      return sb.auth.updateUser({ password: senha });
    },

    // ---------- conteúdo ----------
    async conteudo(slug) {
      if (DEMO) {
        const html = (window.DEMO_CONTEUDO || {})[slug];
        return html == null ? null : html;
      }
      const { data, error } = await sb.from("conteudo").select("html").eq("slug", (C.PREFIXO || "jp-") + slug).maybeSingle();
      if (error || !data) return null;
      return data.html;
    },

    async prompts() {
      const raw = await this.conteudo("prompts");
      try { return raw ? JSON.parse(raw) : []; } catch (e) { return []; }
    },

    async arquivoUrl(arq) {
      if (DEMO) return "assets/demo/base/" + arq;
      const { data, error } = await sb.storage.from("arquivos").createSignedUrl("juspronto/" + arq, 3600, { download: arq });
      if (error) return null;
      return data.signedUrl;
    },

    // ---------- progresso (salvo no navegador) ----------
    _key() { return "jp-prog-" + ((this.user && this.user.email) || "anon"); },
    progresso() {
      try { return JSON.parse(localStorage.getItem(this._key()) || "[]"); } catch (e) { return []; }
    },
    marcar(slug, feito) {
      try {
        const p = new Set(this.progresso());
        feito ? p.add(slug) : p.delete(slug);
        localStorage.setItem(this._key(), JSON.stringify([...p]));
      } catch (e) {}
    }
  };

  // botões "Copiar" em qualquer bloco
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest(".copiar");
    if (!b) return;
    const box = b.closest(".bloco-copiar, .pr");
    const pre = box && box.querySelector("pre");
    if (!pre) return;
    try { await navigator.clipboard.writeText(pre.innerText); }
    catch (e) {
      const r = document.createRange(); r.selectNodeContents(pre);
      const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.execCommand("copy"); s.removeAllRanges();
    }
    const t = b.textContent; b.textContent = "Copiado ✓"; b.classList.add("ok");
    setTimeout(() => { b.textContent = t; b.classList.remove("ok"); }, 1600);
  });

  window.JP = JP;
})();
