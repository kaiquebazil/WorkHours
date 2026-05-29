# WorkHours - Controle de Horas Extras para Trabalhadores CLT

Uma aplicação moderna para trabalhadores CLT controlarem suas horas extras, banco de horas e ganhos mensais.

## Características Principais

- **Horários Flexíveis por Dia**: Configure horários diferentes para cada dia da semana
  - Segunda a sexta: 8h às 16h (sem almoço)
  - Sábado: 8h ao meio-dia (4 horas)
  - Domingo: folga
- **Registro Diário Inteligente**: Ao selecionar a data, o sistema mostra o dia da semana e se é feriado/folga
- **Cálculo Automático**: Horas extras 50% (dias úteis/sábados) e 100% (domingos/feriados)
- **Gerenciador de Feriados**: Adicione feriados customizados e o sistema detecta automaticamente
- **Relatório Mensal Profissional**: 
  - Tabela com resumo de cada dia do mês
  - Separação de horas normais vs extras 50% vs extras 100%
  - Cálculo automático de valores por tipo
  - Total mensal com breakdown detalhado
- **Dashboard com Tabela Visual**: Visualize todos os registros do mês em formato de tabela como em RH profissional
- **Banco de Horas**: Acumule ou receba pagamento por horas extras
- **Dark Mode**: Interface adaptável com modo escuro obrigatório
- **Seguro**: Dados sincronizados com Supabase, apenas você acessa seus dados
- **100% Responsivo**: Funciona perfeitamente em mobile, tablet e desktop

## Requisitos

- Node.js 16+
- npm ou yarn
- Conta Supabase

## Setup

### 1. Clonar e Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=sua_url_supabase_aqui
VITE_SUPABASE_ANON_KEY=sua_chave_anon_aqui
```

Você pode encontrar essas informações no Painel do Supabase > Settings > API.

### 3. Desenvolvimento

```bash
npm run dev
```

A aplicação abrirá em `http://localhost:5173`

### 4. Build para Produção

```bash
npm run build
```

Os arquivos compilados estarão em `dist/`

## Fluxo da Aplicação

1. **Autenticação**: Crie uma conta com email e senha

2. **Onboarding**: Configure seus dados básicos em 3 passos:
   - **Passo 1**: Nome e salário mensal
   - **Passo 2**: Horários para cada dia da semana
     - Escolha se trabalha em cada dia
     - Configure entrada e saída customizadas
     - Defina total de horas do dia
     - Indique se tem intervalo de almoço
   - **Passo 3**: Finalize com modo de banco de horas

3. **Dashboard**: 
   - Cards com métricas principais (horas extras, ganho, banco de horas)
   - Navegação por meses
   - Botões de ação rápida: Registrar, Relatório, Feriados
   - Tabela com todos os registros do mês

4. **Registre Dias**: 
   - Selecione a data
   - Veja automaticamente qual dia da semana é
   - Veja se é feriado/folga
   - Digite entrada, saída e horários de almoço
   - Pré-visualização do cálculo antes de salvar

5. **Gerenciar Feriados**:
   - Adicione feriados customizados
   - O sistema detecta automaticamente como feriado
   - Veja lista de feriados do mês

6. **Relatório Mensal**:
   - Tabela profissional com cada dia do mês
   - Separação clara de horas normais vs extras
   - Cálculo de valores por tipo
   - Resumo com totais mensais

## Cálculos

### Valor da Hora
```
Valor Hora = Salário Mensal ÷ Carga Horária Mensal
Exemplo: R$ 2.200 ÷ 220h = R$ 10/hora
```

### Horas Extras
- **Dias úteis e sábados**: 50% de acréscimo (1.5x)
- **Domingos e feriados**: 100% de acréscimo (2x)

### Exemplo
```
Salário: R$ 2.200
Carga: 220h mensais
Hora normal: R$ 10
Hora extra 50%: R$ 15
Hora extra 100%: R$ 20
```

## Tecnologias

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL)
- **Autenticação**: Supabase Auth
- **Roteamento**: React Router v6
- **Ícones**: Lucide React
- **Build**: Vite

## Estrutura de Pastas

```
src/
├── components/          # Componentes React
│   ├── Auth.tsx        # Página de login
│   ├── Onboarding.tsx  # Setup inicial
│   ├── Dashboard.tsx   # Página principal
│   ├── Settings.tsx    # Configurações
│   └── WorkEntryForm.tsx # Formulário de registro
├── context/            # Context API
│   ├── AuthContext.tsx # Gerenciamento de autenticação
│   └── ThemeContext.tsx # Gerenciamento de tema
├── lib/               # Utilitários
│   ├── supabase.ts    # Cliente Supabase
│   └── calculations.ts # Lógica de cálculos
└── App.tsx            # Router principal
```

## Funcionalidades Principais

### 1. Registro de Horas
- Digite entrada, saída e almoço
- Pré-visualize antes de salvar
- Veja o cálculo automático de extras

### 2. Dashboard
- Cards com principais métricas
- Lista de registros do mês
- Navegação por meses

### 3. Configurações
- Edite seus dados a qualquer momento
- Altere modo de banco de horas
- Atualize horários e salário

### 4. Segurança
- Autenticação por email/senha
- RLS (Row Level Security) no Supabase
- Dados criptografados e privados

## Regras Trabalhistas Implementadas

- ✓ Horários flexíveis por dia da semana (seg-sex, sábado, domingo)
- ✓ Suporte a intervalos de almoço customizáveis por dia
- ✓ Horas extras 50%: dias úteis e sábados (quando houve trabalho acima do configurado)
- ✓ Horas extras 100%: domingos e feriados (trabalho integral)
- ✓ Cálculo automático de banco de horas
- ✓ Detecção de horas negativas
- ✓ Indicação visual de feriados/folgas ao registrar dia
- ✓ Tabela mensal com cores diferenciadas

## Recursos Avançados

- ✓ Gerenciador de feriados customizáveis
- ✓ Relatório mensal com análise de horas
- ✓ Interface totalmente responsiva para mobile/tablet
- ✓ Tema escuro integrado
- ✓ Previsão de valores com pré-visualização

## Roadmap Futuro

- [ ] Exportação de relatórios em PDF/Excel
- [ ] Gráficos com tendências de horas
- [ ] Suporte a múltiplos empregos
- [ ] Sincronização offline com localStorage
- [ ] Integração WhatsApp (Premium)
- [ ] IA de análise trabalhista (Premium)
- [ ] Alertas de horas limites
- [ ] Agendamento automático

## Licença

MIT

## Suporte

Para dúvidas ou problemas, contacte o desenvolvedor.
