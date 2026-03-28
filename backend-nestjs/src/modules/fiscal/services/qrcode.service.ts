import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as QRCode from 'qrcode';

export interface DadosQRCode {
  nifEmissor: string;
  nifCliente: string;
  paisCliente: string;
  tipoDocumento: string;
  documento: string;
  data: string;
  ivaTotal: number;
  total: number;
  hash: string;
  certificado: string;
  pos: number;
}

export interface QRCodeResult {
  hash: string;
  qrCodeData: string;
  qrCodeImage: string;
  codigoValidacao: string;
  dados: DadosQRCode;
}

/**
 * Serviço de geração de QR Code fiscal conforme especificações de Moçambique
 * 
 * Estrutura do QR Code (formato SAFT-PT inspirado):
 * NIF_EMISSOR;NIF_CLIENTE;PAIS_CLIENTE;TIPO_DOC;NUM_DOC;DATA;TOTAL_IVA;TOTAL;HASH;CERTIFICADO;POS
 */
@Injectable()
export class QRCodeService {
  private readonly logger = new Logger(QRCodeService.name);
  
  // Chave privada simulada para hash (em produção, virá do certificado digital)
  private readonly chavePrivada: string;
  // Número do certificado ATCUD (em produção, fornecido pela autoridade fiscal)
  private readonly certificadoATCUD: string;

  constructor(private readonly configService: ConfigService) {
    this.chavePrivada = this.configService.get<string>('FISCAL_PRIVATE_KEY') || 'CHAVE_PRIVADA_SIMULADA';
    this.certificadoATCUD = this.configService.get<string>('FISCAL_CERTIFICATE') || 'ATCUD000000';
  }

