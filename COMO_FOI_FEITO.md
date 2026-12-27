# Como este sistema foi construído

Este guia explica a ideia por trás do projeto de gerenciamento de férias e mostra uma ordem prática para construir algo parecido. O repositório tem duas aplicações independentes que conversam por HTTP:

```text
frontend/  React + TypeScript + Vite
     │ HTTP (Axios + token JWT)
     ▼
backend/VacationManager.API/  ASP.NET Core + EF Core
     │
     ▼
SQLite + migrations
```

## 1. Tecnologias escolhidas

| Parte | Tecnologia | Por que usar |
| --- | --- | --- |
| Interface | React, TypeScript e Vite | Componentes reutilizáveis, tipos e desenvolvimento rápido. |
| Rotas | React Router | Separa telas como login, funcionários e férias. |
| Estado de sessão | Zustand | Mantém o usuário autenticado no navegador. |
| Chamadas HTTP | Axios | Centraliza a URL da API e o envio do token. |
| API | ASP.NET Core (.NET 10) | Cria endpoints HTTP com controllers. |
| Dados | Entity Framework Core + SQLite | Modela tabelas em C# e gera o banco a partir de migrations. |
| Login | BCrypt + JWT | Senhas são armazenadas como hash e a API emite tokens temporários. |
| Documentação | Swagger | Permite testar os endpoints pelo navegador. |

## 2. Estrutura de pastas

```text
frontend/
  src/
    components/       # componentes reutilizáveis
    pages/            # uma tela por página
    services/         # chamadas à API
    store/            # estado de autenticação
    types/            # tipos TypeScript

backend/
  VacationManager.API/
    Controllers/      # endpoints HTTP
    Services/         # regras de negócio
    Models/           # entidades/tabelas e enums
    Data/             # DbContext e dados iniciais
    Migrations/       # histórico versionado do banco
    DTOs/             # formatos de entrada e saída da API
```

Essa separação é importante: a tela não deve acessar o banco diretamente. A tela chama um endpoint; o controller recebe a chamada; o service aplica a regra; e o `DbContext` consulta ou grava no banco.

## 3. Construindo a API passo a passo

### 3.1 Criar o projeto

```bash
dotnet new webapi -n VacationManager.API
cd VacationManager.API
dotnet add package Microsoft.EntityFrameworkCore.Sqlite
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet add package Microsoft.AspNetCore.Authentication.JwtBearer
dotnet add package BCrypt.Net-Next
dotnet add package Swashbuckle.AspNetCore
```

### 3.2 Modelar o domínio

Comece transformando as regras do negócio em classes. Neste projeto, os principais modelos são:

- `Employee`: dados do funcionário e seu status.
- `User`: login, hash da senha e perfil de acesso.
- `VacationRequest`: período, quantidade de dias e status das férias.
- `VacationHistory`: registro de ações sobre uma solicitação.
- `AutomationLog`: histórico das rotinas automáticas.

Os `enum`s deixam os estados explícitos. Por exemplo, `VacationStatus` diferencia uma solicitação pendente, aprovada, em andamento, concluída, rejeitada ou cancelada.

### 3.3 Criar o contexto do banco

Em `Data/AppDbContext.cs`, cada `DbSet<T>` representa uma tabela:

```csharp
public DbSet<Employee> Employees => Set<Employee>();
public DbSet<User> Users => Set<User>();
public DbSet<VacationRequest> VacationRequests => Set<VacationRequest>();
```

No método `OnModelCreating`, foram definidas as relações: um funcionário pode ter vários pedidos de férias; um pedido pode ter vários itens de histórico; um usuário pode estar associado a um funcionário.

### 3.4 Criar e aplicar migrations

Depois de criar ou mudar os modelos, gere uma migration. Ela é o arquivo que descreve uma alteração no banco e deve ser enviada ao Git junto com o código.

```bash
dotnet tool install --global dotnet-ef
dotnet ef migrations add InitialCreate
dotnet ef database update
```

O projeto já contém uma migration inicial em `Migrations/`. Ao iniciar a API, `DbSeeder.SeedAsync` executa as migrations pendentes e cria dados de demonstração quando a base está vazia.

### 3.5 Separar regras de negócio em services

