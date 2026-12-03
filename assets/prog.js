/* Progresso do aluno: marcações guardadas só neste navegador (sem enviar nada para o servidor). */
(function () {
  function chave() { return "kn_prog_" + ((window.KN && window.KN.UID) || "visitante") + "_" + (document.body.getAttribute("data-slug") || "x"); }
  function ler() { try { return JSON.parse(localStorage.getItem(chave()) || "[]"); } catch (e) { return []; } }
  function gravar(v) { try { localStorage.setItem(chave(), JSON.stringify(v)); } catch (e) {} }
  function pintar() {
    var box = document.querySelector(".prog"); if (!box) return;
    var ins = box.querySelectorAll("input[type=checkbox]"), n = 0;
    ins.forEach(function (i) { if (i.checked) n++; });
    var c = box.querySelector(".prog-n"), b = box.querySelector(".prog-bar i");
    if (c) c.textContent = n + " de " + ins.length;
    if (b) b.style.width = (ins.length ? n * 100 / ins.length : 0) + "%";
    box.classList.toggle("full", ins.length > 0 && n === ins.length);
  }
  function marcar(id) {
    var i = document.querySelector('.prog input[data-p="' + id + '"]');
    if (i && !i.checked) { i.checked = true; salvar(); }
  }
  function salvar() {
    var v = []; document.querySelectorAll(".prog input:checked").forEach(function (i) { v.push(i.getAttribute("data-p")); });
    gravar(v); pintar();
  }
  window.KNprog = function () {
    var feitos = ler();
    document.querySelectorAll(".prog input[data-p]").forEach(function (i) { i.checked = feitos.indexOf(i.getAttribute("data-p")) > -1; });
    pintar();
  };
  document.addEventListener("change", function (e) { if (e.target && e.target.closest && e.target.closest(".prog")) salvar(); });
  /* abrir o link principal (Canva) ou baixar o primeiro arquivo já marca o primeiro passo */
  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[data-canva], a[data-arq]") : null;
    if (a) marcar("primeiro-passo");
  });
})();
