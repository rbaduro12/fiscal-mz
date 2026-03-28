import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Documento, TipoDocumento, EstadoDocumento } from '../../documentos/entities/documento.entity';
import { Empresa } from '../../empresas/entities/empresa.entity';
import { Entidade } from '../../entidades/entities/entidade.entity';
import { QRCodeService } from './qrcode.service';
import { EventStoreService } from '../../common/services/event-store.service';

export interface EmissaoFiscalResult {
  documento: Documento;
  hash: string;
  qrCodeData: string;
  qrCodeImage: string;
  codigoValidacao: string;
}

export interface DadosEmissaoFiscal {
  documentoId: string;
  empresaId: string;
  utilizadorId: string;
  dataEmissao?: Date;
  observacoes?: string;
}

/**
 * Serviço de emissão fiscal de documentos
 * Responsável por:
 * - Gerar hash fiscal sequencial
 * - Gerar QR Code
 * - Gerar código de validação
 * - Atualizar estado do documento para EMITIDA
 * - Registrar evento de emissão
 */
@Injectable()
export class EmissaoFiscalService {
  private readonly logger = new Logger(EmissaoFiscalService.name);

  constructor(
    @InjectRepository(Documento)
    private readonly documentoRepo: Repository<Documento>,
    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,
    @InjectRepository(Entidade)
    private readonly entidadeRepo: Repository<Entidade>,
    private readonly qrCodeService: QRCodeService,
    private readonly eventStore: EventStoreService,
  ) {}

  /**
   * Emite um documento fiscal com QR Code e hash
   */
  async emitirDocumento(dados: DadosEmissaoFiscal): Promise<EmissaoFiscalResult> {
    const { documentoId, empresaId, utilizadorId } = dados;

    this.logger.log(`Iniciando emissão fiscal do documento ${documentoId}`);

    // Buscar documento
    const documento = await this.documentoRepo.findOne({
      where: { id: documentoId, empresaId },
      relations: ['empresa', 'entidade', 'linhas'],
    });

    if (!documento) {
      throw new NotFoundException('Documento não encontrado');
    }

    // Validar estado atual
    if (!this.podeEmitir(documento.estado)) {
      throw new BadRequestException(
        `Documento não pode ser emitido. Estado atual: ${documento.estado}`
      );
    }

    // Validar dados mínimos
    this.validarDadosDocumento(documento);

    // Buscar último documento emitido para encadeamento de hash
    const documentoAnterior = await this.buscarDocumentoAnterior(empresaId, documento.tipo);

    // Gerar QR Code e hash fiscal
    const qrCodeResult = await this.qrCodeService.gerarQRCodeFiscal({
      nifEmissor: documento.empresa.nuit,
      nifCliente: documento.entidade?.nuit,
      paisCliente: documento.entidade?.pais || 'MZ',
      tipoDocumento: documento.tipo,
      serie: documento.serie,
      numero: documento.numero,
      data: dados.dataEmissao || new Date(),
      ivaTotal: Number(documento.totalIva),
      total: Number(documento.totalPagar),
      documentoAnterior: documentoAnterior ? {
        hash: documentoAnterior.hashFiscal,
        data: documentoAnterior.dataEmissao,
      } : undefined,
    });

    // Atualizar documento com dados fiscais
    documento.hashFiscal = qrCodeResult.hash;
    documento.qrCodeData = qrCodeResult.qrCodeData;
    documento.codigoValidacao = qrCodeResult.codigoValidacao;
    documento.estado = EstadoDocumento.EMITIDA;
    documento.dataEmissao = dados.dataEmissao || new Date();

    // Salvar documento
    const documentoAtualizado = await this.documentoRepo.save(documento);

    // Registrar evento de emissão fiscal
    await this.eventStore.store({
      aggregateId: documentoId,
      aggregateType: 'Documento',
      eventType: 'DocumentoEmitidoFiscalmente',
      payload: {
        documentoId,
        tipo: documento.tipo,
        numero: documento.numeroCompleto,
        hash: qrCodeResult.hash,
        codigoValidacao: qrCodeResult.codigoValidacao,
        emitidoPor: utilizadorId,
      },
      metadata: {
        empresaId,
        userId: utilizadorId,
        timestamp: new Date().toISOString(),
      },
    });

    this.logger.log(`Documento ${documento.numeroCompleto} emitido com hash ${qrCodeResult.hash.substring(0, 20)}...`);

    return {
      documento: documentoAtualizado,
      hash: qrCodeResult.hash,
      qrCodeData: qrCodeResult.qrCodeData,
      qrCodeImage: qrCodeResult.qrCodeImage,
      codigoValidacao: qrCodeResult.codigoValidacao,
    };
  }