Controllers devem ser pequenos: recebem a requisição, chamam um service e retornam a resposta. As regras ficam em `Services/`, como `EmployeeService`, `VacationService` e `AuthService`.

Exemplo do fluxo de login:

1. `AuthController` recebe `POST /api/auth/login`.
2. `AuthService` localiza o usuário pelo e-mail.
3. A senha enviada é comparada com `BCrypt.Verify`.
4. Se estiver correta, a API cria um JWT com id, e-mail, perfil e setor.
5. O frontend recebe o token e o guarda no navegador.

### 3.6 Registrar tudo em `Program.cs`

`Program.cs` é onde a aplicação é montada. Ele registra o SQLite, autenticação JWT, CORS, services, controllers e Swagger. A ordem do middleware importa:

```csharp
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
```

O CORS libera o frontend local (`http://localhost:5173`) para chamar a API. Em produção, substitua essa lista pelos domínios reais.

## 4. Construindo o frontend passo a passo

### 4.1 Criar o projeto React

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install axios zustand react-router-dom lucide-react date-fns
```

### 4.2 Criar tipos e services

Os tipos em `src/types/` descrevem os dados esperados do backend. Assim o TypeScript avisa quando uma tela usa uma propriedade inexistente ou passa dados errados.

Em `src/services/api.ts`, uma instância única do Axios concentra dois comportamentos:

- usa `http://localhost:5109/api` como base (ou `VITE_API_URL`, se definida);
- inclui `Authorization: Bearer <token>` quando há sessão;
- ao receber `401`, limpa a sessão e redireciona para `/login`.

Depois, services específicos (`employeeService`, `vacationService`, `dashboardService` e `authService`) chamam os endpoints sem misturar HTTP com a interface.

### 4.3 Guardar a sessão com Zustand

`src/store/authStore.ts` mantém o usuário atual. No login, ele salva token e usuário no `localStorage`; no logout, remove ambos. `ProtectedLayout.tsx` usa esse estado para impedir que páginas privadas sejam abertas sem autenticação.

### 4.4 Organizar a interface

- `pages/`: telas completas, como login, dashboard, funcionários e férias.
- `components/`: blocos que podem aparecer em mais de uma tela, como `Sidebar`, `StatusBadge` e o layout protegido.
- `services/`: comunicação com o backend.

Quando for conectar todas as telas ao app, a próxima etapa é configurar as rotas em `src/App.tsx` usando `BrowserRouter`, `Routes` e `Route`, incluindo `ProtectedLayout` como layout das rotas autenticadas.

## 5. Como executar localmente

Abra dois terminais.

**Terminal 1 — API**

```bash
cd backend/VacationManager.API
cp appsettings.example.json appsettings.json
# Edite appsettings.json e defina uma chave JWT longa e secreta.
dotnet restore
dotnet run
```

O Swagger deve ficar disponível na URL indicada pelo terminal (normalmente `/swagger`).

**Terminal 2 — frontend**

```bash
cd frontend
npm install
npm run dev
```

Abra a URL exibida pelo Vite, normalmente `http://localhost:5173`.

## 6. Segurança antes de publicar

O arquivo real `backend/VacationManager.API/appsettings.json` não foi enviado ao Git porque contém a conexão do banco e a chave JWT. Use `appsettings.example.json` como modelo e mantenha as credenciais apenas na sua máquina ou em variáveis de ambiente do servidor.

Também não publique:

- `.env`, tokens, senhas e chaves;
- `node_modules`, `bin`, `obj` e `dist`;
- bancos locais com dados reais;
- usuários e senhas de demonstração em um ambiente de produção.

Antes de colocar o sistema online, remova ou troque os dados criados por `DbSeeder`, gere uma chave JWT nova e configure o banco de produção.

## 7. Ciclo de trabalho recomendado

1. Crie ou altere o modelo C#.
2. Gere uma migration e teste o banco.
3. Implemente a regra no service.
4. Exponha a regra com um endpoint no controller.
5. Crie o tipo e o service correspondente no React.
6. Conecte a tela ao service e teste os estados de carregamento e erro.
7. Faça commit somente de código, migrations e arquivos de exemplo sem segredos.

Seguindo esse ciclo, frontend, API e banco evoluem juntos e o histórico do Git mostra exatamente como o sistema foi construído.
