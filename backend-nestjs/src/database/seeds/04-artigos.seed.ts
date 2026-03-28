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
    // =====================================================
    {
      codigo: 'CM001',
      descricao: 'Construção de Residência - m2',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 85000,
      precoCusto: 65000,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '400123456',
    },
    {
      codigo: 'CM002',
      descricao: 'Reforma Comercial - Projeto Completo',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 250000,
      precoCusto: 180000,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '400123456',
    },
    {
      codigo: 'CM003',
      descricao: 'Cimento Portland 50kg',
      tipo: TipoArtigo.PRODUTO,
      precoVenda: 750,
      precoCusto: 580,
      stockAtual: 500,
      stockMinimo: 100,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '400123456',
    },
    {
      codigo: 'CM004',
      descricao: 'Tijolo Cerâmico (milheiro)',
      tipo: TipoArtigo.PRODUTO,
      precoVenda: 12500,
      precoCusto: 9800,
      stockAtual: 200,
      stockMinimo: 50,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '400123456',
    },
    {
      codigo: 'CM005',
      descricao: 'Mão de Obra Especializada - Dia',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 3500,
      precoCusto: 2000,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '400123456',
    },

    // =====================================================
    // EMPRESA 2: Tecnologia Sul, SA (NUIT: 500789012)
    // =====================================================
    {
      codigo: 'TS001',
      descricao: 'Licença Software ERP - Anual',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 45000,
      precoCusto: 0,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '500789012',
    },
    {
      codigo: 'TS002',
      descricao: 'Consultoria TI - Hora',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 7500,
      precoCusto: 0,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '500789012',
    },
    {
      codigo: 'TS003',
      descricao: 'Computador Desktop i5/16GB/SSD',
      tipo: TipoArtigo.PRODUTO,
      precoVenda: 65000,
      precoCusto: 52000,
      stockAtual: 50,
      stockMinimo: 10,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '500789012',
    },
    {
      codigo: 'TS004',
      descricao: 'Notebook Empresarial i7/32GB',
      tipo: TipoArtigo.PRODUTO,
      precoVenda: 95000,
      precoCusto: 78000,
      stockAtual: 30,
      stockMinimo: 5,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '500789012',
    },
    {
      codigo: 'TS005',
      descricao: 'Instalação e Configuração de Rede',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 35000,
      precoCusto: 0,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '500789012',
    },

    // =====================================================
    // EMPRESA 3: ABC Comercial, Lda (NUIT: 400987654)
    // =====================================================
    {
      codigo: 'ABC001',
      descricao: 'Consultoria Fiscal - Hora',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 5000,
      precoCusto: 0,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '400987654',
    },
    {
      codigo: 'ABC002',
      descricao: 'Despacho Aduaneiro',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 15000,
      precoCusto: 0,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '400987654',
    },
    {
      codigo: 'ABC003',
      descricao: 'Contabilidade Mensal - Empresa',
      tipo: TipoArtigo.SERVICO,
      precoVenda: 25000,
      precoCusto: 0,
      stockAtual: 0,
      stockMinimo: 0,
      categoriaIva: TipoOperacaoIVA.TRIBUTAVEL_16,
      empresaNuit: '400987654',
    },
  ];

  for (const artData of artigos) {
    const empresa = empresas.find(e => e.nuit === artData.empresaNuit);
    
    if (!empresa) {
      console.log(`⚠️  Empresa não encontrada para artigo: ${artData.descricao}`);
      continue;
    }

    const exists = await artigoRepo.findOne({
      where: { 
        codigo: artData.codigo,
        empresaId: empresa.id 
      },
    });

    if (!exists) {
      const artigo = artigoRepo.create({
        ...artData,
        empresaId: empresa.id,
        ativo: true,
        publicoEmMarketplace: true,
      });

      await artigoRepo.save(artigo);
      console.log(`✅ Artigo criado: ${artigo.descricao} (${artigo.codigo}) - ${empresa.nomeFiscal}`);
    } else {
      console.log(`⏭️  Artigo já existe: ${artData.descricao}`);
    }
  }
}
