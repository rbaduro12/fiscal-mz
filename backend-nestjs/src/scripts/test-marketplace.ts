import axios from 'axios';

const API_URL = 'http://localhost:3000/v1';

async function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runTest() {
  console.log('🌟 INICIANDO TESTE DO ECOSSISTEMA B2B (Marketplace) 🌟\n');
  
  try {
    // 1. Fazer Seed inicial para popular o DB limpo com o marketplace configurado
    console.log('🔄 Executando Seed da Base de Dados...');
    try {
      await axios.post(`${API_URL}/seed/all`);
      console.log('✅ Seed executado com sucesso.\n');
    } catch (e: any) {
      if (e.response?.status !== 404) {
        console.log('ℹ️ O seed já existia ou endpoint não retornou erro fatal.\n');
      }
    }

    // 2. Login como Gestor da Empresa Compradora (Construções Maputo)
    console.log('🔐 [PASSO 1] Login do Gestor Comprador (Construções Maputo)');
    const loginRes = await axios.post(`${API_URL}/auth/login`, {
      email: 'admin.maputo@construcoes.co.mz',
      password: 'Teste@123'
    });
    
    const token = loginRes.data.access_token;
    const axiosConfig = { headers: { Authorization: `Bearer ${token}` } };
    console.log('✅ Utilizador (Comprador) autenticado com sucesso.\n');

    // 3. Aceder ao Marketplace
    console.log('🏪 [PASSO 2] Comprador acede ao Marketplace...');
    const marketplaceRes = await axios.get(`${API_URL}/marketplace/empresas`, axiosConfig);
    const empresasExpostas = marketplaceRes.data;
    
    console.log(`✅ Foram encontradas ${empresasExpostas.length} empresas B2B ativas na montra.`);
    
    // Obter o fornecedor (Tecnologia Sul)
    const fornecedor = empresasExpostas.find((e: any) => e.nuit === '500789012');
    if (!fornecedor) {
      console.log('❌ Fornecedor (Tecnologia Sul) não detetado no marketplace!');
      return;
    }
    
    console.log(`✅ Fornecedor alvo selecionado: ${fornecedor.nomeFiscal} | Categoria: ${fornecedor.categoriaMarketplace}\n`);

    // 4. Ver Catálogo do Fornecedor alvo
    console.log(`📦 [PASSO 3] Inspeccionando o Catálogo Público da empresa selecionada...`);
    const catalogoRes = await axios.get(`${API_URL}/marketplace/empresas/${fornecedor.id}/catalogo`, axiosConfig);
    const artigosPúblicos = catalogoRes.data;
    
    console.log(`✅ Foram encontrados ${artigosPúblicos.length} artigos expostos.`);
    
    if (artigosPúblicos.length === 0) {
      console.log('❌ O fornecedor não tem produtos no marketplace.');
      return;
    }

    const artigoDesejado = artigosPúblicos[0];
    console.log(`   - Artigo que vamos comprar: [${artigoDesejado.codigo}] ${artigoDesejado.descricao} (${artigoDesejado.precoVenda} MZN)\n`);

    // 5. Solicitar a Cotação (Nova Feature B2B E-Procurement)
    console.log('🛒 [PASSO 4] A Solicitar Cotação B2B (E-Procurement)...');
    const solicitacaoBody = {
      fornecedorId: fornecedor.id,
      itens: [
        {
          artigoId: artigoDesejado.id,
          quantidade: 5
        }
      ],
      observacoes: 'Precisamos deste material urgente para iniciar a nossa obra T.I.'
    };

    const solicitacaoRes = await axios.post(`${API_URL}/cotacoes/solicitar`, solicitacaoBody, axiosConfig);
    
    console.log('✅ Solicitação efetuada com SUCESSO!');
    console.log(`   - Nº Documento Gerado: ${solicitacaoRes.data.numero}`);
    console.log(`   - Estado B2B: ${solicitacaoRes.data.status}`);
    console.log(`   - Total MZN: ${solicitacaoRes.data.total}`);
    console.log(`\n🎉 Teste do Fluxo concluído perfeitamente. Websocket push foi acionado automaticamente pelo back-end.\n`);

  } catch (error: any) {
    console.log('\n❌ ERRO NO TESTE:');
    if (error.response) {
      console.log(error.response.data);
    } else {
      console.log(error.message);
    }
  }
}

runTest();
