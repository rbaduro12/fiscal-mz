import { Outlet, createRootRoute, Link, useNavigate, useLocation } from '@tanstack/react-router'
import { 
  LayoutDashboard, FileText, CreditCard, Settings, LogOut, 
  Receipt, BarChart3, User, ChevronDown,
  Package, Box, Store, Warehouse
} from 'lucide-react'
import { NotificacoesDropdown } from '@/components/notificacoes-dropdown'
import { useAuth } from '@/contexts/auth-context'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const PUBLIC_ROUTES = ['/', '/login', '/register', '/validar']

export const Route = createRootRoute({
  component: RootComponent,
})

function NavLink({ to, icon, label, child = false }: { to: string; icon: React.ReactNode; label: string; child?: boolean }) {
  const location = useLocation()
  const isActive = location.pathname === to || (to !== '/' && location.pathname.startsWith(to))
  
  return (
    <Link
      to={to}
      className={cn(
        "flex items-center gap-3 py-2.5 rounded-xl transition-all duration-200 group text-sm font-medium",
        child ? "px-4" : "px-3",
        isActive 
          ? child 
            ? "text-blue-600 bg-blue-50/50" 
            : "bg-blue-600 text-white shadow-md shadow-blue-500/20" 
          : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      <div className={cn("transition-colors", isActive ? child ? "text-blue-600" : "text-white" : "text-slate-400 group-hover:text-slate-600")}>
        {icon}
      </div>
      <span>{label}</span>
    </Link>
  )
}

function NavAccordion({ label, icon, children, paths = [] }: { label: string, icon: React.ReactNode, children: React.ReactNode, paths: string[] }) {
  const location = useLocation()
  const hasActiveChild = paths.some(path => location.pathname.startsWith(path))
  const [isOpen, setIsOpen] = useState(hasActiveChild)

  return (
    <div className="mb-1 space-y-1">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group text-sm font-medium",
          hasActiveChild && !isOpen 
            ? "bg-blue-50/80 text-blue-900" 
            : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
        )}
      >
        <div className="flex items-center gap-3">
          <div className={cn("transition-colors", hasActiveChild && !isOpen ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600")}>
            {icon}
          </div>
          <span>{label}</span>
        </div>
        <ChevronDown size={14} className={cn("transition-transform duration-300 text-slate-400", isOpen ? "rotate-180" : "")} />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pl-6 pr-2 py-1 space-y-1 border-l-2 border-slate-100 ml-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
    // Redirect logic: if authenticated and on root, redirect to dashboard
    if (isAuthenticated && currentPath === '/') {
      navigate({ to: '/dashboard' })
    }
  }, [isAuthenticated, isPublicRoute, currentPath, navigate])

  if (isPublicRoute) {
    return <Outlet />
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen flex bg-slate-50/50">
      <aside className="w-[280px] bg-white border-r border-slate-200/60 flex flex-col fixed left-0 top-0 h-screen z-40 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        {/* LOGO AREA */}
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20 text-white">
            <LayoutDashboard size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-800 tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500">
              FISCAL.MZ
            </h1>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
              Enterprise Hub
            </p>
          </div>
        </div>

        {/* NAVIGATION MENUS */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto no-scrollbar scroll-smooth">
          
          <div className="mb-6">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Visão Geral</p>
            <NavLink to="/dashboard" icon={<LayoutDashboard size={18} />} label="Dashboard Principal" />
            <NavLink to="/marketplace" icon={<Store size={18} />} label="Marketplace B2B" />
          </div>

          <div className="mb-6">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Operações</p>
            <NavLink to="/quotes" icon={<FileText size={18} />} label="Cotações & Contratos" />
            
            <NavAccordion 
              label="Logística & Armazém" 
              icon={<Warehouse size={18} />} 
              paths={['/armazem', '/products', '/stock']}
            >
              <NavLink child to="/armazem" icon={<BarChart3 size={16} />} label="Estado do Armazém" />
              <NavLink child to="/products" icon={<Package size={16} />} label="Catálogo de Artigos" />
              <NavLink child to="/stock" icon={<Box size={16} />} label="Movimentos de Stock" />
            </NavAccordion>

            <NavLink to="/clients" icon={<User size={18} />} label="Meus Clientes" />
            <NavLink to="/payments" icon={<CreditCard size={18} />} label="Flúxo Financeiro" />
          </div>

          <div className="mb-6">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Contabilidade AT</p>
            <NavLink to="/fiscal" icon={<Receipt size={18} />} label="Modelo A & IVA" />
            <NavLink to="/reports" icon={<FileText size={18} />} label="Explorador de Pastas" />
          </div>

        </nav>

        {/* FOOTER USER / SETTINGS */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
          <div className="space-y-1 mb-4">
            <NavLink to="/settings" icon={<Settings size={18} />} label="Configurações" />
            <NavLink to="/profile" icon={<User size={18} />} label="O Meu Perfil" />
          </div>
          
          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded-xl font-semibold transition-all text-sm shadow-sm"
          >
            <LogOut size={16} />
            Encerrar Sessão
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-[280px] h-screen flex flex-col overflow-hidden bg-slate-50/50">
        
        {/* Topbar Premium */}
        <header className="h-[72px] flex-shrink-0 bg-white/70 backdrop-blur-xl border-b border-slate-200/60 px-8 flex items-center justify-between z-30 sticky top-0">
          <div className="flex items-center gap-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 tracking-tight flex items-center gap-2">
                Bom dia, <span className="text-blue-600">{user?.nome?.split(' ')[0]}</span> 👋
              </h2>
              <p className="text-[13px] font-medium text-slate-500">
                {user?.empresa?.nome || 'Gestão Inteligente B2B'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-5">
            <div className="hidden lg:flex items-center bg-white border border-slate-200 hover:border-blue-300 transition-colors px-4 py-2 rounded-full w-72 shadow-sm focus-within:ring-4 focus-within:ring-blue-100 focus-within:border-blue-400">
              <svg className="w-4 h-4 text-slate-400 mr-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input 
                type="text" 
                placeholder="Pesquisar faturas, clientes ou stock..." 
                className="bg-transparent border-none outline-none text-[13px] font-medium w-full text-slate-700 placeholder-slate-400"
              />
            </div>

            <div className="h-6 w-px bg-slate-200 hidden lg:block"></div>

            <div className="relative z-50">
               <NotificacoesDropdown />
            </div>
            
            <div className="flex items-center gap-3 pl-2 cursor-pointer group">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors leading-none">{user?.nome}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">{user?.role}</p>
              </div>
              <div className="w-10 h-10 rounded-full ring-2 ring-white shadow-md overflow-hidden bg-slate-100 shrink-0">
                <img 
                    src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.nome || '')}&background=2563eb&color=fff`}
                    alt="Avatar" 
                    className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </header>

        {/* Outlet Area */}
        <div className="flex-1 overflow-auto p-6 md:p-8">
          <Outlet />
        </div>

      </main>
    </div>
  )
}
