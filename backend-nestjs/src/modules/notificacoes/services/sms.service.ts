import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface SmsMessage {
  to: string;
  message: string;
  reference?: string;
}

export interface SmsResponse {
  success: boolean;
  messageId?: string;
  status: 'SENT' | 'FAILED' | 'PENDING';
  message: string;
}

export interface SmsProvider {
  name: string;
  sendSms(message: SmsMessage): Promise<SmsResponse>;
  isConfigured(): boolean;
}

/**
 * Twilio SMS Provider
 */
class TwilioProvider implements SmsProvider {
  name = 'Twilio';
  private readonly accountSid: string;
  private readonly authToken: string;
  private readonly fromNumber: string;

  constructor(configService: ConfigService) {
    this.accountSid = configService.get('TWILIO_ACCOUNT_SID', '');
    this.authToken = configService.get('TWILIO_AUTH_TOKEN', '');
    this.fromNumber = configService.get('TWILIO_PHONE_NUMBER', '');
  }

  async sendSms(message: SmsMessage): Promise<SmsResponse> {
    try {
      const response = await axios.post(
        `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`,
        new URLSearchParams({
          To: this.formatPhoneNumber(message.to),
          From: this.fromNumber,
          Body: message.message,
        }),
        {
          auth: {
            username: this.accountSid,
            password: this.authToken,
          },
        }
      );

      return {
        success: true,
        messageId: response.data.sid,
        status: 'SENT',
        message: 'SMS enviado com sucesso',
      };
    } catch (error: any) {
      return {
        success: false,
        status: 'FAILED',
        message: error.response?.data?.message || error.message,
      };
    }
  }

  isConfigured(): boolean {
    return !!(this.accountSid && this.authToken && this.fromNumber);
  }

  private formatPhoneNumber(phone: string): string {
    if (!phone.startsWith('+')) {
      return `+258${phone.replace(/\D/g, '').replace(/^0/, '')}`;
    }
    return phone;
  }
}

/**
 * Africa's Talking SMS Provider (popular em África)
 */
class AfricasTalkingProvider implements SmsProvider {
  name = 'AfricasTalking';
  private readonly apiKey: string;
  private readonly username: string;
  private readonly senderId: string;

  constructor(configService: ConfigService) {
    this.apiKey = configService.get('AT_API_KEY', '');
    this.username = configService.get('AT_USERNAME', '');
    this.senderId = configService.get('AT_SENDER_ID', 'FISCAL.MZ');
  }

  async sendSms(message: SmsMessage): Promise<SmsResponse> {
    try {
      const response = await axios.post(
        'https://api.africastalking.com/version1/messaging',
        new URLSearchParams({
          username: this.username,
          to: this.formatPhoneNumber(message.to),
          message: message.message,
          from: this.senderId,
        }),
        {
          headers: {
            'apiKey': this.apiKey,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      const result = response.data.SMSMessageData.Recipients[0];
      return {
        success: result.status === 'Success',
        messageId: result.messageId,
        status: result.status === 'Success' ? 'SENT' : 'FAILED',
        message: result.status,
      };
    } catch (error: any) {
      return {
        success: false,
        status: 'FAILED',
        message: error.response?.data?.message || error.message,
      };
    }
  }

  isConfigured(): boolean {
    return !!(this.apiKey && this.username);
  }

  private formatPhoneNumber(phone: string): string {
    return phone.replace(/\D/g, '').replace(/^0/, '258');
  }
}

/**
 * Mock SMS Provider para desenvolvimento
 */
class MockSmsProvider implements SmsProvider {
  name = 'Mock';
  private readonly logger = new Logger('MockSmsProvider');

  async sendSms(message: SmsMessage): Promise<SmsResponse> {
    this.logger.log(`[MOCK SMS] Para: ${message.to} | Mensagem: ${message.message.substring(0, 50)}...`);
    
    return {
      success: true,
      messageId: `MOCK${Date.now()}`,
      status: 'SENT',
      message: '[MODO TESTE] SMS simulado - não enviado',
    };
  }

  isConfigured(): boolean {
    return true;
  }
}

/**
 * SMS Service - Gerencia envio de SMS usando múltiplos providers
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  private providers: SmsProvider[] = [];
  private activeProvider: SmsProvider | null = null;

  constructor(private readonly configService: ConfigService) {
    this.initializeProviders();
  }

  private initializeProviders() {
    // Tentar configurar providers em ordem de preferência
    const twilio = new TwilioProvider(this.configService);
    const africasTalking = new AfricasTalkingProvider(this.configService);
    const mock = new MockSmsProvider();

    this.providers = [twilio, africasTalking, mock];

    // Selecionar primeiro provider configurado
    this.activeProvider = this.providers.find(p => p.isConfigured()) || mock;
    
    this.logger.log(`SMS Provider ativo: ${this.activeProvider.name}`);
  }

  /**
   * Envia SMS para um número
   */
  async sendSms(message: SmsMessage): Promise<SmsResponse> {
    if (!this.activeProvider) {
      return {
        success: false,
        status: 'FAILED',
        message: 'Nenhum provider de SMS configurado',
      };
    }

    this.logger.log(`Enviando SMS via ${this.activeProvider.name} para ${message.to}`);
    return this.activeProvider.sendSms(message);
  }

  /**
   * En SMS de confirmação de pagamento
   */
  async sendPaymentConfirmation(phone: string, amount: number, reference: string): Promise<SmsResponse> {
    const message = `FISCAL.MZ: Pagamento de MZN ${amount.toFixed(2)} confirmado. Ref: ${reference}. Obrigado pela preferencia!`;
    
    return this.sendSms({
      to: phone,
      message,
      reference,
    });
  }

  /**
   * Envia SMS de cotação recebida
   */
  async sendQuoteNotification(phone: string, quoteNumber: string, amount: number): Promise<SmsResponse> {
    const message = `FISCAL.MZ: Recebeu uma nova cotacao ${quoteNumber} no valor de MZN ${amount.toFixed(2)}. Acesse a plataforma para ver detalhes.`;
    
    return this.sendSms({
      to: phone,
      message,
      reference: quoteNumber,
    });
  }

  /**
   * Envia SMS de lembrete de pagamento
   */
  async sendPaymentReminder(phone: string, documentNumber: string, amount: number, dueDate: Date): Promise<SmsResponse> {
    const dateStr = dueDate.toLocaleDateString('pt-MZ');
    const message = `FISCAL.MZ: Lembrete - Documento ${documentNumber} de MZN ${amount.toFixed(2)} vence em ${dateStr}. Evite multas, pague ate a data.`;
    
    return this.sendSms({
      to: phone,
      message,
      reference: documentNumber,
    });
  }

  /**
   * Envia SMS de documento emitido
   */
  async sendDocumentEmitted(phone: string, documentType: string, documentNumber: string, total: number): Promise<SmsResponse> {
    const message = `FISCAL.MZ: Seu ${documentType} ${documentNumber} de MZN ${total.toFixed(2)} foi emitido. Codigo de validacao disponivel no documento.`;
    
    return this.sendSms({
      to: phone,
      message,
      reference: documentNumber,
    });
  }

  /**
   * Verifica se serviço está configurado
   */
  isConfigured(): boolean {
    return this.activeProvider !== null && this.activeProvider.isConfigured();
  }

  /**
   * Obtém provider ativo
   */
  getActiveProvider(): string {
    return this.activeProvider?.name || 'Nenhum';
  }
}
