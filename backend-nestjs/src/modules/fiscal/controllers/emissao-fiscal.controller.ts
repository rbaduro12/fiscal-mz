import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Query,
  UseGuards,
  Req,
  Res,
  HttpStatus,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EmissaoFiscalService } from '../services/emissao-fiscal.service';
import { QRCodeService } from '../services/qrcode.service';
import { FacturaPdfService } from '../services/factura-pdf.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { Documento } from '../../documentos/entities/documento.entity';
import { Empresa } from '../../empresas/entities/empresa.entity';
import { Entidade } from '../../entidades/entities/entidade.entity';

/**
 * Controller para emissão fiscal de documentos
 * Endpoints para emitir documentos com QR Code e hash fiscal
 */
@Controller('fiscal/emissao')
@UseGuards(JwtAuthGuard)
export class EmissaoFiscalController {
  private readonly logger = new Logger(EmissaoFiscalController.name);

  constructor(
    private readonly emissaoService: EmissaoFiscalService,
    private readonly qrCodeService: QRCodeService,
    private readonly facturaPdfService: FacturaPdfService,
    @InjectRepository(Documento)
    private readonly documentoRepo: Repository<Documento>,
    @InjectRepository(Empresa)
    private readonly empresaRepo: Repository<Empresa>,
    @InjectRepository(Entidade)
    private readonly entidadeRepo: Repository<Entidade>,
  ) {}

