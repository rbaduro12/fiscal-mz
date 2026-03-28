import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Pagamento, EstadoPagamento } from '../entities/pagamento.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import { MobilePaymentService, MobilePaymentMethod } from './mobile-payment.service';

@Injectable()
export class PagamentosService {
  private readonly logger = new Logger(PagamentosService.name);

  constructor(
    @InjectRepository(Pagamento)
    private repo: Repository<Pagamento>,
    private readonly mobilePaymentService: MobilePaymentService,
  ) {}

  async findByDocumento(documentoId: string): Promise<Pagamento[]> {
    return this.repo.find({ 
      where: { documentoId },
      order: { createdAt: 'DESC' }
    });
  }

  async processWebhook(provider: string, payload: any): Promise<void> {
    this.logger.log(`Processando Webhook ${provider}: ${JSON.stringify(payload)}`);
    // Extraímos a referência da transação dependendo do provedor
    const transactionId = payload.ThirdPartyReference || payload.transaction_id || payload.TransactionID || payload.id;
    if (!transactionId) {
      this.logger.warn('Payload do webhook sem identificador de transação detectado.');
      return;
    }

    const pagamento = await this.repo.findOne({ where: { referenciaExterna: transactionId } });
    if (!pagamento) {
      this.logger.warn(`Pagamento não encontrado para a transação ${transactionId}`);
      return;
    }

    // Se já estiver processado, ignora
    if (pagamento.estado !== EstadoPagamento.PENDENTE && pagamento.estado !== EstadoPagamento.PROCESSANDO) {
      return; 
    }

    const statusStr = (payload.TransactionStatus || payload.status || '').toUpperCase();
    
    // Status de Success
    if (statusStr === 'COMPLETED' || statusStr === 'SUCCESS' || statusStr === '0') {
      pagamento.estado = EstadoPagamento.CONCLUIDO;
      pagamento.dataConfirmacao = new Date();
      pagamento.metadadosGateway = { ...pagamento.metadadosGateway, webhook: payload };
      await this.repo.save(pagamento);
      this.logger.log(`Pagamento ${transactionId} marcado como CONCLUIDO.`);
      
      // Aqui idealmente o evento de 'pagamento.concluido' seria emitido.
    } else if (statusStr === 'FAILED' || statusStr === 'REJECTED') {
      pagamento.estado = EstadoPagamento.FALHADO;
      pagamento.metadadosGateway = { ...pagamento.metadadosGateway, webhook: payload };
      await this.repo.save(pagamento);
      this.logger.log(`Pagamento ${transactionId} marcado como FALHADO.`);
    }
  }

  // CronJob para Retry Logic: a cada 5 minutos verificar pagamentos
  @Cron(CronExpression.EVERY_5_MINUTES)
  async checkPendingPayments() {
    this.logger.log('Iniciando Job de conciliação e Retry...');
    
    const timeLimit = new Date();
    timeLimit.setMinutes(timeLimit.getMinutes() - 2); // Mais de 2 minutos

    const pagamentosPendentes = await this.repo.find({
      where: [
        { estado: EstadoPagamento.PENDENTE, createdAt: LessThan(timeLimit) },
        { estado: EstadoPagamento.PROCESSANDO, createdAt: LessThan(timeLimit) }
      ],
      take: 20
    });

    for (const pag of pagamentosPendentes) {
      try {
        if (!pag.referenciaExterna || !pag.metodo) continue;

        if (pag.metodo !== 'MPESA' && pag.metodo !== 'EMOLA') continue;

        const provider = pag.metodo as MobilePaymentMethod;
        const status = await this.mobilePaymentService.checkPaymentStatus(
          provider,
          pag.referenciaExterna,
          pag.referencia
        );

        if (status.status === 'SUCCESS') {
          pag.estado = EstadoPagamento.CONCLUIDO;
          pag.dataConfirmacao = new Date();
          await this.repo.save(pag);
          this.logger.log(`[Retry] Pagamento ${pag.id} recuperado e CONCLUIDO.`);
        } else if (status.status === 'FAILED') {
          pag.estado = EstadoPagamento.FALHADO;
          await this.repo.save(pag);
          this.logger.log(`[Retry] Pagamento ${pag.id} confirmado como FALHADO.`);
        }
      } catch (error) {
        this.logger.error(`[Retry] Erro ao consultar pagamento ${pag.id}:`, error);
      }
    }
    
    this.logger.log('Job de conciliação concluído.');
  }
}
