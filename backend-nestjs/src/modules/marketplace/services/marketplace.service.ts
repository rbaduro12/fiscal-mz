import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Empresa } from '../../empresas/entities/empresa.entity';
import { Artigo } from '../../artigos/entities/artigo.entity';

@Injectable()
export class MarketplaceService {
  private readonly logger = new Logger(MarketplaceService.name);

  constructor(
    @InjectRepository(Empresa)
    private empresaRepo: Repository<Empresa>,
    @InjectRepository(Artigo)
    private artigoRepo: Repository<Artigo>,
  ) {}

  /**
   * Retorna todas as empresas catalogadas no marketplace.
   */
  async listarEmpresas(categoria?: string): Promise<Empresa[]> {
    this.logger.log(`Listando empresas no Marketplace (Categoria: ${categoria || 'Todas'})`);
    const qb = this.empresaRepo.createQueryBuilder('empresa')
      .select([
        'empresa.id',
        'empresa.nuit',
        'empresa.nomeFiscal',
        'empresa.nomeComercial',
        'empresa.categoriaMarketplace',
        'empresa.descricaoCurta',
        'empresa.cidade',
        'empresa.provincia',
        'empresa.telefone',
        'empresa.email'
      ])
      .where('empresa.marketplaceVisivel = :visivel', { visivel: true })
      .andWhere('empresa.ativo = :ativo', { ativo: true });

    if (categoria) {
      qb.andWhere('empresa.categoriaMarketplace = :categoria', { categoria });
    }

    return qb.getMany();
  }

  /**
   * Retorna o catálogo ativo de uma empresa
   */
  async obterCatalogo(empresaId: string): Promise<{ empresa: any, artigos: Artigo[] }> {
    this.logger.log(`Obtendo catálogo ativo da empresa ${empresaId}`);
    
    // Validar se Empresa existe e é Publica
    const empresa = await this.empresaRepo.findOne({ 
      where: { id: empresaId, marketplaceVisivel: true, ativo: true } 
    });

    if (!empresa) {
      throw new NotFoundException('Empresa não encontrada ou não visível no marketplace.');
    }

    const artigos = await this.artigoRepo.find({
      where: {
        empresaId: empresa.id,
        publicoEmMarketplace: true,
        ativo: true
      },
      select: [
        'id',
        'codigo',
        'descricao',
        'tipo',
        'precoVenda',
        'unidade',
        'stockAtual'
      ],
      order: {
        descricao: 'ASC'
      }
    });

    return {
      empresa: {
        id: empresa.id,
        nomeFiscal: empresa.nomeFiscal,
        nuit: empresa.nuit,
        cidade: empresa.cidade,
        categoriaMarketplace: empresa.categoriaMarketplace,
        descricaoCurta: empresa.descricaoCurta,
      },
      artigos
    };
  }

  /**
   * Listar todas categorias ativas
   */
  async listarCategorias(): Promise<string[]> {
    const raw = await this.empresaRepo.createQueryBuilder('empresa')
      .select('DISTINCT(empresa.categoriaMarketplace)', 'categoria')
      .where('empresa.marketplaceVisivel = :visivel', { visivel: true })
      .andWhere('empresa.categoriaMarketplace IS NOT NULL')
      .getRawMany();

    return raw.map(r => r.categoria);
  }
}
