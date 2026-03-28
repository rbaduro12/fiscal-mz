import { Injectable, Logger } from '@nestjs/common';
import { MpesaGateway, PaymentRequest, PaymentResponse } from '../gateways/mpesa.gateway';
import { EmolaGateway, EmolaPaymentRequest, EmolaPaymentResponse } from '../gateways/emola.gateway';

export type MobilePaymentMethod = 'MPESA' | 'EMOLA';

export interface MobilePaymentRequest {
  method: MobilePaymentMethod;
  amount: number;
  phoneNumber: string;
  reference: string;
  description: string;
}

export interface MobilePaymentResponse {
  success: boolean;
  transactionId?: string;
  reference: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  message: string;
  provider: string;
  rawResponse?: any;
}

export interface MobilePaymentStatus {
  success: boolean;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'UNKNOWN';
  transactionId: string;
  reference: string;
  amount?: number;
  message: string;
  provider: string;
}

/**
 * Mobile Payment Service - Unifica pagamentos M-Pesa e eMola
 * 
 * Fornece interface única para processar pagamentos via diferentes
 * providers de pagamento móvel em Moçambique
 */
@Injectable()
export class MobilePaymentService {
  private readonly logger = new Logger(MobilePaymentService.name);

  constructor(
    private readonly mpesaGateway: MpesaGateway,
    private readonly emolaGateway: EmolaGateway,
  ) {}

  /**
   * Inicia pagamento via método móvel selecionado
   */
  async initiatePayment(request: MobilePaymentRequest): Promise<MobilePaymentResponse> {
    this.logger.log(`Iniciando pagamento ${request.method}: ${request.reference}`);

    switch (request.method) {
      case 'MPESA':
        return this.processMpesaPayment(request);
      
      case 'EMOLA':
        return this.processEmolaPayment(request);
      
      default:
        return {
          success: false,
          reference: request.reference,
          status: 'FAILED',
          message: `Método de pagamento não suportado: ${request.method}`,
          provider: request.method,
        };
    }
  }

  /**
   * Processa pagamento M-Pesa
   */
  private async processMpesaPayment(request: MobilePaymentRequest): Promise<MobilePaymentResponse> {
    if (!this.mpesaGateway.isConfigured()) {
      return {
        success: false,
        reference: request.reference,
        status: 'FAILED',
        message: 'Gateway M-Pesa não configurado',
        provider: 'MPESA',
      };
    }

    const mpesaRequest: PaymentRequest = {
      amount: request.amount,
      phoneNumber: request.phoneNumber,
      reference: request.reference,
      description: request.description,
    };

    const response = await this.mpesaGateway.initiatePayment(mpesaRequest);

    return {
      success: response.success,
      transactionId: response.transactionId,
      reference: response.reference || request.reference,
      status: response.status,
      message: response.message,
      provider: 'MPESA',
      rawResponse: response.rawResponse,
    };
  }

  /**
   * Processa pagamento eMola
   */
  private async processEmolaPayment(request: MobilePaymentRequest): Promise<MobilePaymentResponse> {
    if (!this.emolaGateway.isConfigured()) {
      return {
        success: false,
        reference: request.reference,
        status: 'FAILED',
        message: 'Gateway eMola não configurado',
        provider: 'EMOLA',
      };
    }

    const emolaRequest: EmolaPaymentRequest = {
      amount: request.amount,
      phoneNumber: request.phoneNumber,
      reference: request.reference,
      description: request.description,
    };

    const response = await this.emolaGateway.initiatePayment(emolaRequest);

    return {
      success: response.success,
      transactionId: response.transactionId,
      reference: response.reference || request.reference,
      status: response.status,
      message: response.message,
      provider: 'EMOLA',
      rawResponse: response.rawResponse,
    };
  }

  /**
   * Verifica status de uma transação
   */
  async checkPaymentStatus(
    provider: MobilePaymentMethod,
    transactionId: string,
    reference: string,
  ): Promise<MobilePaymentStatus> {
    this.logger.log(`Verificando status ${provider}: ${transactionId}`);

    switch (provider) {
      case 'MPESA': {
        const status = await this.mpesaGateway.checkTransactionStatus(transactionId, reference);
        return {
          success: status.success,
          status: status.status,
          transactionId,
          reference: status.reference || reference,
          amount: status.amount,
          message: status.message,
          provider: 'MPESA',
        };
      }
      
      case 'EMOLA': {
        const status = await this.emolaGateway.checkTransactionStatus(transactionId);
        return {
          success: status.success,
          status: status.status,
          transactionId,
          reference: status.reference || reference,
          amount: status.amount,
          message: status.message,
          provider: 'EMOLA',
        };
      }
      
      default:
        return {
          success: false,
          status: 'UNKNOWN',
          transactionId,
          reference,
          message: 'Provider não suportado',
          provider,
        };
    }
  }

  /**
   * Verifica quais métodos de pagamento estão disponíveis
   */
  getAvailableMethods(): { method: MobilePaymentMethod; configured: boolean }[] {
    return [
      { method: 'MPESA', configured: this.mpesaGateway.isConfigured() },
      { method: 'EMOLA', configured: this.emolaGateway.isConfigured() },
    ];
  }

  /**
   * Verifica se pelo menos um método está configurado
   */
  isAnyMethodConfigured(): boolean {
    return this.mpesaGateway.isConfigured() || this.emolaGateway.isConfigured();
  }
}
