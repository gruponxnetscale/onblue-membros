// Configuração da área de membros do JusPronto
// Usa o projeto Supabase "onblue-membros" (o mesmo dos outros produtos onblue).
// Para conferir sem login, troque DEMO para true e suba a pasta assets/demo (não publique assim).
window.JP_CONFIG = {
  SUPABASE_URL: "https://jbtzgmitlspudwowlvaq.supabase.co",
  SUPABASE_ANON: "sb_publishable_JA0CydymZWdq4zXHf0UzBQ_gHfQSuTP",   // chave pública (pode ficar no site)
  DEMO: false,
  PRODUTO_BASE: "juspronto-basico",                         // libera o curso (o "-completo" também libera)
  PRODUTOS_BUMP: ["juspronto-completo", "juspronto-kit"],   // libera o Kit Atendimento
  PREFIXO: "jp-",                                           // prefixo dos slugs na tabela conteudo
  CHECKOUT_BUMP_URL: "https://pay.cakto.com.br/hzoi4yd_1407303", // Kit Atendimento avulso (R$ 37)
  SUPORTE_WHATSAPP: "554888402330",
  SUPORTE_INSTAGRAM: "onblue.shop"
};
