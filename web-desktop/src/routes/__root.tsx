import { Outlet, createRootRoute, Link, useNavigate, useLocation } from '@tanstack/react-router'
import { 
  LayoutDashboard, FileText, CreditCard, Settings, LogOut, 
  Receipt, BarChart3, User,
  Package, Box
} from 'lucide-react'
import { NotificacoesDropdown } from '@/components/notificacoes-dropdown'
import { useAuth } from '@/contexts/auth-context'
import { useEffect } from 'react'

const PUBLIC_ROUTES = ['/', '/login', '/register', '/validar']

export const Route = createRootRoute({
  component: RootComponent,
})

function NavLink({ to, icon, label }: { to: string; icon: React.ReactNode; label: string }) {
  const location = useLocation()
  const isActive = location.pathname === to
  
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
        isActive 
          ? 'bg-[#dbeafe] text-[#1e3a5f] font-medium' 
          : 'text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#0f172a]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  )
}

function RootComponent() {
  const { user, isAuthenticated, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  
  const currentPath = location.pathname
  const isPublicRoute = PUBLIC_ROUTES.includes(currentPath)

  useEffect(() => {
    if (!isAuthenticated && !isPublicRoute) {
      navigate({ to: '/login' })
    }
  }, [isAuthenticated, isPublicRoute, navigate])

  if (isPublicRoute) {
    return <Outlet />
  }

  if (!isAuthenticated) {
    return null
  }

  const nomeEmpresa = user?.empresa?.nome || 'Empresa'

  return (
    <div className="min-h-screen flex bg-[#f8fafc]">
      <aside className="w-72 bg-white border-r border-[#e2e8f0] flex flex-col fixed left-0 top-0 h-screen z-40">
        <div className="p-6 border-b border-[#e2e8f0]">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#1e3a5f] rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
              <LayoutDashboard className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#0f172a]">FISCAL.MZ</h1>
              <p className="text-xs text-[#64748b] truncate max-w-[180px]" title={nomeEmpresa}>
                {nomeEmpresa}
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="px-3 text-xs font-semibold text-[#94a3b8] uppercase tracking-wider mb-3">
            Menu Principal
          </p>
          <NavLink to="/" icon={<LayoutDashboard size={18} />} label="Dashboard" />
          <NavLink to="/quotes" icon={<FileText size={18} />} label="Cotações B2B" />
          <NavLink to="/products" icon={<Package size={18} />} label="Artigos" />
          <NavLink to="/stock" icon={<Box size={18} />} label="Stock" />
          <NavLink to="/clients" icon={<Receipt size={18} />} label="Clientes" />
          <NavLink to="/payments" icon={<CreditCard size={18} />} label="Pagamentos" />
          <NavLink to="/fiscal" icon={<BarChart3 size={18} />} label="Fiscal" />
          <NavLink to="/reports" icon={<BarChart3 size={18} />} label="Relatórios" />

          <div className="pt-4 mt-4 border-t border-[#e2e8f0]">
            <p className="px-3 text-xs font-semibold text-[#94a3b8] uppercase tracking-wider mb-3">
              Configurações
            </p>
            <NavLink to="/settings" icon={<Settings size={18} />} label="Configurações" />
            <NavLink to="/profile" icon={<User size={18} />} label="Perfil" />
          </div>
        </nav>

        <div className="p-4 border-t border-[#e2e8f0]">
          <div className="flex items-center gap-3 p-3 bg-[#f8fafc] rounded-xl mb-3">
            <img 
              src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.nome || '')}&background=1e3a5f&color=fff`}
              alt={user?.nome}
              className="w-10 h-10 rounded-full"
            />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-[#0f172a] text-sm truncate">{user?.nome}</p>
              <p className="text-xs text-[#64748b] truncate">{user?.role}</p>
            </div>
            <NotificacoesDropdown />
          </div>
          
          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 border border-[#e2e8f0] hover:border-[#cbd5e1] hover:bg-[#f8fafc] text-[#64748b] hover:text-[#475569] rounded-xl font-medium transition-all text-sm"
          >
            <LogOut size={16} />
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-72 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
