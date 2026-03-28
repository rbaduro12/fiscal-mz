import * as QRCode from 'qrcode';

/**
 * Gerador de QR Code Fiscal para Moçambique
 * 
 * Estrutura do QR Code (baseado em padrões fiscais):
 * NUIT_Empresa;Numero_Documento;Data_Emissao;Total;Hash
 */
export class QRCodeFiscalGenerator {
  
  /**
   * Gera dados do QR Code fiscal
   */
  static generateData(
    nuitEmpresa: string,
    numeroDocumento: string,
    dataEmissao: Date,
    total: number,
    hashFiscal?: string
  ): string {
    const dataFormatada = dataEmissao.toISOString().split('T')[0]; // YYYY-MM-DD
    const totalFormatado = total.toFixed(2);
    const hash = hashFiscal || this.generateSimpleHash();
    
    // Formato: NUIT;NumeroDoc;Data;Total;Hash
    return `${nuitEmpresa};${numeroDocumento};${dataFormatada};${totalFormatado};${hash}`;
  }

  /**
   * Gera QR Code em base64
   */
  static async generateQRCodeBase64(
    nuitEmpresa: string,
    numeroDocumento: string,
    dataEmissao: Date,
    total: number,
    hashFiscal?: string
  ): Promise<string> {
    const qrData = this.generateData(nuitEmpresa, numeroDocumento, dataEmissao, total, hashFiscal);
    
    try {
      return await QRCode.toDataURL(qrData, {
        width: 256,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
    } catch (error) {
      console.error('Erro ao gerar QR Code:', error);
      throw error;
    }
  }

  /**
   * Gera hash fiscal simples (para validação)
   * Em produção, deve usar algoritmo mais robusto (SHA-256)
   */
  static generateSimpleHash(): string {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 8);
    return (timestamp + random).toUpperCase().substring(0, 20);
  }

  /**
   * Gera hash fiscal completo (SHA-256)
   */
  static generateHashFiscal(
    nuitEmpresa: string,
    numeroDocumento: string,
    dataEmissao: Date,
    total: number,
    itens: Array<{ descricao: string; quantidade: number; preco: number }>
  ): string {
    const crypto = require('crypto');
    
    const data = {
      nuitEmpresa,
      numeroDocumento,
      dataEmissao: dataEmissao.toISOString(),
      total: total.toFixed(2),
      itens: itens.map(i => `${i.descricao}:${i.quantidade}:${i.preco.toFixed(2)}`).join('|'),
    };
    
    const hash = crypto
      .createHash('sha256')
      .update(JSON.stringify(data))
      .digest('hex')
      .toUpperCase()
      .substring(0, 40);
    
    return hash;
  }

  /**
   * Valida um QR Code fiscal
   */
  static validateQRCode(qrData: string): {
    valid: boolean;
    nuitEmpresa?: string;
    numeroDocumento?: string;
    dataEmissao?: string;
    total?: string;
    hash?: string;
    error?: string;
  } {
    try {
      const parts = qrData.split(';');
      
      if (parts.length !== 5) {
        return { valid: false, error: 'Formato inválido' };
      }
      
      const [nuitEmpresa, numeroDocumento, dataEmissao, total, hash] = parts;
      
      // Validar NUIT (9 dígitos)
      if (!/^\d{9}$/.test(nuitEmpresa)) {
        return { valid: false, error: 'NUIT inválido' };
      }
      
      // Validar data
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dataEmissao)) {
        return { valid: false, error: 'Data inválida' };
      }
      
      // Validar total
      if (isNaN(parseFloat(total))) {
        return { valid: false, error: 'Total inválido' };
      }
      
      return {
        valid: true,
        nuitEmpresa,
        numeroDocumento,
        dataEmissao,
        total,
        hash,
      };
    } catch (error) {
      return { valid: false, error: 'Erro na validação' };
    }
  }
}