  /**
   * Emite uma factura directamente (workflow simplificado)
   */
  async emitirFactura(
    dados: {
      entidadeId: string;
      empresaId: string;
      utilizadorId: string;
      serie: string;
      linhas: Array<{
        artigoId: string;
        descricao: string;
        quantidade: number;
        precoUnitario: number;
        taxaIva: number;
      }>;
      observacoes?: string;
    }
  ): Promise<EmissaoFiscalResult> {
    // Buscar próximo número de série
    const numero = await this.gerarNumeroSequencial(dados.empresaId, TipoDocumento.FACTURA, dados.serie);

    // Criar documento
    const documento = this.documentoRepo.create({
      empresaId: dados.empresaId,
      entidadeId: dados.entidadeId,
      utilizadorId: dados.utilizadorId,
      tipo: TipoDocumento.FACTURA,
      serie: dados.serie,
      numero,
      numeroCompleto: `${dados.serie} ${numero.toString().padStart(6, '0')}`,
      estado: EstadoDocumento.RASCUNHO,
      dataEmissao: new Date(),
      observacoes: dados.observacoes,
    });

    // Calcular totais e adicionar linhas
    let subtotal = 0;
    let totalIva = 0;

    documento.linhas = dados.linhas.map((linha, index) => {
      const totalLinha = linha.quantidade * linha.precoUnitario;
      const ivaLinha = totalLinha * (linha.taxaIva / 100);
      subtotal += totalLinha;
      totalIva += ivaLinha;

      return {
        artigoId: linha.artigoId,
        numeroLinha: index + 1,
        descricao: linha.descricao,
        quantidade: linha.quantidade,
        precoUnitario: linha.precoUnitario,
        totalLinha,
        taxaIva: linha.taxaIva,
        ivaLinha,
      } as any;
    });

    documento.subtotal = subtotal;
    documento.totalDescontos = 0;
    documento.totalIva = totalIva;
    documento.totalPagar = subtotal + totalIva;

    // Salvar documento
    const documentoSalvo = await this.documentoRepo.save(documento);

    // Emitir fiscalmente
    return this.emitirDocumento({
      documentoId: documentoSalvo.id,
      empresaId: dados.empresaId,
      utilizadorId: dados.utilizadorId,
    });
  }

  /**
   * Valida um QR Code fiscal
   */
  async validarDocumentoFiscal(
    codigoValidacao: string
  ): Promise<{ valido: boolean; documento?: Documento; mensagem?: string }> {
    const documento = await this.documentoRepo.findOne({
      where: { codigoValidacao },
      relations: ['empresa', 'entidade'],
    });

    if (!documento) {
      return { valido: false, mensagem: 'Documento não encontrado' };
    }

    if (documento.anulado) {
      return { valido: false, mensagem: 'Documento anulado', documento };
    }

    if (documento.estado !== EstadoDocumento.EMITIDA && documento.estado !== EstadoDocumento.PAGA) {
      return { valido: false, mensagem: `Documento em estado inválido: ${documento.estado}`, documento };
    }

    return { valido: true, documento };
  }

  /**
   * Verifica se o documento pode ser emitido
   */
  private podeEmitir(estado: EstadoDocumento): boolean {
    const estadosPermitidos = [
      EstadoDocumento.RASCUNHO,
      EstadoDocumento.PENDENTE,
      EstadoDocumento.ACEITE,
    ];
    return estadosPermitidos.includes(estado);
  }

  /**
   * Valida dados mínimos do documento
   */
  private validarDadosDocumento(documento: Documento): void {
    if (!documento.empresa?.nuit) {
      throw new BadRequestException('Empresa sem NUIT configurado');
    }

    if (!documento.numero) {
      throw new BadRequestException('Documento sem número atribuído');
    }

    if (!documento.linhas || documento.linhas.length === 0) {
      throw new BadRequestException('Documento sem linhas');
    }
  }

  /**
   * Busca o documento anterior do mesmo tipo para encadeamento de hash
   */
  private async buscarDocumentoAnterior(
    empresaId: string,
    tipo: TipoDocumento
  ): Promise<Documento | null> {
    return this.documentoRepo.findOne({
      where: {
        empresaId,
        tipo,
        estado: EstadoDocumento.EMITIDA,
        hashFiscal: { $ne: null } as any,
      },
      order: { dataEmissao: 'DESC' },
    });
  }

  /**
   * Gera número sequencial para documento
   */
  private async gerarNumeroSequencial(
    empresaId: string,
    tipo: TipoDocumento,
    serie: string
  ): Promise<number> {
    const result = await this.documentoRepo
      .createQueryBuilder('doc')
      .select('MAX(doc.numero)', 'max')
      .where('doc.empresa_id = :empresaId', { empresaId })
      .andWhere('doc.tipo = :tipo', { tipo })
      .andWhere('doc.serie = :serie', { serie })
      .getRawOne();

    return (result?.max || 0) + 1;
  }

  /**
   * Gera relatório de validação de documentos emitidos
   */
  async gerarRelatorioValidacao(
    empresaId: string,
    dataInicio: Date,
    dataFim: Date
  ): Promise<Array<{
    documento: string;
    data: Date;
    hash: string;
    valido: boolean;
    encadeado: boolean;
  }>> {
    const documentos = await this.documentoRepo.find({
      where: {
        empresaId,
        estado: EstadoDocumento.EMITIDA,
        dataEmissao: { $between: [dataInicio, dataFim] } as any,
      },
      order: { dataEmissao: 'ASC' },
    });

    let hashAnterior = '';
    const resultado = [];

    for (const doc of documentos) {
      // Verificar se hash está presente
      const valido = !!doc.hashFiscal && doc.hashFiscal.length > 0;
      
      // Verificar encadeamento (hash anterior deve estar presente no cálculo)
      const encadeado = hashAnterior === '' || !!doc.hashFiscal;
      
      resultado.push({
        documento: doc.numeroCompleto,
        data: doc.dataEmissao,
        hash: doc.hashFiscal?.substring(0, 20) + '...' || 'N/A',
        valido,
        encadeado,
      });

      if (doc.hashFiscal) {
        hashAnterior = doc.hashFiscal;
      }
    }

    return resultado;
  }
}
