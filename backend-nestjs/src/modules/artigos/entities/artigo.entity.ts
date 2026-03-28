import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn, AfterLoad } from 'typeorm';
import { Empresa } from '../../empresas/entities/empresa.entity';
import { Entidade } from '../../entidades/entities/entidade.entity';
import { TipoOperacaoIVA } from '../../documentos/entities/documento.entity';

export enum TipoArtigo {
  PRODUTO = 'PRODUTO',
  SERVICO = 'SERVICO',
}

@Entity('artigos')
export class Artigo {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'empresa_id' })
  empresaId: string;

  @ManyToOne(() => Empresa)
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa;

  @Column({ length: 50 })
  codigo: string;

  @Column({ length: 255 })
  descricao: string;

  @Column({
    type: 'enum',
    enum: TipoArtigo,
    default: TipoArtigo.SERVICO,
  })
  tipo: TipoArtigo;

  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'preco_venda' })
  precoVenda: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, name: 'preco_custo' })
  precoCusto: number;

  // Stock
  @Column({ default: 0, name: 'stock_atual' })
  stockAtual: number;

  @Column({ default: 0, name: 'stock_minimo' })
  stockMinimo: number;

  @Column({ default: 0, name: 'stock_maximo' })
  stockMaximo: number;

  @Column({ length: 50, nullable: true })
  localizacao: string;

  @Column({ length: 10, default: 'UN' })
  unidade: string;

  @Column({
    type: 'enum',
    enum: TipoOperacaoIVA,
    default: TipoOperacaoIVA.TRIBUTAVEL_16,
    name: 'categoria_iva',
  })
  categoriaIva: TipoOperacaoIVA;

  @Column({ length: 20, nullable: true, name: 'conta_contabil' })
  contaContabil: string;

  @Column({ type: 'uuid',  nullable: true, name: 'fornecedor_id' })
  fornecedorId: string;

  @ManyToOne(() => Entidade)
  @JoinColumn({ name: 'fornecedor_id' })
  fornecedor: Entidade;

  @Column({ default: false, name: 'publico_em_marketplace' })
  publicoEmMarketplace: boolean;

  @Column({ default: true })
  ativo: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Campos virtuais para compatibilidade com frontend
  precoUnitario: number;
  ivaPercent: number;

  @AfterLoad()
  setVirtualFields() {
    this.precoUnitario = this.precoVenda;
    
    // Mapear categoriaIva para percentual
    const ivaMap: Record<string, number> = {
      'TRIBUTAVEL_16': 16,
      'TRIBUTAVEL_10': 10,
      'TRIBUTAVEL_5': 5,
      'ISENTO': 0,
      'NAO_APLICAVEL': 0,
    };
    this.ivaPercent = ivaMap[this.categoriaIva] || 16;
  }
}
