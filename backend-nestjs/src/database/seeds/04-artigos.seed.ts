import { DataSource } from 'typeorm';
import { Artigo, TipoArtigo } from '../../modules/artigos/entities/artigo.entity';
import { Empresa } from '../../modules/empresas/entities/empresa.entity';
import { TipoOperacaoIVA } from '../../modules/documentos/entities/documento.entity';

export async function seedArtigos(dataSource: DataSource): Promise<void> {
  const artigoRepo = dataSource.getRepository(Artigo);
  const empresaRepo = dataSource.getRepository(Empresa);

  const empresas = await empresaRepo.find();

  if (empresas.length === 0) {
    console.log('⚠️  Nenhuma empresa encontrada.');
    return;
  }

  // ============================================
  // ARTIGOS POR EMPRESA - CADA EMPRESA TEM OS SEUS
  // ============================================
  
  const artigos = [
    // =====================================================
    // EMPRESA 1: Construções Maputo, Lda (NUIT: 400123456)
    // Especializada em Construção Civil (Produtos físicos e Serviços)
    // =====================================================
    { codigo: 'CM001', descricao: 'Construção de Residência - m2', tipo: TipoArtigo.SERVICO, precoVenda: 85000, precoCusto: 65000, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM002', descricao: 'Reforma Comercial - Projeto Completo', tipo: TipoArtigo.SERVICO, precoVenda: 250000, precoCusto: 180000, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM003', descricao: 'Cimento Portland 50kg', tipo: TipoArtigo.PRODUTO, precoVenda: 750, precoCusto: 580, stockAtual: 500, stockMinimo: 100, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM004', descricao: 'Tijolo Cerâmico (milheiro)', tipo: TipoArtigo.PRODUTO, precoVenda: 12500, precoCusto: 9800, stockAtual: 200, stockMinimo: 50, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM005', descricao: 'Mão de Obra Especializada - Dia', tipo: TipoArtigo.SERVICO, precoVenda: 3500, precoCusto: 2000, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM006', descricao: 'Areia Lavada (Camião 5m3)', tipo: TipoArtigo.PRODUTO, precoVenda: 8000, precoCusto: 5000, stockAtual: 45, stockMinimo: 10, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM007', descricao: 'Pedra Brita 100kg', tipo: TipoArtigo.PRODUTO, precoVenda: 2500, precoCusto: 1800, stockAtual: 300, stockMinimo: 50, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM008', descricao: 'Ferro de Betão 12mm x 12m', tipo: TipoArtigo.PRODUTO, precoVenda: 1500, precoCusto: 1100, stockAtual: 850, stockMinimo: 100, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM009', descricao: 'Tinta Acrílica Exterior 20L', tipo: TipoArtigo.PRODUTO, precoVenda: 8500, precoCusto: 6000, stockAtual: 80, stockMinimo: 20, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },
    { codigo: 'CM010', descricao: 'Aluguer de Betoneira - Dia', tipo: TipoArtigo.SERVICO, precoVenda: 5500, precoCusto: 1200, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400123456' },

    // =====================================================
    // EMPRESA 2: Tecnologia Sul, SA (NUIT: 500789012)
    // Especializada em Informática (IT Hardware e Software)
    // =====================================================
    { codigo: 'TS001', descricao: 'Licença Software ERP - Anual', tipo: TipoArtigo.SERVICO, precoVenda: 45000, precoCusto: 0, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS002', descricao: 'Consultoria TI - Hora', tipo: TipoArtigo.SERVICO, precoVenda: 7500, precoCusto: 0, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS003', descricao: 'Computador Desktop i5/16GB/SSD', tipo: TipoArtigo.PRODUTO, precoVenda: 65000, precoCusto: 52000, stockAtual: 50, stockMinimo: 10, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS004', descricao: 'Notebook Empresarial i7/32GB', tipo: TipoArtigo.PRODUTO, precoVenda: 95000, precoCusto: 78000, stockAtual: 30, stockMinimo: 5, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS005', descricao: 'Instalação e Configuração de Rede', tipo: TipoArtigo.SERVICO, precoVenda: 35000, precoCusto: 0, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS006', descricao: 'Servidor Rack 1U Xeon 64GB', tipo: TipoArtigo.PRODUTO, precoVenda: 215000, precoCusto: 160000, stockAtual: 12, stockMinimo: 2, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS007', descricao: 'Switch Gigabit PoE 24 Portas', tipo: TipoArtigo.PRODUTO, precoVenda: 32000, precoCusto: 25000, stockAtual: 25, stockMinimo: 5, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS008', descricao: 'Monitor LED 27 polegadas Full HD', tipo: TipoArtigo.PRODUTO, precoVenda: 18500, precoCusto: 14000, stockAtual: 75, stockMinimo: 15, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS009', descricao: 'Teclado e Mouse sem fios', tipo: TipoArtigo.PRODUTO, precoVenda: 2500, precoCusto: 1200, stockAtual: 120, stockMinimo: 30, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },
    { codigo: 'TS010', descricao: 'Manutenção de Hardware - Hora', tipo: TipoArtigo.SERVICO, precoVenda: 4500, precoCusto: 1800, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '500789012' },

    // =====================================================
    // EMPRESA 3: ABC Comercial, Lda (NUIT: 400987654)
    // Especializada em Logística, Comércio Geral e Consultoria
    // =====================================================
    { codigo: 'ABC001', descricao: 'Consultoria Fiscal - Hora', tipo: TipoArtigo.SERVICO, precoVenda: 5000, precoCusto: 0, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { codigo: 'ABC002', descricao: 'Despacho Aduaneiro', tipo: TipoArtigo.SERVICO, precoVenda: 15000, precoCusto: 0, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { codigo: 'ABC003', descricao: 'Contabilidade Mensal - Empresa', tipo: TipoArtigo.SERVICO, precoVenda: 25000, precoCusto: 0, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { codigo: 'ABC004', descricao: 'Frete Terrestre (Por Km)', tipo: TipoArtigo.SERVICO, precoVenda: 150, precoCusto: 85, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { codigo: 'ABC005', descricao: 'Cadeira de Escritório Ergonômica', tipo: TipoArtigo.PRODUTO, precoVenda: 12500, precoCusto: 8000, stockAtual: 60, stockMinimo: 10, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { codigo: 'ABC006', descricao: 'Mesa de Reunião 8 lugares', tipo: TipoArtigo.PRODUTO, precoVenda: 35000, precoCusto: 22000, stockAtual: 15, stockMinimo: 3, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { resfriador: true, codigo: 'ABC007', descricao: 'Bebedouro de Água Industrial', tipo: TipoArtigo.PRODUTO, precoVenda: 18000, precoCusto: 12000, stockAtual: 40, stockMinimo: 5, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { codigo: 'ABC008', descricao: 'Arquivo Metálico 4 Gavetas', tipo: TipoArtigo.PRODUTO, precoVenda: 16500, precoCusto: 10500, stockAtual: 28, stockMinimo: 5, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { codigo: 'ABC009', descricao: 'Auditoria Anual Externa', tipo: TipoArtigo.SERVICO, precoVenda: 120000, precoCusto: 45000, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
    { codigo: 'ABC010', descricao: 'Serviço de Limpeza Corporativa - Mês', tipo: TipoArtigo.SERVICO, precoVenda: 45000, precoCusto: 25000, stockAtual: 0, stockMinimo: 0, categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16, empresaNuit: '400987654' },
  ];

  for (const artData of artigos) {
    const empresa = empresas.find(e => e.nuit === artData.empresaNuit);
    
    if (!empresa) {
      console.log(`⚠️  Empresa não encontrada para artigo: ${artData.descricao}`);
      continue;
    }

    const { empresaNuit, ...artigoInput } = artData;

    const exists = await artigoRepo.findOne({
      where: { 
        codigo: artigoInput.codigo,
        empresaId: empresa.id 
      },
    });

    if (!exists) {
      const artigo = artigoRepo.create({
        ...artigoInput,
        empresaId: empresa.id,
        ativo: true,
        publicoEmMarketplace: true,
      });

      await artigoRepo.save(artigo);
      console.log(`✅ Artigo/Serviço criado: ${artigo.descricao} (${artigo.codigo}) - ${empresa.nomeFiscal}`);
    } else {
      console.log(`⏭️  Artigo já existe: ${artData.descricao}`);
    }
  }
}
