import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EventStore } from '../../cotacoes/entities/event-store.entity';

export interface StoredEvent {
  id?: string;
  aggregateId: string;
  aggregateType: string;
  eventType: string;
  payload: Record<string, any>;
  metadata?: Record<string, any>;
  version?: number;
  occurredOn?: Date;
}

/**
 * Event Store simplificado para persistência de eventos de domínio
 * Implementação baseada em PostgreSQL
 */
@Injectable()
export class EventStoreService {
  private readonly logger = new Logger(EventStoreService.name);

  constructor(
    @InjectRepository(EventStore)
    private readonly eventRepo: Repository<EventStore>,
  ) {}

  /**
   * Armazena um evento no event store
   */
  async store(event: StoredEvent): Promise<string> {
    try {
      // Buscar última versão do aggregate
      const lastVersion = await this.getLastVersion(event.aggregateId);
      
      const eventEntity = this.eventRepo.create({
        aggregateId: event.aggregateId,
        aggregateType: event.aggregateType,
        eventType: event.eventType as any,
        payload: event.payload,
        metadata: event.metadata || {},
        version: lastVersion + 1,
        createdAt: new Date(),
      });

      const saved = await this.eventRepo.save(eventEntity);
      this.logger.debug(`Evento ${event.eventType} armazenado para aggregate ${event.aggregateId}`);
      
      return saved.id;
    } catch (error) {
      this.logger.error(`Erro ao armazenar evento: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Busca eventos por aggregate ID
   */
  async getEvents(aggregateId: string): Promise<StoredEvent[]> {
    const events = await this.eventRepo.find({
      where: { aggregateId },
      order: { version: 'ASC' },
    });

    return events.map(e => ({
      id: e.id,
      aggregateId: e.aggregateId,
      aggregateType: e.aggregateType,
      eventType: e.eventType,
      payload: e.payload,
      metadata: e.metadata,
      version: e.version,
      occurredOn: e.createdAt,
    }));
  }

  /**
   * Busca eventos por tipo
   */
  async getEventsByType(eventType: string, limit: number = 100): Promise<StoredEvent[]> {
    const events = await this.eventRepo.find({
      where: { eventType: eventType as any },
      order: { createdAt: 'DESC' },
      take: limit,
    });

    return events.map(e => ({
      id: e.id,
      aggregateId: e.aggregateId,
      aggregateType: e.aggregateType,
      eventType: e.eventType,
      payload: e.payload,
      metadata: e.metadata,
      version: e.version,
      occurredOn: e.createdAt,
    }));
  }

  /**
   * Obtém a última versão de um aggregate
   */
  async getLastVersion(aggregateId: string): Promise<number> {
    const result = await this.eventRepo
      .createQueryBuilder('event')
      .select('MAX(event.version)', 'max')
      .where('event.aggregateId = :aggregateId', { aggregateId })
      .getRawOne();

    return result?.max || 0;
  }

  /**
   * Verifica se existe evento com determinada chave de idempotência
   */
  async existsByIdempotencyKey(idempotencyKey: string): Promise<boolean> {
    const count = await this.eventRepo
      .createQueryBuilder('event')
      .where("event.metadata->>'idempotencyKey' = :key", { key: idempotencyKey })
      .getCount();

    return count > 0;
  }

  /**
   * Cria query builder para consultas customizadas
   */
  createQueryBuilder(alias: string) {
    return this.eventRepo.createQueryBuilder(alias);
  }
}


