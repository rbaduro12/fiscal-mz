import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface EmolaConfig {
  merchantId: string;
  apiKey: string;
  environment: 'sandbox' | 'production';
}

export interface EmolaPaymentRequest {
  amount: number;
  phoneNumber: string;
  reference: string;
  description: string;
}

export interface EmolaPaymentResponse {
  success: boolean;
  transactionId?: string;
  reference?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  message: string;
  rawResponse?: any;
}

export interface EmolaTransactionStatus {
  success: boolean;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'UNKNOWN';
  amount?: number;
  phoneNumber?: string;
  reference?: string;
  transactionId?: string;
  message: string;
}

/**
 * eMola Gateway - Integração com API da Movitel
 * 
 * eMola é a carteira digital da Movitel em Moçambique
 * Suporta pagamentos via USSD e App
 */
@Injectable()
export class EmolaGateway {
  private readonly logger = new Logger(EmolaGateway.name);
  private readonly httpClient: AxiosInstance;
  private readonly config: EmolaConfig;
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.config = {
      merchantId: this.configService.get<string>('EMOLA_MERCHANT_ID', ''),
      apiKey: this.configService.get<string>('EMOLA_API_KEY', ''),
      environment: this.configService.get<'sandbox' | 'production'>('EMOLA_ENV', 'sandbox'),
    };

    this.baseUrl = this.config.environment === 'production'
      ? 'https://api.emola.movitel.co.mz/v1'
      : 'https://sandbox-api.emola.movitel.co.mz/v1';

    this.httpClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'X-Merchant-ID': this.config.merchantId,
        'X-API-Key': this.config.apiKey,
      },
    });

    this.logger.log(`eMola Gateway inicializado em modo: ${this.config.environment}`);
  }

  /**
   * Inicia pagamento via eMola
   * Cliente recebe notificação USSD ou no App para confirmar
   */
  async initiatePayment(request: EmolaPaymentRequest): Promise<EmolaPaymentResponse> {
    try {
      this.logger.log(`Iniciando pagamento eMola: ${request.reference} - MZN ${request.amount}`);

      if (!this.config.merchantId || !this.config.apiKey) {
        throw new Error('Configuração eMola incompleta');
      }

      const phoneNumber = this.formatPhoneNumber(request.phoneNumber);

      const payload = {
        merchantId: this.config.merchantId,
        amount: request.amount,
        currency: 'MZN',
        phoneNumber: `258${phoneNumber}`,
        reference: request.reference,
        description: request.description,
        callbackUrl: this.configService.get('EMOLA_CALLBACK_URL', ''),
      };

      // Em modo sandbox, simular
      if (this.config.environment === 'sandbox') {
        return this.simulatePayment(request);
      }

      const response = await this.httpClient.post('/payments/initiate', payload);

      if (response.data.success) {
        return {
          success: true,
          transactionId: response.data.transactionId,
          reference: request.reference,
          status: 'PENDING',
          message: 'Pagamento eMola iniciado. Cliente deve confirmar.',
          rawResponse: response.data,
        };
      }

      return {
        success: false,
        status: 'FAILED',
        message: response.data.message || 'Erro ao iniciar pagamento',
        rawResponse: response.data,
      };

    } catch (error: any) {
      this.logger.error('Erro ao iniciar pagamento eMola:', error.message);
      return {
        success: false,
        status: 'FAILED',
        message: error.response?.data?.message || error.message,
        rawResponse: error.response?.data,
      };
    }
  }

  /**
   * Verifica estado de uma transação eMola
   */
  async checkTransactionStatus(transactionId: string): Promise<EmolaTransactionStatus> {
    try {
      this.logger.log(`Verificando status eMola: ${transactionId}`);

      if (this.config.environment === 'sandbox') {
        return this.simulateStatusCheck(transactionId);
      }

      const response = await this.httpClient.get(`/payments/status/${transactionId}`);

      if (response.data.success) {
        return {
          success: true,
          status: this.mapEmolaStatus(response.data.status),
          amount: response.data.amount,
          phoneNumber: response.data.phoneNumber,
          reference: response.data.reference,
          transactionId: response.data.transactionId,
          message: response.data.message,
        };
      }

      return {
        success: false,
        status: 'UNKNOWN',
        message: response.data.message || 'Erro ao verificar status',
      };

    } catch (error: any) {
      this.logger.error('Erro ao verificar status eMola:', error.message);
      return {
        success: false,
        status: 'UNKNOWN',
        message: error.message,
      };
    }
  }

  /**
   * Simula pagamento em sandbox
   */
  private simulatePayment(request: EmolaPaymentRequest): EmolaPaymentResponse {
    const transactionId = `EM${Date.now()}${Math.floor(Math.random() * 1000)}`;
    
    this.logger.log(`[SANDBOX] Pagamento eMola simulado: ${transactionId}`);

    return {
      success: true,
      transactionId,
      reference: request.reference,
      status: 'PENDING',
      message: '[MODO TESTE] Pagamento eMola simulado.',
      rawResponse: {
        success: true,
        transactionId,
        status: 'PENDING',
        message: 'Payment initiated',
      },
    };
  }

  /**
   * Simula verificação de status
   */
  private simulateStatusCheck(transactionId: string): EmolaTransactionStatus {
    const seconds = Math.floor(Date.now() / 1000) % 60;
    const status = seconds > 30 ? 'SUCCESS' : 'PENDING';

    return {
      success: true,
      status,
      transactionId,
      message: status === 'SUCCESS' ? 'Pagamento eMola confirmado' : 'Pagamento pendente',
    };
  }

  /**
   * Mapeia status do eMola
   */
  private mapEmolaStatus(status: string): 'PENDING' | 'SUCCESS' | 'FAILED' | 'UNKNOWN' {
    const statusMap: Record<string, 'PENDING' | 'SUCCESS' | 'FAILED' | 'UNKNOWN'> = {
      'PENDING': 'PENDING',
      'PROCESSING': 'PENDING',
      'COMPLETED': 'SUCCESS',
      'SUCCESS': 'SUCCESS',
      'FAILED': 'FAILED',
      'CANCELLED': 'FAILED',
      'REJECTED': 'FAILED',
    };
    return statusMap[status] || 'UNKNOWN';
  }

  /**
   * Formata número de telefone
   */
  private formatPhoneNumber(phone: string): string {
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('258')) cleaned = cleaned.substring(3);
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    return cleaned;
  }

  /**
   * Verifica se gateway está configurado
   */
  isConfigured(): boolean {
    return !!(this.config.merchantId && this.config.apiKey);
  }
}
