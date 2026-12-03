// Configuração da área de membros única (On Blue Digital · membros.onblue.shop).
window.KN = {
  // Dados públicos do projeto Supabase (a chave "anon/publishable" é feita para ficar no navegador;
  // quem protege o conteúdo são as regras de acesso do banco). Preencha depois de criar o projeto.
  SUPABASE_URL: "https://jbtzgmitlspudwowlvaq.supabase.co",
  SUPABASE_ANON: "sb_publishable_JA0CydymZWdq4zXHf0UzBQ_gHfQSuTP",
  // E-mail de suporte mostrado em "Ficou com dúvida?".
  SUPORTE: "plataforma.onblue@gmail.com",
  // Páginas de venda de cada produto (usadas em "Conhecer", nos Termos e na Privacidade).
  LPS: { natal: "https://natal.onblue.shop", correio: "https://correio.onblue.shop", caixinha: "https://caixinha.onblue.shop",
         juspronto: "https://juspronto.onblue.shop", agentepronto: "https://agenteprontoia.com.br" },
  // Agente Pronto tem área própria (outro projeto Supabase). O hub só pergunta "este e-mail comprou?" (função pública tem_compra, responde sim/não).
  AP_URL: "https://buaxkvlsmlfdqwcpmdhi.supabase.co",
  AP_ANON: "sb_publishable_WabEBNjHkFMNmyzv8hbA5A_hTDi7oD0",
  // Preenche o e-mail da conta no checkout da Cakto (a liberação é feita pelo e-mail da compra). Use false para desligar.
  PREENCHER_EMAIL: true,
  // Checkout do popup "Conhecer" (quem ainda não tem o produto): Kit Completo no valor promocional, uma oferta por produto.
  COMPRA_HUB: { natal: "https://pay.cakto.com.br/55e6ocv", correio: "https://pay.cakto.com.br/3327ipu", caixinha: "https://pay.cakto.com.br/37yszuq",
                juspronto: "https://pay.cakto.com.br/365hibb_1407299", agentepronto: "https://pay.cakto.com.br/qqr9fqp_1392112" },
  // Links de checkout da Cakto para desbloquear o que ainda não foi comprado (ofertas de upgrade e bumps, valor promocional).
  COMPRA: {
    "natal-completo": "https://pay.cakto.com.br/un7odwg",
    "natal-bump": "https://pay.cakto.com.br/4v6ozoa_1406109",
    "correio-completo": "https://pay.cakto.com.br/md3tgvq",
    "caixinha-completo": "https://pay.cakto.com.br/vhxoiuk",
    "caixinha-bump": "https://pay.cakto.com.br/32s5jee_1406110"
  }
};