  /**
   * Emitir documento fiscalmente (gera QR Code, hash e código de validação)
   * POST /fiscal/emissao/:documentoId/emitir
   */
  @Post(':documentoId/emitir')
  async emitirDocumento(
    @Param('documentoId') documentoId: string,
    @Req() req: any,
  ) {
    const { empresaId, userId } = req.user;
    
    this.logger.log(`Emitindo documento ${documentoId} para empresa ${empresaId}`);

    try {
      const resultado = await this.emissaoService.emitirDocumento({
        documentoId,
        empresaId,
        utilizadorId: userId,
      });

      return {
        success: true,
        message: 'Documento emitido fiscalmente com sucesso',
        data: {
          documentoId: resultado.documento.id,
          numero: resultado.documento.numeroCompleto,
          hash: resultado.hash,
          codigoValidacao: resultado.codigoValidacao,
          qrCodeData: resultado.qrCodeData,
          qrCodeImage: resultado.qrCodeImage,
          dataEmissao: resultado.documento.dataEmissao,
        },
      };
    } catch (error) {
      this.logger.error(`Erro ao emitir documento: ${error.message}`, error.stack);
      throw new HttpException(
        error.message || 'Erro ao emitir documento',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Emitir factura directamente (workflow simplificado)
   * POST /fiscal/emissao/factura
   */
  @Post('factura')
  async emitirFactura(
    @Body() dados: {
      entidadeId: string;
      serie: string;
      linhas: Array<{
        artigoId: string;
        descricao: string;
        quantidade: number;
        precoUnitario: number;
        taxaIva: number;
      }>;
      observacoes?: string;
    },
    @Req() req: any,
  ) {
    const { empresaId, userId } = req.user;

    this.logger.log(`Emitindo factura directa para entidade ${dados.entidadeId}`);

    try {
      const resultado = await this.emissaoService.emitirFactura({
        entidadeId: dados.entidadeId,
        empresaId,
        utilizadorId: userId,
        serie: dados.serie,
        linhas: dados.linhas,
        observacoes: dados.observacoes,
      });

      return {
        success: true,
        message: 'Factura emitida com sucesso',
        data: {
          documentoId: resultado.documento.id,
          numero: resultado.documento.numeroCompleto,
          hash: resultado.hash,
          codigoValidacao: resultado.codigoValidacao,
          qrCodeData: resultado.qrCodeData,
          qrCodeImage: resultado.qrCodeImage,
          total: resultado.documento.totalPagar,
        },
      };
    } catch (error) {
      this.logger.error(`Erro ao emitir factura: ${error.message}`, error.stack);
      throw new HttpException(
        error.message || 'Erro ao emitir factura',
        error.status || HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Validar documento fiscal por código de validação
   * GET /fiscal/emissao/validar?codigo=XXXX
   * Endpoint público (não requer autenticação)
   */
  @Get('validar')
  async validarDocumento(
    @Query('codigo') codigoValidacao: string,
  ) {
    if (!codigoValidacao) {
      throw new HttpException('Código de validação é obrigatório', HttpStatus.BAD_REQUEST);
    }

    this.logger.log(`Validando documento com código ${codigoValidacao}`);

    try {
      const resultado = await this.emissaoService.validarDocumentoFiscal(codigoValidacao);

      if (!resultado.valido) {
        return {
          success: false,
          valido: false,
          mensagem: resultado.mensagem,
        };
      }

      return {
        success: true,
        valido: true,
        documento: {
          numero: resultado.documento.numeroCompleto,
          tipo: resultado.documento.tipo,
          dataEmissao: resultado.documento.dataEmissao,
          empresa: resultado.documento.empresa?.nomeFiscal,
          entidade: resultado.documento.entidade?.nome,
          total: resultado.documento.totalPagar,
          estado: resultado.documento.estado,
        },
      };
    } catch (error) {
      this.logger.error(`Erro ao validar documento: ${error.message}`, error.stack);
      throw new HttpException(
        'Erro ao validar documento',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Obter QR Code de um documento
   * GET /fiscal/emissao/:documentoId/qrcode
   */
  @Get(':documentoId/qrcode')
  async obterQRCode(
    @Param('documentoId') documentoId: string,
    @Req() req: any,
  ) {
    const { empresaId } = req.user;

    this.logger.log(`Obtendo QR Code do documento ${documentoId}`);

    // Buscar documento e retornar dados do QR Code
    // Implementação simplificada - idealmente buscar do repositório
    return {
      success: true,
      message: 'QR Code obtido com sucesso',
      data: {
        documentoId,
        // qrCodeImage: ...
      },
    };
  }

  /**
   * Gerar relatório de validação de documentos emitidos
   * GET /fiscal/emissao/relatorio-validacao
   */
  @Get('relatorio-validacao')
  async gerarRelatorioValidacao(
    @Query('dataInicio') dataInicio: string,
    @Query('dataFim') dataFim: string,
    @Req() req: any,
  ) {
    const { empresaId } = req.user;

    if (!dataInicio || !dataFim) {
      throw new HttpException('Datas de início e fim são obrigatórias', HttpStatus.BAD_REQUEST);
    }

    this.logger.log(`Gerando relatório de validação de ${dataInicio} a ${dataFim}`);

    try {
      const relatorio = await this.emissaoService.gerarRelatorioValidacao(
        empresaId,
        new Date(dataInicio),
        new Date(dataFim),
      );

      return {
        success: true,
        data: {
          periodo: { inicio: dataInicio, fim: dataFim },
          totalDocumentos: relatorio.length,
          documentosValidos: relatorio.filter(d => d.valido).length,
          documentos: relatorio,
        },
      };
    } catch (error) {
      this.logger.error(`Erro ao gerar relatório: ${error.message}`, error.stack);
      throw new HttpException(
        'Erro ao gerar relatório de validação',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Validar string de QR Code
   * POST /fiscal/emissao/validar-qrcode
   */
  @Post('validar-qrcode')
  async validarQRCodeString(
    @Body('qrCode') qrCodeString: string,
  ) {
    if (!qrCodeString) {
      throw new HttpException('QR Code é obrigatório', HttpStatus.BAD_REQUEST);
    }

    const valido = this.qrCodeService.validarQRCode(qrCodeString);
    const dados = this.qrCodeService.extrairDadosQRCode(qrCodeString);

    return {
      success: true,
      valido,
      dados,
    };
  }

  /**
   * Download PDF da factura
   * GET /fiscal/emissao/:documentoId/pdf
   */
  @Get(':documentoId/pdf')
  async downloadPDFFactura(
    @Param('documentoId') documentoId: string,
    @Req() req: any,
    @Res() res: Response,
  ) {
    const { empresaId } = req.user;

    this.logger.log(`Gerando PDF da factura ${documentoId}`);

    try {
      // Buscar documento
      const documento = await this.documentoRepo.findOne({
        where: { id: documentoId, empresaId },
        relations: ['linhas'],
      });

      if (!documento) {
        throw new HttpException('Documento não encontrado', HttpStatus.NOT_FOUND);
      }

      // Buscar empresa
      const empresa = await this.empresaRepo.findOne({
        where: { id: empresaId },
      });

      if (!empresa) {
        throw new HttpException('Empresa não encontrada', HttpStatus.NOT_FOUND);
      }

      // Buscar entidade
      const entidade = documento.entidadeId 
        ? await this.entidadeRepo.findOne({ where: { id: documento.entidadeId } })
        : null;

      // Gerar PDF
      const pdfBuffer = await this.facturaPdfService.gerarPDFFactura(
        documento,
        empresa,
        entidade,
      );

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="factura-${documento.numeroCompleto?.replace(/\s/g, '-') || documentoId}.pdf"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      res.end(pdfBuffer);
    } catch (error) {
      this.logger.error(`Erro ao gerar PDF: ${error.message}`, error.stack);
      throw new HttpException(
        `Erro ao gerar PDF: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
