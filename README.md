# 🏙️ Cidade Conectada CE

Plataforma digital de **denúncias e acompanhamento de problemas urbanos** no município de Horizonte – CE. O cidadão registra ocorrências (buracos, falta de iluminação, lixo, alagamentos, falta de água/energia) com foto e localização, e acompanha em tempo real a resposta dos órgãos públicos — medindo, inclusive, o **tempo de atendimento (SLA)** de cada solicitação.

> Projeto Acadêmico — Disciplina **Desafios do Ciberespaço** (2026).

---

## 🔗 Acesso em Produção

| Plataforma | Link |
|------------|------|
| 🌐 Aplicação Web | https://cidade-conecta-three.vercel.app |
| ⚙️ API (Backend) | https://cidade-conectada-api.onrender.com/health |
| 📱 Aplicativo Android | APK gerado via EAS Build (Expo) |

> O backend usa plano gratuito (Render) e "hiberna" após inatividade — a primeira requisição pode levar até ~50 segundos para responder.

---

## ✨ Funcionalidades

### Para o cidadão
- 📝 **Registro de ocorrências** com título, categoria, descrição e foto (câmera ou galeria)
- 📍 **Localização flexível**: por GPS (com geocodificação reversa automática) ou por **endereço digitado manualmente** (geocodificação direta) — permite registrar problemas de outro local
- 🗺️ **Mapa interativo** com todas as ocorrências, coloridas por status
- 📋 **Acompanhamento** das próprias ocorrências e do andamento de cada uma
- ⏱️ **Linha do tempo de atendimento (SLA)**: data/hora de cada etapa e tempo decorrido entre elas
- 📧 **Notificações por e-mail**: confirmação de registro e atualizações de status
- 🔑 **Recuperação e alteração de senha**

### Para a administração pública (Prefeitura)
- ⚙️ **Painel administrativo** com indicadores (total, abertos, resolvidos, taxa de resolução)
- ⏱️ **Tempo médio de resolução** (métrica de transparência e cobrança)
- 🔄 **Gestão de status** das ocorrências (com histórico e comentários)
- 📊 **Logs de acesso**: registro de cada login (usuário, data/hora e origem — app ou web)
- 📧 **Notificação automática** ao órgão competente conforme a categoria

### Níveis de acesso
- **Cidadão**: registra e acompanha ocorrências
- **Administrador (Prefeitura)**: gerencia ocorrências e visualiza indicadores
- **Master**: acesso total + gestão de administradores

### Privacidade e conformidade
- 🔒 Conformidade com a **LGPD**: tela de política de privacidade e consentimento explícito no cadastro

---

## 🛠️ Stack Tecnológica

**Backend**
- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- Autenticação JWT (access + refresh token)
- Resend (envio de e-mails via API)
- Cloudinary (armazenamento de imagens)

**Frontend Web**
- React + TypeScript + Vite
- Tailwind CSS
- React Router
- Leaflet (mapa)

**Mobile**
- React Native + Expo
- React Navigation
- react-native-maps

**Infraestrutura**
- Backend e banco: Render
- Web: Vercel
- Imagens: Cloudinary
- Build mobile: EAS Build (Expo)

---

## 🚀 Como rodar localmente

### Pré-requisitos
- Node.js 18+
- PostgreSQL 14+
- Expo Go (para testar o app no celular)

### 1. Clonar o repositório
```bash
git clone https://github.com/LeoRachits/Cidade_Conecta.git
cd Cidade_Conecta
```

### 2. Backend (porta 3333)
```bash
cd backend
npm install
# Configure o arquivo .env (veja .env.example)
npx prisma migrate dev
npm run dev
```

### 3. Frontend Web (porta 5173)
```bash
cd frontend
npm install
# Configure VITE_API_URL no .env apontando para a API local
npm run dev
```

### 4. Mobile (Expo)
```bash
cd mobile
npm install
npx expo start --tunnel
```

> São 3 terminais simultâneos: backend, frontend e mobile.

---

## 📁 Estrutura do Projeto

```
Cidade_Conecta/
├── backend/      # API REST (Node + Express + Prisma)
├── frontend/     # Aplicação Web (React + Vite)
└── mobile/       # Aplicativo (React Native + Expo)
```

---

## 👤 Autor

**Leandro Gonçalves Nascimento**
Projeto Acadêmico — Desafios do Ciberespaço, 2026
Horizonte – CE

---

> Este é um projeto acadêmico demonstrativo. Os e-mails de notificação são direcionados a um endereço de teste durante a demonstração.
