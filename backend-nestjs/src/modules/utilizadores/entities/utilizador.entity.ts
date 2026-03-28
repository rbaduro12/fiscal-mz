import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Empresa } from '../../empresas/entities/empresa.entity';

export enum UserRole {
  ADMIN = 'ADMIN',              // Admin da Empresa (acesso total à sua empresa)
  GESTOR = 'GESTOR',            // Gestor/Vendedor
  VENDEDOR = 'VENDEDOR',        // Vendedor (criar cotações)
  CONTABILISTA = 'CONTABILISTA', // Contabilista (fiscal, relatórios)
  ADMIN_SISTEMA = 'ADMIN_SISTEMA', // Super Admin (gestão global da plataforma)
}

@Entity('utilizadores')
export class Utilizador {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'empresa_id' })
  empresaId: string;

  @ManyToOne(() => Empresa, empresa => empresa.utilizadores)
  @JoinColumn({ name: 'empresa_id' })
  empresa: Empresa;

  @Column({ length: 255, unique: true })
  email: string;

  @Column({ length: 255, name: 'password_hash' })
  passwordHash: string;

  @Column({ length: 255 })
  nome: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.VENDEDOR,
  })
  role: UserRole;

  @Column({ length: 20, nullable: true })
  telefone: string;

  @Column({ nullable: true, name: 'ultimo_acesso' })
  ultimoAcesso: Date;

  @Column({ default: true })
  ativo: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
