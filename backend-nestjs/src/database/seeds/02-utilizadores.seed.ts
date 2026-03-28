import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Utilizador, UserRole } from '../../modules/utilizadores/entities/utilizador.entity';
import { Empresa } from '../../modules/empresas/entities/empresa.entity';

export async function seedUtilizadores(dataSource: DataSource): Promise<void> {
  const userRepo = dataSource.getRepository(Utilizador);
  const empresaRepo = dataSource.getRepository(Empresa);

  // Buscar empresas
  const empresas = await empresaRepo.find();

  if (empresas.length === 0) {
    console.log('⚠️  Nenhuma empresa encontrada. Execute o seed de empresas primeiro.');
    return;
  }

  const utilizadores = [
    // ============================================
    // EMPRESA 1: Construções Maputo, Lda (NUIT: 400123456)
    // ============================================
    {
      email: 'admin.maputo@construcoes.co.mz',
      password: 'Teste@123',
      nome: 'Carlos Manuel',
      role: UserRole.ADMIN,
      empresaNuit: '400123456',
    },
    {
      email: 'contabilista.maputo@construcoes.co.mz',
      password: 'Teste@123',
      nome: 'Fernanda Silva',
      role: UserRole.CONTABILISTA,
      empresaNuit: '400123456',
    },
    {
      email: 'vendas.maputo@construcoes.co.mz',
      password: 'Teste@123',
      nome: 'Roberto Carlos',
      role: UserRole.VENDEDOR,
      empresaNuit: '400123456',
    },

    // ============================================
    // EMPRESA 2: Tecnologia Sul, SA (NUIT: 500789012)
    // ============================================
    {
      email: 'admin@tecsul.co.mz',
      password: 'Teste@123',
      nome: 'Paulo Mendes',
      role: UserRole.ADMIN,
      empresaNuit: '500789012',
    },
    {
      email: 'financeiro@tecsul.co.mz',
      password: 'Teste@123',
      nome: 'Sandra Lima',
      role: UserRole.CONTABILISTA,
      empresaNuit: '500789012',
    },
    {
      email: 'comercial@tecsul.co.mz',
      password: 'Teste@123',
      nome: 'Miguel Santos',
      role: UserRole.VENDEDOR,
      empresaNuit: '500789012',
    },

    // ============================================
    // EMPRESA 3: ABC Comercial, Lda (NUIT: 400987654)
    // ============================================
    {
      email: 'admin@abc.co.mz',
      password: 'admin123',
      nome: 'Manuel Fernando',
      role: UserRole.ADMIN,
      empresaNuit: '400987654',
    },
    {
      email: 'vendedor@abc.co.mz',
      password: 'vendedor123',
      nome: 'Maria dos Santos',
      role: UserRole.VENDEDOR,
      empresaNuit: '400987654',
    },

    // ============================================
    // ADMIN GERAL DO SISTEMA
    // Acesso global a todas as empresas e configurações
    // ============================================
    {
      email: 'superadmin@sistema.co.mz',
      password: 'AdminGeral@2024#',
      nome: 'Super Administrador',
      role: UserRole.ADMIN, // ADMIN com permissões especiais via código
      empresaNuit: '400123456', // Empresa base (mas pode ver todas)
    },
  ];

  for (const userData of utilizadores) {
    const exists = await userRepo.findOne({
      where: { email: userData.email },
    });

    if (!exists) {
      const empresa = empresas.find(e => e.nuit === userData.empresaNuit);
      
      if (!empresa) {
        console.log(`⚠️  Empresa não encontrada para: ${userData.email}`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = userRepo.create({
        email: userData.email,
        passwordHash: hashedPassword,
        nome: userData.nome,
        role: userData.role,
        empresaId: empresa.id,
        ativo: true,
      });

      await userRepo.save(user);
      console.log(`✅ Utilizador criado: ${user.nome} (${user.email}) - ${user.role}`);
    } else {
      console.log(`⏭️  Utilizador já existe: ${userData.email}`);
    }
  }
}
