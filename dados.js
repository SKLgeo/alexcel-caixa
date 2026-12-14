// SKL Caixa — acesso aos dados (Supabase). A tela (app.js) só fala com window.Dados.
// Para testar sem banco, teste/dados-mock.js define o mesmo window.Dados com dados de exemplo.
(function () {
  "use strict";
  const CFG = window.SKL_CAIXA;
  const PREF = "sklcx-" + (CFG.slug || "geral") + "-";
  const sb = window.supabase.createClient(CFG.supabase_url, CFG.supabase_anon_key, {
    auth: { storageKey: PREF + "auth", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });
  let empresa = null; // { id, slug, nome, config, papel, meu_nome }
  let canal = null;

  const MENSAGENS = {
    FORBIDDEN: "Você não tem permissão para isso.",
    VALOR_INVALIDO: "Confira o valor.",
    DESCRICAO_OBRIGATORIA: "Escreva o que foi.",
    NOME_OBRIGATORIO: "Escreva o nome.",
    NOME_REPETIDO: "Já existe alguém com esse nome.",
    NAO_ENCONTRADO: "Esse registro não existe mais. Atualize a tela.",
    JA_PAGO: "Isso já foi pago.",
    CONTATO_INVALIDO: "Cliente ou fornecedor inválido.",
  };
  function erroAmigavel(e) {
    const msg = String((e && (e.message || e.error_description)) || e || "");
    for (const k of Object.keys(MENSAGENS)) if (msg.includes(k)) return new Error(MENSAGENS[k]);
    if (/fetch|network|Failed to fetch|NetworkError/i.test(msg)) return new Error("Sem internet agora. Confira a conexão e tente de novo.");
    return new Error(msg || "Não deu certo. Tente de novo.");
  }
  async function rpc(nome, args) {
    const { data, error } = await sb.rpc(nome, args);
    if (error) throw erroAmigavel(error);
    return data;
  }
  function emailDoUsuario(u) {
    u = String(u || "").trim().toLowerCase();
    return u.includes("@") ? u : `${u}@${CFG.slug}.skl`;
  }
  const COLS = "id,tipo,valor,descricao,forma,data,pago,vencimento,origem_id,contato_id,observacao,excluido_em,created_at,updated_at";

  window.Dados = {
    modo: "real",
    empresa: () => empresa,

    async sessao() {
      const { data } = await sb.auth.getSession();
      return data.session ? data.session.user : null;
    },
    async entrar(usuario, senha) {
      const { data, error } = await sb.auth.signInWithPassword({ email: emailDoUsuario(usuario), password: senha });
      if (error) {
        if (/invalid/i.test(error.message)) throw new Error("Usuário ou senha não conferem.");
        throw erroAmigavel(error);
      }
      return data.user;
    },
    async sair() {
      if (canal) { sb.removeChannel(canal); canal = null; }
      empresa = null;
      await sb.auth.signOut({ scope: "local" }).catch(() => {});
    },
    async trocarMinhaSenha(nova) {
      const { error } = await sb.auth.updateUser({ password: nova });
      if (error) {
        if (/should be different|same/i.test(error.message)) throw new Error("A senha nova precisa ser diferente da atual.");
        if (/least|short|6/i.test(error.message)) throw new Error("A senha precisa ter pelo menos 6 caracteres.");
        throw erroAmigavel(error);
      }
    },

    async escolherEmpresa() {
      const lista = await rpc("cx_minhas_empresas");
      const minhas = (lista || []).filter((e) => !CFG.slug || e.slug === CFG.slug);
      empresa = minhas[0] || null;
      return empresa;
    },

    // ---------- movimentos ----------
    async movimentosEntre(ini, fim) {
      const { data, error } = await sb.from("cx_movimentos").select(COLS).eq("empresa_id", empresa.id)
        .is("excluido_em", null).gte("data", ini).lte("data", fim)
        .order("data", { ascending: false }).order("created_at", { ascending: false }).limit(5000);
      if (error) throw erroAmigavel(error);
      return data;
    },
    async pendentes() {
      const { data, error } = await sb.from("cx_movimentos").select(COLS).eq("empresa_id", empresa.id)
        .is("excluido_em", null).eq("pago", false).order("vencimento", { ascending: true, nullsFirst: false }).limit(2000);
      if (error) throw erroAmigavel(error);
      return data;
    },
    async recentes(n) {
      const { data, error } = await sb.from("cx_movimentos").select(COLS).eq("empresa_id", empresa.id)
        .is("excluido_em", null).order("created_at", { ascending: false }).limit(n || 8);
      if (error) throw erroAmigavel(error);
      return data;
    },
    async doContato(id) {
      const { data, error } = await sb.from("cx_movimentos").select(COLS).eq("empresa_id", empresa.id)
        .is("excluido_em", null).eq("contato_id", id).order("data", { ascending: false }).limit(500);
      if (error) throw erroAmigavel(error);
      return data;
    },
    async lixeira() {
      const desde = new Date(Date.now() - 60 * 864e5).toISOString();
      const { data, error } = await sb.from("cx_movimentos").select(COLS).eq("empresa_id", empresa.id)
        .not("excluido_em", "is", null).gte("excluido_em", desde).order("excluido_em", { ascending: false }).limit(300);
      if (error) throw erroAmigavel(error);
      return data;
    },
    async descricoesUsadas() {
      const { data, error } = await sb.from("cx_movimentos").select("tipo,descricao").eq("empresa_id", empresa.id)
        .is("excluido_em", null).order("created_at", { ascending: false }).limit(400);
      if (error) return [];
      return data;
    },
    salvarMovimento: (d) => rpc("cx_salvar_movimento", { p_empresa: empresa.id, p_dados: d }),
    excluirMovimento: (id) => rpc("cx_excluir_movimento", { p_id: id }),
    restaurarMovimento: (id) => rpc("cx_restaurar_movimento", { p_id: id }),
    baixar: (id, valor, data, forma) => rpc("cx_baixar_movimento", { p_id: id, p_valor: valor, p_data: data, p_forma: forma || null }),
    resumoMeses: (n) => rpc("cx_resumo_meses", { p_empresa: empresa.id, p_meses: n || 12 }),

    // ---------- clientes e fornecedores ----------
    async contatos() {
      const { data, error } = await sb.from("cx_contatos").select("id,tipo,nome,telefone,observacao,created_at")
        .eq("empresa_id", empresa.id).eq("ativo", true).order("nome").limit(5000);
      if (error) throw erroAmigavel(error);
      return data;
    },
    salvarContato: (d) => rpc("cx_salvar_contato", { p_empresa: empresa.id, p_dados: d }),
    excluirContato: (id) => rpc("cx_excluir_contato", { p_id: id }),

    // ---------- usuários (administrador) ----------
    usuarios: () => rpc("cx_listar_usuarios", { p_empresa: empresa.id }),
    async equipe(acao, dados) {
      const { data, error } = await sb.functions.invoke("cx-usuarios", { body: { action: acao, empresa_id: empresa.id, ...dados } });
      if (error) {
        let msg = "";
        try { msg = (await error.context.json()).mensagem; } catch { /* */ }
        throw new Error(msg || "Não foi possível concluir agora. Tente de novo.");
      }
      if (data && data.erro) throw new Error(data.mensagem || "Não deu certo.");
      return data;
    },

    // ---------- tempo real ----------
    aoMudar(fn) {
      if (canal) sb.removeChannel(canal);
      canal = sb.channel("cx-" + empresa.id)
        .on("postgres_changes", { event: "*", schema: "public", table: "cx_movimentos", filter: "empresa_id=eq." + empresa.id }, () => fn("movimentos"))
        .on("postgres_changes", { event: "*", schema: "public", table: "cx_contatos", filter: "empresa_id=eq." + empresa.id }, () => fn("contatos"))
        .subscribe();
    },
  };
})();
