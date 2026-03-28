import { createFileRoute } from '@tanstack/react-router'
import { Camera, Mail, Phone, Building2, MapPin, FileText, CreditCard, Save } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'
import { useState } from 'react'

export const Route = createFileRoute('/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.nome || '',
    email: user?.email || '',
    phone: user?.telefone || '',
    companyName: user?.empresa?.nome || '',
    companyAddress: user?.empresa?.endereco || '',
    nuit: user?.empresa?.nuit || '',
  })

  const handleSave = () => {
    // Aqui iria a chamada API para salvar
    setIsEditing(false)
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#0f172a] mb-1">
          Meu Perfil
        </h1>
        <p className="text-[#64748b]">
          Gerencie suas informações pessoais e da empresa
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e2e8f0] text-center">
            <div className="relative inline-block mb-4">
              <img 
                src={user?.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.nome || '')}&background=C67B5C&color=fff`}
                alt={user?.nome}
                className="w-32 h-32 rounded-2xl border-4 border-[#e2e8f0] mx-auto"
              />
              <button className="absolute bottom-2 right-2 w-10 h-10 bg-[#1e3a5f] hover:bg-[#152a45] text-white rounded-xl flex items-center justify-center shadow-lg transition-colors">
                <Camera className="w-5 h-5" />
              </button>
            </div>
            
            <h2 className="font-bold font-semibold text-xl text-[#0f172a] mb-1">
              {user?.nome}
            </h2>
            <p className="text-[#64748b] text-sm mb-4">{user?.email}</p>
            
            <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-medium ${
              user?.role === 'ADMIN' 
                ? 'bg-[#1e3a5f]/10 text-[#1e3a5f]' 
                : 'bg-[#d1fae5] text-[#065f46]'
            }`}>
              {user?.role === 'ADMIN' ? 'Administrador' : 'Cliente'}
            </span>

            <div className="mt-6 pt-6 border-t border-[#e2e8f0]">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-[#f1f5f9] rounded-xl">
                  <FileText className="w-5 h-5 text-[#1e3a5f] mx-auto mb-1" />
                  <p className="text-2xl font-bold text-[#0f172a]">8</p>
                  <p className="text-xs text-[#94a3b8]">Cotações</p>
                </div>
                <div className="p-3 bg-[#f1f5f9] rounded-xl">
                  <CreditCard className="w-5 h-5 text-[#065f46] mx-auto mb-1" />
                  <p className="text-2xl font-bold text-[#0f172a]">5</p>
                  <p className="text-xs text-[#94a3b8]">Pagamentos</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#e2e8f0]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold font-semibold text-xl text-[#0f172a]">
                Informações Pessoais
              </h3>
              {!isEditing ? (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-[#1e3a5f] hover:bg-[#152a45] text-white rounded-lg font-medium transition-colors"
                >
                  Editar
                </button>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-[#cbd5e1] hover:border-[#1e3a5f] text-[#64748b] rounded-lg font-medium transition-colors"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={handleSave}
                    className="px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Salvar
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-[#0f172a] mb-2">
                  Nome Completo
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] disabled:bg-[#f1f5f9] disabled:cursor-not-allowed transition-colors"
                  />
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-[#0f172a] mb-2">
                    <Mail className="w-4 h-4 inline mr-2" />
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] disabled:bg-[#f1f5f9] disabled:cursor-not-allowed transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0f172a] mb-2">
                    <Phone className="w-4 h-4 inline mr-2" />
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    disabled={!isEditing}
                    className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] disabled:bg-[#f1f5f9] disabled:cursor-not-allowed transition-colors"
                  />
                </div>
              </div>

              {/* NUIT */}
              <div>
                <label className="block text-sm font-medium text-[#0f172a] mb-2">
                  <Building2 className="w-4 h-4 inline mr-2" />
                  NUIT
                </label>
                <input
                  type="text"
                  value={formData.nuit}
                  onChange={(e) => setFormData({...formData, nuit: e.target.value})}
                  disabled={!isEditing}
                  className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] disabled:bg-[#f1f5f9] disabled:cursor-not-allowed transition-colors"
                />
              </div>

              {/* Company */}
              <div className="border-t border-[#e2e8f0] pt-6">
                <h4 className="font-bold font-semibold text-lg text-[#0f172a] mb-4">
                  Dados da Empresa
                </h4>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#0f172a] mb-2">
                      Nome da Empresa
                    </label>
                    <input
                      type="text"
                      value={formData.companyName}
                      onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                      disabled={!isEditing}
                      className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] disabled:bg-[#f1f5f9] disabled:cursor-not-allowed transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#0f172a] mb-2">
                      <MapPin className="w-4 h-4 inline mr-2" />
                      Endereço
                    </label>
                    <textarea
                      value={formData.companyAddress}
                      onChange={(e) => setFormData({...formData, companyAddress: e.target.value})}
                      disabled={!isEditing}
                      rows={3}
                      className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] disabled:bg-[#f1f5f9] disabled:cursor-not-allowed transition-colors resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#e2e8f0] mt-6">
            <h3 className="font-bold font-semibold text-xl text-[#0f172a] mb-6">
              Alterar Senha
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#0f172a] mb-2">
                  Senha Atual
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] transition-colors"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#0f172a] mb-2">
                    Nova Senha
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#0f172a] mb-2">
                    Confirmar Nova Senha
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-[#f8fafc] border border-[#e2e8f0] rounded-xl text-[#0f172a] focus:outline-none focus:border-[#1e3a5f] transition-colors"
                  />
                </div>
              </div>
              <button className="px-6 py-3 bg-[#0f172a] hover:bg-[#64748b] text-white rounded-xl font-medium transition-colors">
                Alterar Senha
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
