import { createFileRoute, Link } from '@tanstack/react-router'
import { 
  ArrowRight, CheckCircle, Users, FileText, CreditCard, 
  Shield, Zap, BarChart3, Star, LayoutDashboard, Receipt, 
  QrCode, Lock, HeadphonesIcon, Building2
} from 'lucide-react'

export const Route = createFileRoute('/')({
  component: LandingPage,
})

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1e3a5f] rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-[#0f172a]">FISCAL.MZ</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-[#64748b] hover:text-[#1e3a5f] transition-colors font-medium">Funcionalidades</a>
            <a href="#how-it-works" className="text-[#64748b] hover:text-[#1e3a5f] transition-colors font-medium">Como Funciona</a>
            <a href="#pricing" className="text-[#64748b] hover:text-[#1e3a5f] transition-colors font-medium">Preços</a>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-[#0f172a] hover:text-[#1e3a5f] font-medium transition-colors">
              Entrar
            </Link>
            <Link 
              to="/register" 
              className="px-5 py-2.5 bg-[#1e3a5f] hover:bg-[#152a45] text-white rounded-xl font-medium transition-colors shadow-sm"
            >
              Começar Grátis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#dbeafe] rounded-full text-[#1e40af] text-sm font-medium mb-6">
                <Star className="w-4 h-4" />
                Sistema #1 de Gestão Fiscal em Moçambique
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-[#0f172a] leading-tight mb-6">
                Gestão Fiscal <br />
                <span className="text-[#1e3a5f]">Profissional</span>
              </h1>
              <p className="text-xl text-[#64748b] mb-8 max-w-lg">
                Plataforma empresarial completa para gestão de documentos fiscais, 
                cotações B2B e conformidade com a AGT.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link 
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1e3a5f] hover:bg-[#152a45] text-white rounded-xl font-semibold transition-colors shadow-md"
                >
                  Experimente Grátis
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <a 
                  href="#demo"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-[#f1f5f9] text-[#0f172a] rounded-xl font-semibold transition-colors border border-[#e2e8f0]"
                >
                  Ver Demonstração
                </a>
              </div>
              <div className="flex items-center gap-6 mt-8 pt-8 border-t border-[#e2e8f0]">
                <div className="flex -space-x-3">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full bg-[#e2e8f0] border-2 border-white flex items-center justify-center text-xs font-medium text-[#1e3a5f]">
                      {String.fromCharCode(64 + i)}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1 text-[#f59e0b]">
                    {[1,2,3,4,5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-[#64748b]">+500 empresas confiam</p>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-[#1e3a5f]/10 to-[#3b82f6]/10 rounded-3xl transform rotate-3" />
              <div className="relative bg-white rounded-3xl shadow-lg p-8 border border-[#e2e8f0]">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm text-[#94a3b8]">Vendas do Mês</p>
                    <p className="text-3xl font-bold text-[#0f172a]">MZN 245.000</p>
                  </div>
                  <div className="w-12 h-12 bg-[#d1fae5] rounded-xl flex items-center justify-center">
                    <BarChart3 className="w-6 h-6 text-[#059669]" />
                  </div>
                </div>
                <div className="h-32 bg-[#f8fafc] rounded-xl mb-6 flex items-end p-4 gap-2">
                  {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                    <div key={i} className="flex-1 bg-[#1e3a5f] rounded-t-lg" style={{height: `${h}%`}} />
                  ))}
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Cotações Pendentes', value: '12', color: 'bg-[#f59e0b]' },
                    { label: 'Pagamentos Recebidos', value: '18', color: 'bg-[#10b981]' },
                    { label: 'Documentos Emitidos', value: '45', color: 'bg-[#1e3a5f]' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-[#f8fafc] rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${item.color}`} />
                        <span className="text-sm text-[#64748b]">{item.label}</span>
                      </div>
                      <span className="font-semibold text-[#0f172a]">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white border-y border-[#e2e8f0]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '500+', label: 'Empresas' },
              { value: '50K+', label: 'Documentos Processados' },
              { value: 'MZN 10M+', label: 'Em Transações' },
              { value: '99.9%', label: 'Uptime' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <p className="text-4xl font-bold text-[#1e3a5f] mb-2">{stat.value}</p>
                <p className="text-[#64748b]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold text-[#0f172a] mb-4">
              Tudo que você precisa em um só lugar
            </h2>
            <p className="text-xl text-[#64748b]">
              Ferramentas empresariais poderosas para gerenciar seu negócio com eficiência.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <FileText className="w-6 h-6" />,
                title: 'Cotações B2B',
                description: 'Crie e envie cotações profissionais. Acompanhe negociações em tempo real.'
              },
              {
                icon: <CreditCard className="w-6 h-6" />,
                title: 'Pagamentos Integrados',
                description: 'Aceite M-Pesa, eMola, transferências e cartões. Automatize reconciliação.'
              },
              {
                icon: <QrCode className="w-6 h-6" />,
                title: 'QR Code Fiscal',
                description: 'Documentos com QR Code e hash de validação conforme exigências da AGT.'
              },
              {
                icon: <Shield className="w-6 h-6" />,
                title: 'Conformidade AGT',
                description: 'Documentos fiscais validados automaticamente. Exportação SAFT-AO.'
              },
              {
                icon: <Users className="w-6 h-6" />,
                title: 'Gestão de Clientes',
                description: 'Cadastro completo com histórico de transações e comunicação integrada.'
              },
              {
                icon: <Zap className="w-6 h-6" />,
                title: 'Automação',
                description: 'Workflows automáticos para cotações, pagamentos e lembretes.'
              },
            ].map((feature, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-sm border border-[#e2e8f0] hover:shadow-md transition-shadow group">
                <div className="w-14 h-14 bg-[#dbeafe] rounded-xl flex items-center justify-center text-[#1e3a5f] mb-6 group-hover:bg-[#1e3a5f] group-hover:text-white transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-[#0f172a] mb-3">{feature.title}</h3>
                <p className="text-[#64748b]">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="py-24 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold text-[#0f172a] mb-4">
              Como funciona
            </h2>
            <p className="text-xl text-[#64748b]">
              Comece a usar em minutos com nosso processo simplificado.
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: '01', title: 'Registe-se', desc: 'Crie sua conta gratuitamente em menos de 2 minutos.' },
              { step: '02', title: 'Configure', desc: 'Adicione seus dados fiscais e configure sua empresa.' },
              { step: '03', title: 'Crie', desc: 'Emita cotações, facturas e documentos fiscais.' },
              { step: '04', title: 'Receba', desc: 'Aceite pagamentos e acompanhe tudo em tempo real.' },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 bg-[#1e3a5f] text-white rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-6">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-[#0f172a] mb-3">{item.title}</h3>
                <p className="text-[#64748b]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-24 px-6 bg-[#0f172a]">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-white mb-6">
                Segurança e Conformidade em Primeiro Lugar
              </h2>
              <p className="text-lg text-slate-400 mb-8">
                Seus dados estão protegidos com criptografia de nível bancário. 
                Estamos em conformidade com as normas da AGT e lei de proteção de dados.
              </p>
              <div className="space-y-4">
                {[
                  { icon: <Lock className="w-5 h-5" />, text: 'Criptografia SSL de 256 bits' },
                  { icon: <Receipt className="w-5 h-5" />, text: 'Conformidade com AGT' },
                  { icon: <Building2 className="w-5 h-5" />, text: 'Backup automático diário' },
                  { icon: <Shield className="w-5 h-5" />, text: 'Autenticação de dois fatores' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-slate-300">
                    <div className="w-10 h-10 bg-[#1e3a5f] rounded-lg flex items-center justify-center text-white">
                      {item.icon}
                    </div>
                    {item.text}
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="bg-[#1e293b] rounded-3xl p-8 border border-slate-700">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                    <Lock className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <p className="text-white font-semibold">Sistema Seguro</p>
                    <p className="text-slate-400 text-sm">Validação em tempo real</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Hash Fiscal', value: 'SHA-256' },
                    { label: 'QR Code', value: 'Validado' },
                    { label: 'Certificado', value: 'ATCUD' },
                    { label: 'Última Sincronização', value: 'Agora' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                      <span className="text-slate-400">{item.label}</span>
                      <span className="text-green-400 font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-4xl font-bold text-[#0f172a] mb-4">
              Planos para todos os tamanhos
            </h2>
            <p className="text-xl text-[#64748b]">
              Comece gratuitamente e escale conforme seu negócio cresce.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'Básico',
                price: 'Grátis',
                desc: 'Para iniciar',
                features: ['Até 10 documentos/mês', '1 utilizador', 'Suporte por email', 'QR Code básico'],
                cta: 'Começar Grátis',
                popular: false,
              },
              {
                name: 'Profissional',
                price: 'MZN 2.999',
                period: '/mês',
                desc: 'Para empresas em crescimento',
                features: ['Documentos ilimitados', '5 utilizadores', 'Suporte prioritário', 'QR Code fiscal', 'API de integração'],
                cta: 'Experimentar',
                popular: true,
              },
              {
                name: 'Empresarial',
                price: 'Personalizado',
                desc: 'Para grandes empresas',
                features: ['Tudo do Profissional', 'Utilizadores ilimitados', 'Suporte dedicado 24/7', 'Personalização completa', 'Treinamento incluído'],
                cta: 'Contactar Vendas',
                popular: false,
              },
            ].map((plan, i) => (
              <div key={i} className={`rounded-2xl p-8 ${plan.popular ? 'bg-[#1e3a5f] text-white shadow-xl scale-105' : 'bg-white border border-[#e2e8f0]'}`}>
                {plan.popular && (
                  <div className="inline-block px-3 py-1 bg-[#3b82f6] rounded-full text-xs font-semibold mb-4">
                    Mais Popular
                  </div>
                )}
                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  {plan.period && <span className={plan.popular ? 'text-blue-200' : 'text-[#64748b]'}>{plan.period}</span>}
                </div>
                <p className={`text-sm mb-6 ${plan.popular ? 'text-blue-200' : 'text-[#64748b]'}`}>{plan.desc}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, fi) => (
                    <li key={fi} className="flex items-center gap-2">
                      <CheckCircle className={`w-5 h-5 ${plan.popular ? 'text-green-400' : 'text-[#10b981]'}`} />
                      <span className={plan.popular ? 'text-blue-100' : 'text-[#64748b]'}>{feature}</span>
                    </li>
                  ))}
                </ul>
                <button className={`w-full py-3 rounded-xl font-semibold transition-colors ${
                  plan.popular 
                    ? 'bg-white text-[#1e3a5f] hover:bg-blue-50' 
                    : 'bg-[#1e3a5f] text-white hover:bg-[#152a45]'
                }`}>
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-[#f8fafc]">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-[#0f172a] mb-6">
            Pronto para simplificar sua gestão fiscal?
          </h2>
          <p className="text-xl text-[#64748b] mb-8">
            Junte-se a mais de 500 empresas que já confiam no FISCAL.MZ
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#1e3a5f] hover:bg-[#152a45] text-white rounded-xl font-semibold transition-colors shadow-md"
            >
              Criar Conta Grátis
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a 
              href="mailto:suporte@fiscal.mz"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-[#f1f5f9] text-[#0f172a] rounded-xl font-semibold transition-colors border border-[#e2e8f0]"
            >
              <HeadphonesIcon className="w-5 h-5" />
              Falar com Especialista
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-[#e2e8f0] py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-[#1e3a5f] rounded-xl flex items-center justify-center">
                  <LayoutDashboard className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-[#0f172a]">FISCAL.MZ</span>
              </div>
              <p className="text-[#64748b] text-sm">
                Sistema de gestão fiscal e B2B para empresas em Moçambique.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-[#0f172a] mb-4">Produto</h4>
              <ul className="space-y-2 text-sm text-[#64748b]">
                <li><a href="#features" className="hover:text-[#1e3a5f]">Funcionalidades</a></li>
                <li><a href="#pricing" className="hover:text-[#1e3a5f]">Preços</a></li>
                <li><a href="#" className="hover:text-[#1e3a5f]">API</a></li>
                <li><a href="#" className="hover:text-[#1e3a5f]">Integrações</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#0f172a] mb-4">Empresa</h4>
              <ul className="space-y-2 text-sm text-[#64748b]">
                <li><a href="#" className="hover:text-[#1e3a5f]">Sobre Nós</a></li>
                <li><a href="#" className="hover:text-[#1e3a5f]">Blog</a></li>
                <li><a href="#" className="hover:text-[#1e3a5f]">Carreiras</a></li>
                <li><a href="#" className="hover:text-[#1e3a5f]">Contacto</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-[#0f172a] mb-4">Suporte</h4>
              <ul className="space-y-2 text-sm text-[#64748b]">
                <li><a href="#" className="hover:text-[#1e3a5f]">Centro de Ajuda</a></li>
                <li><a href="#" className="hover:text-[#1e3a5f]">Documentação</a></li>
                <li><a href="#" className="hover:text-[#1e3a5f]">Estado do Sistema</a></li>
                <li><a href="/validar" className="hover:text-[#1e3a5f]">Validar Documento</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-[#e2e8f0] flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-[#64748b]">
              © 2026 FISCAL.MZ. Todos os direitos reservados.
            </p>
            <div className="flex items-center gap-6 text-sm text-[#64748b]">
              <a href="#" className="hover:text-[#1e3a5f]">Privacidade</a>
              <a href="#" className="hover:text-[#1e3a5f]">Termos</a>
              <a href="#" className="hover:text-[#1e3a5f]">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