  /**
   * Gera o QR Code fiscal completo
   */
  async gerarQRCodeFiscal(
    dados: {
      nifEmissor: string;
      nifCliente?: string;
      paisCliente?: string;
      tipoDocumento: string;
      serie: string;
      numero: number;
      data: Date;
      ivaTotal: number;
      total: number;
      documentoAnterior?: { hash: string; data: Date };
    }
  ): Promise<QRCodeResult> {
    try {
      // Formatar dados
      const dataFormatada = this.formatarData(dados.data);
      const numeroDocumento = `${dados.serie} ${dados.numero.toString().padStart(6, '0')}`;
      const nifCliente = dados.nifCliente || '999999999';
      const paisCliente = dados.paisCliente || 'MZ';

      // Gerar hash sequencial (formato Base64 de 4 caracteres)
      const hash = await this.gerarHashFiscal(
        dados.data,
        numeroDocumento,
        dados.total,
        dados.documentoAnterior
      );

      // Dados do QR Code
      const dadosQR: DadosQRCode = {
        nifEmissor: dados.nifEmissor,
        nifCliente,
        paisCliente,
        tipoDocumento: this.mapearTipoDocumento(dados.tipoDocumento),
        documento: numeroDocumento,
        data: dataFormatada,
        ivaTotal: Number(dados.ivaTotal.toFixed(2)),
        total: Number(dados.total.toFixed(2)),
        hash: hash.substring(0, 4), // Primeiros 4 caracteres do hash
        certificado: this.certificadoATCUD,
        pos: 1, // Posição do documento no período
      };

      // Montar string do QR Code
      const qrCodeString = this.montarStringQRCode(dadosQR);

      // Gerar imagem QR Code (base64)
      const qrCodeImage = await this.gerarImagemQRCode(qrCodeString);

      // Gerar código de validação alfanumérico
      const codigoValidacao = this.gerarCodigoValidacao(hash);

      this.logger.debug(`QR Code gerado para documento ${numeroDocumento}`);

      return {
        hash,
        qrCodeData: qrCodeString,
        qrCodeImage,
        codigoValidacao,
        dados: dadosQR,
      };
    } catch (error) {
      this.logger.error(`Erro ao gerar QR Code: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Gera o hash fiscal sequencial (Base64)
   * O hash é calculado sobre:
   * - Data do documento
   * - Número do documento
   * - Total do documento
   * - Hash do documento anterior (se existir)
   * - Chave privada do certificado
   */
  private async gerarHashFiscal(
    data: Date,
    numeroDocumento: string,
    total: number,
    documentoAnterior?: { hash: string; data: Date }
  ): Promise<string> {
    // Montar string para hash
    const partes: string[] = [
      this.formatarData(data),
      numeroDocumento,
      total.toFixed(2),
    ];

    // Adicionar hash anterior se existir (encadeamento)
    if (documentoAnterior?.hash) {
      partes.push(documentoAnterior.hash);
    }

    // Adicionar chave privada
    partes.push(this.chavePrivada);

    // Calcular hash SHA-256
    const hashInput = partes.join(';');
    const hash = crypto
      .createHash('sha256')
      .update(hashInput)
      .digest('base64');

    return hash;
  }

  /**
   * Monta a string do QR Code no formato padronizado
   */
  private montarStringQRCode(dados: DadosQRCode): string {
    const campos = [
      dados.nifEmissor,
      dados.nifCliente,
      dados.paisCliente,
      dados.tipoDocumento,
      dados.documento,
      dados.data,
      dados.ivaTotal.toFixed(2),
      dados.total.toFixed(2),
      dados.hash,
      dados.certificado,
      dados.pos.toString(),
    ];

    return campos.join(';');
  }

  /**
   * Gera a imagem QR Code em base64
   */
  private async gerarImagemQRCode(data: string): Promise<string> {
    try {
      // Limitar tamanho dos dados para o QR Code (máximo recomendado)
      const dadosLimitados = data.length > 500 ? data.substring(0, 500) : data;
      
      const qrCodeDataUrl = await QRCode.toDataURL(dadosLimitados, {
        type: 'image/png',
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
        errorCorrectionLevel: 'M',
      });

      return qrCodeDataUrl;
    } catch (error) {
      this.logger.error(`Erro ao gerar imagem QR Code: ${error.message}`);
      // Retornar string vazia em caso de erro (não quebrar o processo)
      return '';
    }
  }

  /**
   * Gera código de validação alfanumérico de 8 caracteres
   */
  private gerarCodigoValidacao(hash: string): string {
    // Usar os primeiros 6 caracteres do hash + 2 caracteres aleatórios
    const prefixo = hash.replace(/[^a-zA-Z0-9]/g, '').substring(0, 6).toUpperCase();
    const sufixo = Math.random().toString(36).substring(2, 4).toUpperCase();
    return `${prefixo}${sufixo}`;
  }

  /**
   * Formata data para o padrão YYYY-MM-DD
   */
  private formatarData(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }

  /**
   * Mapeia tipos de documento internos para códigos fiscais
   */
  private mapearTipoDocumento(tipo: string): string {
    const mapeamento: Record<string, string> = {
      'FACTURA': 'FT',
      'FACTURA_RECIBO': 'FR',
      'NOTA_CREDITO': 'NC',
      'NOTA_DEBITO': 'ND',
      'RECIBO': 'RG',
      'GUIA': 'GT',
      'PROFORMA': 'PF',
      'COTACAO': 'OR',
    };

    return mapeamento[tipo] || 'OT';
  }

  /**
   * Valida dados do QR Code
   */
  validarQRCode(qrCodeString: string): boolean {
    try {
      const campos = qrCodeString.split(';');
      
      // Verificar número mínimo de campos
      if (campos.length < 9) {
        return false;
      }

      // Validar NIF emissor (9 dígitos)
      const nifEmissor = campos[0];
      if (!/^\d{9}$/.test(nifEmissor)) {
        return false;
      }

      // Validar data (YYYY-MM-DD)
      const data = campos[5];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
        return false;
      }

      // Validar valores numéricos
      const ivaTotal = parseFloat(campos[6]);
      const total = parseFloat(campos[7]);
      if (isNaN(ivaTotal) || isNaN(total) || total < 0) {
        return false;
      }

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Extrai dados de um QR Code string
   */
  extrairDadosQRCode(qrCodeString: string): Partial<DadosQRCode> | null {
    try {
      const campos = qrCodeString.split(';');
      
      if (campos.length < 9) {
        return null;
      }

      return {
        nifEmissor: campos[0],
        nifCliente: campos[1],
        paisCliente: campos[2],
        tipoDocumento: campos[3],
        documento: campos[4],
        data: campos[5],
        ivaTotal: parseFloat(campos[6]),
        total: parseFloat(campos[7]),
        hash: campos[8],
        certificado: campos[9],
        pos: parseInt(campos[10]) || 1,
      };
    } catch {
      return null;
    }
  }
}
