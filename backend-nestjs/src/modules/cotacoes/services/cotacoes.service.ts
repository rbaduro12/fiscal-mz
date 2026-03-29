import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cotacao, CotacaoStatus } from '../entities/cotacao.entity';
import { EventStore } from '../entities/event-store.entity';
import { Artigo } from '../../artigos/entities/artigo.entity';
import { Empresa } from '../../empresas/entities/empresa.entity';
import { NotificacoesGateway } from '../../notificacoes/gateways/notificacoes.gateway';
import { TipoNotificacao } from '../../notificacoes/entities/notificacao.entity';

@Injectable()
export class CotacoesService {
  constructor(
    @InjectRepository(Cotacao)
    private cotacaoRepo: Repository<Cotacao>,
    @InjectRepository(EventStore)
    private eventStore: Repository<EventStore>,
    @InjectRepository(Artigo)
    private artigoRepo: Repository<Artigo>,
    @InjectRepository(Empresa)
    private empresaRepo: Repository<Empresa>,
    private notificacoesGateway: NotificacoesGateway,
  ) {}

  async solicitarCotacao(
    compradorId: string,
    fornecedorId: string,
    itensInput: { artigoId: string; quantidade: number }[],
    observacoes?: string
  ): Promise<Cotacao> {
    const comprador = await this.empresaRepo.findOne({ where: { id: compradorId } });
    if (!comprador) throw new NotFoundException('Empresa (Comprador) não encontrada');

    const fornecedor = await this.empresaRepo.findOne({ where: { id: fornecedorId } });
    if (!fornecedor) throw new NotFoundException('Fornecedor não encontrado');

    const numCotacao = `REQ-${Math.floor(Math.random() * 100000).toString().padStart(6, '0')}`;

    const itens = [];
    let subtotal = 0;
    let totalIva = 0;

    for (const input of itensInput) {
      const artigo = await this.artigoRepo.findOne({ where: { id: input.artigoId, empresaId: fornecedorId } });
      if (!artigo) continue;

      const precoUnitario = artigo.precoVenda;
      const totalLinha = precoUnitario * input.quantidade;
      // Simplificação do cálculo do IVA (TRIBUTAVEL_16 = 16%)
      const taxaIva = artigo.categoriaIva === 'TRIBUTAVEL_16' ? 16 : 0;
      const ivaLinha = totalLinha * (taxaIva / 100);

      subtotal += totalLinha;
      totalIva += ivaLinha;

      itens.push({
        artigoId: artigo.id,
        codigo: artigo.codigo,
        descricao: artigo.descricao,
        quantidade: input.quantidade,
        precoUnitario: precoUnitario,
        desconto: 0,
        taxaIva: taxaIva,
        totalLinha,
        ivaLinha
      });
    }

    const cotacao = this.cotacaoRepo.create({
      tenantId: fornecedorId, // O dono do documento é quem tem que orçar (Fornecedor)
      vendedorId: fornecedorId, // Opcional
      clienteId: compradorId,
      numero: numCotacao,
      status: CotacaoStatus.SOLICITADA,
      subtotal,
      totalIva,
      total: subtotal + totalIva,
      observacoes: observacoes || `Solicitação via Marketplace B2B de: ${comprador.nomeFiscal}`,
      itens
    });

    const saved = await this.cotacaoRepo.save(cotacao);

    // Enviar Notificação Push WebSocket B2B para o Fornecedor
    try {
      await this.notificacoesGateway.enviarNotificacaoParaEmpresa(fornecedorId, {
        tipo: TipoNotificacao.COTACAO_RECEBIDA,
        titulo: 'Nova Cotação Solicitada',
        mensagem: `A empresa ${comprador.nomeFiscal} solicitou uma cotação (Ref: ${saved.numero}) no valor de MZN ${saved.total}`,
      });
    } catch (e) {
      // Ignorar erro se não houver gateway conectado no momento
    }

    return saved;
  }

  async findByVendedor(tenantId: string, page: number, limit: number) {
    const [data, total] = await this.cotacaoRepo.findAndCount({
      where: { tenantId },
      relations: ['itens'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findByCliente(clienteId: string, page: number, limit: number) {
    const [data, total] = await this.cotacaoRepo.findAndCount({
      where: { clienteId },
      relations: ['itens'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string, userEmpresaId: string) {
    const cotacao = await this.cotacaoRepo.findOne({
      where: { id },
      relations: ['itens'],
    });

    if (!cotacao) {
      throw new NotFoundException('Cotação não encontrada');
    }

    // Verificar se o usuário tem acesso (vendedor ou cliente)
    if (cotacao.tenantId !== userEmpresaId && cotacao.clienteId !== userEmpresaId) {
      throw new NotFoundException('Cotação não encontrada');
    }

    return cotacao;
  }

  async responderCotacao(id: string, fornecedorId: string) {
    const cotacao = await this.cotacaoRepo.findOne({ where: { id, tenantId: fornecedorId } });
    if (!cotacao) throw new NotFoundException('Cotação não encontrada ou não autorizada');
    
    if (cotacao.status !== CotacaoStatus.SOLICITADA) {
      throw new Error('Apenas cotações SOLICITADAS podem ser respondidas');
    }

    cotacao.status = CotacaoStatus.ENVIADA;
    const saved = await this.cotacaoRepo.save(cotacao);

    // Notificar cliente via WebSocket
    try {
      await this.notificacoesGateway.enviarNotificacaoParaEmpresa(saved.clienteId, {
        tipo: TipoNotificacao.COTACAO_RECEBIDA,
        titulo: 'Cotação Respondida',
        mensagem: `A cotação ${saved.numero} foi orçada e enviada pelo Fornecedor.`,
        documentoId: saved.id,
        acaoUrl: `/quotes/${saved.id}`,
        acaoTexto: 'Ver Cotação',
      });
    } catch (e) {
      console.log('Notificação não enviada:', e.message);
    }
    
    return saved;
  }

  async getWalletBalance(tenantId: string) {
    // Calcular saldo disponível baseado em pagamentos concluídos
    // menos saques já efetuados
    return {
      tenantId,
      saldoDisponivel: 0, // Implementar lógica
      saldoBloqueado: 0,
      totalRecebido: 0,
      totalSacado: 0,
    };
  }

  async requestWithdrawal(tenantId: string, data: { amount: number; bankAccount: string }) {
    // Implementar lógica de saque
    return {
      status: 'PENDENTE',
      amount: data.amount,
      reference: `WD${Date.now()}`,
    };
  }

  async getAuditLog(cotacaoId: string) {
    return this.eventStore.find({
      where: { aggregateId: cotacaoId },
      order: { createdAt: 'ASC' },
    });
  }
}
