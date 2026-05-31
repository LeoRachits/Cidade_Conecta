// src/app/AccessLogsPage.tsx
import { useEffect, useState } from 'react'

import api from '../lib/api'

interface AccessLog {
  id: string
  userId: string
  userName: string
  userRole: string
  source: string
  createdAt: string
}

interface AccessLogsData {
  logs: AccessLog[]
  total: number
  totalWeb: number
  totalApp: number
}

function roleLabel(role: string) {
  if (role === 'MASTER') return 'Master'
  if (role === 'ADMIN') return 'Admin'
  return 'Cidadão'
}

function roleBadge(role: string) {
  if (role === 'MASTER') return 'bg-purple-100 text-purple-700'
  if (role === 'ADMIN') return 'bg-yellow-100 text-yellow-700'
  return 'bg-teal-100 text-teal-700'
}

export default function AccessLogsPage() {
  const [data, setData] = useState<AccessLogsData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<AccessLogsData>('/admin/access-logs')
      .then((res) => setData(res.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center py-20 text-gray-400">Carregando logs...</div>
  if (!data) return <div className="text-center py-20 text-red-400">Erro ao carregar logs</div>

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-gray-800">📋 Logs de Acesso</h1>

      {/* Contadores */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-blue-800">{data.total}</div>
          <div className="text-xs text-blue-700 mt-1">Total de Acessos</div>
        </div>
        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-indigo-800">{data.totalWeb}</div>
          <div className="text-xs text-indigo-700 mt-1">🌐 Via Web</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <div className="text-3xl font-bold text-green-800">{data.totalApp}</div>
          <div className="text-xs text-green-700 mt-1">📱 Via App</div>
        </div>
      </div>

      {/* Tabela de logs */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-800 mb-4">Últimos 100 acessos</h2>
        {data.logs.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-8">Nenhum acesso registrado ainda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-200">
                  <th className="pb-2 font-medium">Usuário</th>
                  <th className="pb-2 font-medium">Tipo</th>
                  <th className="pb-2 font-medium">Origem</th>
                  <th className="pb-2 font-medium text-right">Data / Hora</th>
                </tr>
              </thead>
              <tbody>
                {data.logs.map((log) => (
                  <tr key={log.id} className="border-b border-gray-50">
                    <td className="py-2.5 text-gray-800 font-medium">{log.userName}</td>
                    <td className="py-2.5">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${roleBadge(log.userRole)}`}>
                        {roleLabel(log.userRole)}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-600">
                      {log.source === 'app' ? '📱 App' : '🌐 Web'}
                    </td>
                    <td className="py-2.5 text-gray-500 text-right">
                      {new Date(log.createdAt).toLocaleString('pt-BR', {
                        day: '2-digit', month: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
