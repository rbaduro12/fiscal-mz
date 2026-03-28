import { DataSource } from 'typeorm';
import { Empresa, RegimeIVA } from '../../modules/empresas/entities/empresa.entity';

export async function seedEmpresas(dataSource: DataSource): Promise<void> {
  const empresaRepo = dataSource.getRepository(Empresa);

  const empresas = [
    // Empresa 1: Construções Maputo, Lda (solicitada)
    {
      nuit: '400123456',
      nomeFiscal: 'Construções Maputo, Lda',
      nomeComercial: 'Construções Maputo',
      regime: RegimeIVA.NORMAL,
      endereco: 'Avenida Eduardo Mondlane, 1234',
      cidade: 'Maputo',
      provincia: 'Maputo',
      email: 'geral@construcoesmaputo.co.mz',
      telefone: '+258 84 123 4567',
      prazoPagamentoDias: 30,
      ativo: true,
      marketplaceVisivel: true,
      categoriaMarketplace: 'Construção Civil e Imobiliária',
      descricaoCurta: 'Referência na construção civil e materiais em Moçambique',
    },
    // Empresa 2: Tecnologia Sul, SA (solicitada)
    {
      nuit: '500789012',
      nomeFiscal: 'Tecnologia Sul, SA',
      nomeComercial: 'TecSul',
      regime: RegimeIVA.NORMAL,
      endereco: 'Rua dos Pioneiros, 567',
      cidade: 'Matola',
      provincia: 'Maputo',
      email: 'geral@tecsul.co.mz',
      telefone: '+258 84 789 0123',
      prazoPagamentoDias: 45,
      ativo: true,
      marketplaceVisivel: true,
      categoriaMarketplace: 'Tecnologia da Informação',
      descricaoCurta: 'Fornecemos ERP corporativo e soluções completas de T.I.',
    },
    // Empresa 3: ABC Comercial (existente)
    {
      nuit: '400987654',
      nomeFiscal: 'ABC Comercial, Lda',
      nomeComercial: 'ABC Comercial',
      regime: RegimeIVA.NORMAL,
      cidade: 'Maputo',
      email: 'geral@abc.co.mz',
      telefone: '+258 84 123 4567',
      prazoPagamentoDias: 30,
      ativo: true,
      marketplaceVisivel: true,
      categoriaMarketplace: 'Consultoria e Comércio',
      descricaoCurta: 'Soluções logísticas e de despacho desde 2010',
    },
  ];

  for (const empresaData of empresas) {
    const exists = await empresaRepo.findOne({
      where: { nuit: empresaData.nuit },
    });

    if (!exists) {
      const empresa = empresaRepo.create(empresaData);
      await empresaRepo.save(empresa);
      console.log(`✅ Empresa criada: ${empresa.nomeFiscal} (${empresa.nuit})`);
    } else {
      console.log(`⏭️  Empresa já existe: ${empresaData.nomeFiscal}`);
    }
  }
}
