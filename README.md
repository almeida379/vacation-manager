# 🏖️ Vacation Manager

Sistema de gestão de férias: registra os pedidos, passa pela aprovação do gestor e acompanha o período até o fim.

![Painel com funcionários ativos, solicitações pendentes e próximas férias](docs/dashboard.png)

## O que ele faz

- **Três perfis de acesso:** administrador, gestor e funcionário. O gestor lista só os pedidos do próprio setor.
- **Fluxo de solicitação:** criar, aprovar, rejeitar e cancelar, com histórico de cada ação.
- **Regras de negócio na API:** recusa datas no passado e períodos sobrepostos.
- **Automação diária:** um serviço em segundo plano inicia e encerra as férias na data certa.
- **Painel:** ativos, em férias, pendências e próximas saídas.

![Lista de solicitações com situação de cada uma](docs/solicitacoes.png)

## Tecnologias

| Parte | Usa |
| --- | --- |
| API | C#, ASP.NET Core (.NET 10), Entity Framework Core, Swagger |
| Banco | SQLite com migrations |
| Segurança | JWT e senhas com BCrypt |
| Interface | React 19, TypeScript, Vite, Zustand, Axios |

```mermaid
flowchart LR
  A[React + TypeScript] -->|HTTP + JWT| B[Controllers]
  B --> C[Services: regras de negócio]
  C --> D[(SQLite)]
  E[Rotina diária] --> D
```

## Como rodar

Você precisa do .NET 10 SDK e do Node.js 22.12 ou mais novo.

**1. API**

```bash
cd backend/VacationManager.API
cp appsettings.example.json appsettings.json
# troque o valor de Jwt:Key por uma chave longa e só sua
dotnet run
```

O banco é criado na primeira execução. A documentação fica em `http://localhost:5109/swagger`.

**2. Interface**, em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`.

**3. Entre com um usuário de demonstração**

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | `admin@empresa.com` | `Admin@123` |
| Gestor | `gestor@empresa.com` | `Gestor@123` |
| Funcionário | `funcionario@empresa.com` | `Func@123` |

Os dados são fictícios. Remova esses usuários antes de publicar o sistema.

## Próximos passos

- Formulário para criar solicitações na interface (hoje a criação é feita pela API)
- Limitar o funcionário a ver só as próprias solicitações
- Testes automatizados das regras de férias
- Publicar uma demonstração online

Quer ver como foi construído, passo a passo? Leia [COMO_FOI_FEITO.md](COMO_FOI_FEITO.md).
