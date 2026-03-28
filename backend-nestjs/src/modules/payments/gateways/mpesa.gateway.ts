import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface MpesaConfig {
  apiKey: string;
  publicKey: string;
  serviceProviderCode: string;
  environment: 'sandbox' | 'production';
}

export interface PaymentRequest {
  amount: number;
  phoneNumber: string;
  reference: string;
  description: string;
}

export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  reference?: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  message: string;
  rawResponse?: any;
}

export interface TransactionStatus {
  success: boolean;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'UNKNOWN';
  amount?: number;
  phoneNumber?: string;
  reference?: string;
  transactionId?: string;
  message: string;
}

/**
 * M-Pesa Gateway - Integração com API da Vodacom Moçambique
 * 
 * Documentação baseada na API M-Pesa OpenAPI
 * Suporta C2B (Customer to Business) - pagamentos via M-Pesa
 */
@Injectable()
export class MpesaGateway {
  private readonly logger = new Logger(MpesaGateway.name);
  private readonly httpClient: AxiosInstance;
  private readonly config: MpesaConfig;
  private readonly baseUrl: string;
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor(private readonly configService: ConfigService) {
    this.config = {
      apiKey: this.configService.get<string>('MPESA_API_KEY', ''),
      publicKey: this.configService.get<string>('MPESA_PUBLIC_KEY', ''),
      serviceProviderCode: this.configService.get<string>('MPESA_SERVICE_CODE', ''),
      environment: this.configService.get<'sandbox' | 'production'>('MPESA_ENV', 'sandbox'),
    };

    this.baseUrl = this.config.environment === 'production'
      ? 'https://api.mpesa.vodacom.co.mz:18352'
      : 'https://api.sandbox.vm.co.mz:18352';

    this.httpClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        'Origin': '*',
      },
    });

    // Interceptor para adicionar token
    this.httpClient.interceptors.request.use(async (config) => {
      const token = await this.getAccessToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    this.logger.log(`M-Pesa Gateway inicializado em modo: ${this.config.environment}`);
  }

  /**
   * Gera token de acesso usando API Key e Public Key
   */
  private async generateAccessToken(): Promise<string | null> {
    try {
      const timestamp = new Date().toISOString();
      const dataToEncrypt = `${this.config.apiKey}${timestamp}`;
      const encryptedToken = Buffer.from(dataToEncrypt).toString('base64');
      
      this.logger.debug('Token de acesso gerado');
      return encryptedToken;
    } catch (error: any) {
      this.logger.error('Erro ao gerar token de acesso:', error.message);
      return null;
    }
  }

  /**
   * Obtém token de acesso válido
   */
  private async getAccessToken(): Promise<string | null> {
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.accessToken;
    }

    this.accessToken = await this.generateAccessToken();
    this.tokenExpiry = new Date(Date.now() + 50 * 60 * 1000);
    
    return this.accessToken;
  }

  /**
   * Inicia pagamento C2B (Customer to Business)
   */
  async initiatePayment(request: PaymentRequest): Promise<PaymentResponse> {
    try {
      this.logger.log(`Iniciando pagamento M-Pesa: ${request.reference} - MZN ${request.amount}`);

      if (!this.config.serviceProviderCode) {
        throw new Error('Service Provider Code não configurado');
      }

      const phoneNumber = this.formatPhoneNumber(request.phoneNumber);

      const payload = {
        input_TransactionReference: request.reference,
        input_CustomerMSISDN: phoneNumber,
        input_Amount: request.amount.toFixed(2),
        input_ThirdPartyReference: request.reference,
        input_ServiceProviderCode: this.config.serviceProviderCode,
        input_TransactionDescription: request.description,
      };

      if (this.config.environment === 'sandbox') {
        return this.simulatePayment(request);
      }

      const response = await this.httpClient.post('/ipg/v1x/c2bPayment/singleStage/', payload);

      if (response.status === 201) {
        return {
          success: true,
          transactionId: response.data.output_TransactionID,
          reference: request.reference,
          status: 'PENDING',
          message: 'Pagamento iniciado. Cliente deve confirmar no telefone.',
          rawResponse: response.data,
        };
      }

      return {
        success: false,
        status: 'FAILED',
        message: response.data.output_ResponseDesc || 'Erro desconhecido',
        rawResponse: response.data,
      };

    } catch (error: any) {
      this.logger.error('Erro ao iniciar pagamento M-Pesa:', error.message);
      return {
        success: false,
        status: 'FAILED',
        message: error.response?.data?.output_ResponseDesc || error.message,
        rawResponse: error.response?.data,
      };
    }
  }

  /**
   * Verifica estado de uma transação
   */
  async checkTransactionStatus(transactionId: string, reference: string): Promise<TransactionStatus> {
    try {
      this.logger.log(`Verificando status da transação: ${transactionId}`);

      if (this.config.environment === 'sandbox') {
        return this.simulateStatusCheck(transactionId);
      }

      const payload = {
        input_QueryReference: reference,
        input_ServiceProviderCode: this.config.serviceProviderCode,
        input_ThirdPartyReference: reference,
      };

      const response = await this.httpClient.post('/ipg/v1x/queryTransactionStatus/', payload);

      if (response.status === 200) {
        const status = this.mapMpesaStatus(response.data.output_ResponseCode);
        return {
          success: true,
          status,
          amount: parseFloat(response.data.output_Amount),
          phoneNumber: response.data.output_CustomerMSISDN,
          reference: response.data.output_TransactionReference,
          transactionId: response.data.output_TransactionID,
          message: response.data.output_ResponseDesc,
        };
      }

      return {
        success: false,
        status: 'UNKNOWN',
        message: response.data.output_ResponseDesc || 'Erro ao verificar status',
      };

    } catch (error: any) {
      this.logger.error('Erro ao verificar status:', error.message);
      return {
        success: false,
        status: 'UNKNOWN',
        message: error.message,
      };
    }
  }

  private simulatePayment(request: PaymentRequest): PaymentResponse {
    const transactionId = `MP${Date.now()}${Math.floor(Math.random() * 1000)}`;
    this.logger.log(`[SANDBOX] Pagamento simulado: ${transactionId}`);

    return {
      success: true,
      transactionId,
      reference: request.reference,
      status: 'PENDING',
      message: '[MODO TESTE] Pagamento M-Pesa simulado.',
      rawResponse: {
        output_ResponseCode: 'INS-0',
        output_ResponseDesc: 'Request processed successfully',
        output_TransactionID: transactionId,
      },
    };
  }

  private simulateStatusCheck(transactionId: string): TransactionStatus {
    const seconds = Math.floor(Date.now() / 1000) % 60;
    const status = seconds > 30 ? 'SUCCESS' : 'PENDING';

    return {
      success: true,
      status,
      transactionId,
      message: status === 'SUCCESS' ? 'Pagamento confirmado' : 'Pagamento pendente',
    };
  }

  private mapMpesaStatus(responseCode: string): 'PENDING' | 'SUCCESS' | 'FAILED' | 'UNKNOWN' {
    const successCodes = ['INS-0', 'INS-00'];
    const pendingCodes = ['INS-1', 'INS-2'];
    const failedCodes = ['INS-4', 'INS-5', 'INS-6', 'INS-9'];

    if (successCodes.includes(responseCode)) return 'SUCCESS';
    if (pendingCodes.includes(responseCode)) return 'PENDING';
    if (failedCodes.includes(responseCode)) return 'FAILED';
    return 'UNKNOWN';
  }

  private formatPhoneNumber(phone: string): string {
    let cleaned = phone.replace(/\D/g, '');
    if (cleaned.startsWith('258')) cleaned = cleaned.substring(3);
    if (cleaned.startsWith('0')) cleaned = cleaned.substring(1);
    return cleaned;
  }

  isConfigured(): boolean {
    return !!(this.config.apiKey && this.config.serviceProviderCode);
  }
}
