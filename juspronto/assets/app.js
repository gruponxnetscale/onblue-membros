// Páginas da área de membros JusPronto
(function () {
  const C = window.JP_CONFIG || {};
  const CURSO = window.JP_CURSO;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const page = document.body.dataset.page;

  function header(on) {
    const h = document.createElement("header");
    h.className = "top";
    h.innerHTML = `<div class="wrap">
      <a class="brand" href="index.html"><b>Jus<span>Pronto</span></b><small>por <img src="/assets/onblue-icone.png" alt=""> onblue</small></a>
      <nav class="nav">
        <a href="index.html" class="${on === "aulas" ? "on" : ""}">Aulas</a>
        <a href="biblioteca.html" class="${on === "biblioteca" ? "on" : ""}">Prompts</a>
        <a href="base.html" class="${on === "base" ? "on" : ""}">Base</a>
        <a href="/">Meus produtos</a>
        <a href="#" id="sair">Sair</a>
      </nav></div>`;
    document.body.prepend(h);
    $("#sair").addEventListener("click", (e) => { e.preventDefault(); JP.logout(); });
  }

  function footer() {
    const f = document.createElement("footer");
    f.className = "f";
    const wa = C.SUPORTE_WHATSAPP ? ` · <a href="https://wa.me/${C.SUPORTE_WHATSAPP}" target="_blank" rel="noopener">Suporte no WhatsApp</a>` : "";
    f.innerHTML = `<div class="wrap">JusPronto por onblue${wa}. Claude é marca da Anthropic e ChatGPT é marca da OpenAI; produto independente, sem vínculo com essas empresas. Material de apoio, não substitui as normas da OAB. · <a href="/termos">Termos de Uso</a> · <a href="/privacidade">Privacidade</a></div>`;
    document.body.appendChild(f);
  }

  function semAcesso() {
    const m = $("main");
    m.innerHTML = `<div class="center-msg"><span class="tag"><span class="dot"></span>Acesso não encontrado</span>
      <h2>Não achamos uma compra neste e-mail</h2>
      <p>Entre com o mesmo e-mail usado no pagamento. Se você acabou de comprar, aguarde alguns minutos e tente de novo.</p>
      <a class="btn" href="/">Voltar aos meus produtos</a> <a class="btn ghost" href="#" onclick="JP.logout();return false">Entrar com outro e-mail</a></div>`;
  }

  const aulasLiberadas = () => CURSO.aulas.filter((a) => !a.bump || (JP.acesso && JP.acesso.bump));
  const temBump = () => !!(JP.acesso && JP.acesso.bump);

  function thumb(a, i) {
    const n = a.bump ? "BÔNUS" : "AULA " + String(i).padStart(2, "0");
    return `<div class="thumb"><span class="n">${n}</span><div class="l1">${esc(a.capa[0])}</div><div class="l2">${esc(a.capa[1])}</div><span class="play"></span></div>`;
  }

  function promptHTML(p) {
    return `<div class="card pr"><div class="t"><div><h4>${esc(p.titulo)}</h4><div class="q">${esc(p.quando)}</div></div><button class="copiar">Copiar</button></div><pre>${esc(p.prompt)}</pre></div>`;
  }

  // ---------------- INÍCIO ----------------
  async function pgIndex() {
    const done = new Set(JP.progresso());
    const base = CURSO.aulas.filter((a) => !a.bump);
    const feitas = base.filter((a) => done.has(a.slug)).length;
    let n = 0, html = "";
    for (const m of CURSO.modulos) {
      const aulas = CURSO.aulas.filter((a) => a.modulo === m.id);
      const isBonus = m.id === "b1";
      html += `<section class="mod"><div class="mod-h"><span class="k">${isBonus ? "Bônus" : "Módulo " + m.id.slice(1)}</span><h2>${esc(m.titulo)}</h2><p>${esc(m.sub)}</p></div><div class="lessons">`;
      for (const a of aulas) {
        if (!a.bump) n++;
        const locked = a.bump && !temBump();
        const cls = ["card", "les", done.has(a.slug) ? "done" : "", locked ? "locked" : ""].join(" ");
        const href = locked ? "#bonus" : `aula.html#${a.slug}`;
        html += `<a class="${cls}" href="${href}">${thumb(a, n)}<div class="info"><span class="meta">${a.bump ? "Bônus" : "Aula " + String(n).padStart(2, "0")} · ${a.min} min</span><h3>${esc(a.titulo)}</h3><p>${esc(a.resumo)}</p><span class="go">${locked ? "Bloqueada" : done.has(a.slug) ? "Concluída ✓" : "Começar aula →"}</span></div></a>`;
      }
      html += `</div>`;
      if (isBonus && !temBump()) {
        const link = C.CHECKOUT_BUMP_URL ? `<a class="btn sm" href="${esc(C.CHECKOUT_BUMP_URL)}" target="_blank" rel="noopener">Quero o kit →</a>` : "";
        html += `<div class="lockbox" id="bonus"><span>O Kit Atendimento no WhatsApp é liberado para quem adicionou o bônus na compra.</span>${link}</div>`;
      }
      html += `</section>`;
    }
    $("main").innerHTML = `
      <section class="hero"><span class="tag"><span class="dot"></span>Área do aluno</span>
        <h1>Bem-vindo ao <span class="it">JusPronto</span></h1>
        <p>${base.length} aulas curtas. Assista na ordem, faça junto com o Claude aberto e, no fim, o seu escritório tem conteúdo e arte prontos toda semana.</p>
        <div class="prog"><div class="row"><span>Seu progresso</span><span>${feitas} de ${base.length} aulas</span></div><div class="bar"><i style="width:${Math.round((feitas / base.length) * 100)}%"></i></div></div>
      </section>
      <div class="wrap">${html}
        <div class="shortcuts">
          <a class="card" href="biblioteca.html"><span class="tag"><span class="dot"></span>Biblioteca</span><h3>Prompts prontos</h3><p>Filtre por formato, copie e cole no Claude.</p></a>
          <a class="card" href="base.html"><span class="tag"><span class="dot"></span>Base de referências</span><h3>Arquivos do Projeto</h3><p>Baixe e suba no seu Projeto "Meu Escritório".</p></a>
        </div>
      </div>`;
  }

  // ---------------- AULA ----------------
  async function pgAula() {
    const slug = new URLSearchParams(location.search).get("a") || decodeURIComponent(location.hash.slice(1)) || CURSO.aulas[0].slug;
    const lista = aulasLiberadas();
    const i = lista.findIndex((a) => a.slug === slug);
    const a = lista[i];
    if (!a) { location.replace("index.html"); return; }
    const [html, prompts] = await Promise.all([JP.conteudo(a.slug), JP.prompts()]);
    const pr = (a.prompts || []).map((id) => prompts.find((p) => p.id === id)).filter(Boolean);
    const done = new Set(JP.progresso());
    const idxBase = CURSO.aulas.filter((x) => !x.bump).findIndex((x) => x.slug === a.slug) + 1;
    const rotulo = a.bump ? "Bônus" : "Aula " + String(idxBase).padStart(2, "0");
    const mod = CURSO.modulos.find((m) => m.id === a.modulo);
    const video = a.video
      ? (/\.(mp4|webm)(\?|$)/.test(a.video) ? `<video src="${esc(a.video)}" controls playsinline></video>` : `<iframe src="${esc(a.video)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`)
      : `<div class="ph"><span class="tag"><span class="dot"></span>${rotulo}</span><b style="margin-top:14px">Vídeo em gravação</b><span>O passo a passo em texto já está liberado logo abaixo.</span></div>`;
    const side = lista.map((x) => {
      const k = x.bump ? "B" : String(CURSO.aulas.filter((y) => !y.bump).findIndex((y) => y.slug === x.slug) + 1).padStart(2, "0");
      return `<li><a href="aula.html#${x.slug}" class="${x.slug === a.slug ? "on" : ""} ${done.has(x.slug) ? "ok" : ""}"><i>${done.has(x.slug) ? "✓" : k}</i>${esc(x.titulo)}</a></li>`;
    }).join("");
    const prev = lista[i - 1], next = lista[i + 1];
    document.title = a.titulo + " · JusPronto";
    $("main").innerHTML = `<div class="wrap lesson-page">
      <div class="crumb"><a href="index.html">Aulas</a> / ${esc(mod ? mod.titulo : "")} / ${rotulo}</div>
      <h1>${esc(a.titulo)}</h1>
      <div class="video">${video}</div>
      <div class="layout">
        <div>
          <div class="content">${html || "<p>Conteúdo indisponível no momento. Atualize a página.</p>"}</div>
          ${pr.length ? `<div class="prompts-h"><span class="tag"><span class="dot"></span>Prompts desta aula</span></div>${pr.map(promptHTML).join("")}` : ""}
          <div class="pager">
            ${prev ? `<a class="btn ghost" href="aula.html#${prev.slug}">← Anterior</a>` : "<span></span>"}
            <button class="btn ghost" id="marcar">${done.has(a.slug) ? "Concluída ✓" : "Marcar como concluída"}</button>
            ${next ? `<a class="btn" href="aula.html#${next.slug}">Próxima aula →</a>` : `<a class="btn" href="index.html">Voltar ao início</a>`}
          </div>
        </div>
        <aside class="side"><div class="card"><h4>Aulas</h4><ol>${side}</ol></div></aside>
      </div></div>`;
    $("#marcar").addEventListener("click", (e) => {
      const feito = !new Set(JP.progresso()).has(a.slug);
      JP.marcar(a.slug, feito);
      e.target.textContent = feito ? "Concluída ✓" : "Marcar como concluída";
    });
    window.scrollTo(0, 0);
  }

  // ---------------- BIBLIOTECA ----------------
  async function pgBiblioteca() {
    const todos = await JP.prompts();
    const lista = todos.filter((p) => !p.bump || temBump());
    const cats = Object.entries(CURSO.categorias).filter(([k]) => lista.some((p) => p.cat === k));
    let cat = "todos", q = "";
    $("main").innerHTML = `<div class="wrap lesson-page">
      <span class="tag"><span class="dot"></span>Biblioteca</span>
      <h1 style="text-transform:uppercase">Prompts <span class="it">prontos</span></h1>
      <p style="color:var(--mut);max-width:680px">Copie, cole no seu Projeto do Claude e troque o que está entre [COLCHETES]. ${lista.length} prompts.</p>
      <input class="search" id="q" placeholder="Buscar: carrossel, reels, arte, WhatsApp…">
      <div class="filters" id="f"><button data-c="todos" class="on">Todos</button>${cats.map(([k, v]) => `<button data-c="${k}">${esc(v)}</button>`).join("")}</div>
      <div id="lst"></div></div>`;
    const render = () => {
      const qq = q.toLowerCase();
      const r = lista.filter((p) => (cat === "todos" || p.cat === cat) && (!qq || (p.titulo + " " + p.quando + " " + p.prompt).toLowerCase().includes(qq)));
      $("#lst").innerHTML = r.length ? r.map((p) => promptHTML(p).replace('<h4>', `<span class="chip">${esc(CURSO.categorias[p.cat] || "")}</span><h4 style="margin-top:8px">`)).join("") : `<p style="color:var(--mut);margin-top:24px">Nenhum prompt encontrado.</p>`;
    };
    $("#f").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      cat = b.dataset.c; [...$("#f").children].forEach((x) => x.classList.toggle("on", x === b)); render();
    });
    $("#q").addEventListener("input", (e) => { q = e.target.value; render(); });
    render();
  }

  // ---------------- BASE ----------------
  async function pgBase() {
    const instr = await JP.conteudo("instrucoes-projeto");
    const arqs = CURSO.arquivos.filter((f) => !f.bump || temBump());
    $("main").innerHTML = `<div class="wrap lesson-page">
      <span class="tag"><span class="dot"></span>Base de referências</span>
      <h1 style="text-transform:uppercase">O cérebro do seu <span class="it">Claude</span></h1>
      <div class="content" style="max-width:760px">
        <p>Baixe os arquivos, preencha a ficha do escritório, o guia de voz e a identidade visual, e envie tudo para o conhecimento do Projeto "Meu Escritório". O passo a passo está na <a href="aula.html#aula-03">Aula 03</a>.</p>
      </div>
      <h3 style="margin-top:30px;font-size:20px;text-transform:uppercase">Instruções do projeto <span class="it" style="text-transform:none">(cole no Claude)</span></h3>
      <div class="bloco-copiar"><button class="copiar">Copiar</button><pre>${esc(instr || "")}</pre></div>
      <div class="files">${arqs.map((f) => `<div class="card file"><div style="display:flex;gap:14px;align-items:center"><span class="ic">.MD</span><div><h4>${esc(f.titulo)}</h4><p>${esc(f.desc)}</p></div></div><button class="btn sm" data-arq="${esc(f.arq)}">Baixar</button></div>`).join("")}</div>
    </div>`;
    $("main").addEventListener("click", async (e) => {
      const b = e.target.closest("[data-arq]"); if (!b) return;
      b.disabled = true;
      const url = await JP.arquivoUrl(b.dataset.arq);
      b.disabled = false;
      if (!url) { alert("Não foi possível baixar agora. Tente de novo em instantes."); return; }
      const a = document.createElement("a"); a.href = url; a.download = b.dataset.arq; document.body.appendChild(a); a.click(); a.remove();
    });
  }

  window.addEventListener("hashchange", () => { if (page === "aula") pgAula(); });

  // ---------------- inicialização ----------------
  (async () => {
    const ok = await JP.requireAuth();
    if (!ok) return;
    header(page === "index" || page === "aula" ? "aulas" : page);
    footer();
    if (ok === "sem-acesso") { semAcesso(); return; }
    try {
      if (page === "index") await pgIndex();
      if (page === "aula") await pgAula();
      if (page === "biblioteca") await pgBiblioteca();
      if (page === "base") await pgBase();
    } catch (e) {
      console.error(e);
      $("main").innerHTML = `<div class="center-msg"><h2>Algo deu errado</h2><p>Atualize a página. Se continuar, fale com o suporte.</p></div>`;
    }
  })();
})();
