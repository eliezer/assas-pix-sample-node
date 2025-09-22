# 🎯 Asaas PIX Integration

Uma aplicação Node.js completa para integração com PIX usando a API da Asaas.

## 🚀 Funcionalidades

- ✅ Criação de clientes na Asaas
- ✅ Geração de cobranças PIX
- ✅ QR Code automático
- ✅ Código PIX Copia e Cola
- ✅ Consulta de status de pagamentos
- ✅ Webhooks para notificações em tempo real
- ✅ Estorno de pagamentos
- ✅ Interface web para testes
- ✅ Rate limiting e segurança
- ✅ Logs estruturados

## 📋 Pré-requisitos

- Node.js 16+
- Conta na Asaas (https://www.asaas.com)
- API Key da Asaas

## 🛠️ Instalação

1. **Clone o repositório:**
```bash
git clone <repository-url>
cd asaas-pix-integration
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Configure as variáveis de ambiente:**
```bash
cp .env.example .env
```

Edite o arquivo `.env`:
```env
ASAAS_API_KEY=your_asaas_api_key_here
ASAAS_BASE_URL=https://sandbox.asaas.com/api/v3  # Para sandbox
# ASAAS_BASE_URL=https://api.asaas.com/v3        # Para produção
NODE_ENV=development
PORT=3000
WEBHOOK_SECRET=your_webhook_secret_here
```

4. **Execute a aplicação:**
```bash
# Desenvolvimento
npm run dev

# Produção
npm start
```

## 🔧 Como usar

### 1. Acesse a interface web
Abra http://localhost:3000 no seu navegador para usar a interface de demonstração.

### 2. API Endpoints

#### Clientes
```bash
# Criar cliente
POST /api/asaas/customers
{
  "name": "João Silva",
  "email": "joao@example.com",
  "phone": "11999999999",
  "cpfCnpj": "00000000000"
}

# Buscar cliente
GET /api/asaas/customers/:id

# Buscar clientes
GET /api/asaas/customers
```


#### Pagamentos PIX
```bash
# Criar cobrança PIX
POST /api/asaas/payments/pix
{
  "customerId": "cus_000000000000",
  "value": 100.00,
  "description": "Produto X",
  "dueDate": "2024-12-31"
}

# Consultar pagamento
GET /api/asaas/payments/:id

# Consultar status
GET /api/asaas/payments/:id/status

# Buscar informações PIX (QR Code)
GET /api/asaas/payments/:id/pix

# Listar pagamentos
GET /api/asaas/payments?status=PENDING&limit=10

# Estornar pagamento
POST /api/asaas/payments/:id/refund
{
  "value": 50.00,
  "description": "Estorno parcial"
}
```

### 3. Webhooks

Configure na Asaas o endpoint: `https://seu-dominio.com/webhook/asaas`

Eventos suportados:
- `PAYMENT_CREATED` - Pagamento criado
- `PAYMENT_UPDATED` - Pagamento atualizado
- `PAYMENT_CONFIRMED` - Pagamento confirmado
- `PAYMENT_RECEIVED` - Pagamento recebido
- `PAYMENT_OVERDUE` - Pagamento vencido
- `PAYMENT_DELETED` - Pagamento excluído
- `PAYMENT_REFUNDED` - Pagamento estornado

## 📊 Status dos Pagamentos

- `PENDING` - Aguardando pagamento
- `RECEIVED` - Recebido (não compensado)
- `CONFIRMED` - Confirmado (compensado)
- `OVERDUE` - Vencido
- `REFUNDED` - Estornado
- `RECEIVED_IN_CASH` - Recebido em dinheiro
- `REFUND_REQUESTED` - Estorno solicitado
- `REFUND_IN_PROGRESS` - Estorno em processamento
- `CHARGEBACK_REQUESTED` - Chargeback solicitado
- `CHARGEBACK_DISPUTE` - Chargeback em disputa
- `AWAITING_CHARGEBACK_REVERSAL` - Aguardando reversão de chargeback
- `DUNNING_REQUESTED` - Negativação solicitada
- `DUNNING_RECEIVED` - Recebido via negativação
- `AWAITING_RISK_ANALYSIS` - Aguardando análise

## 🔒 Segurança

- ✅ Rate limiting (100 req/15min por IP)
- ✅ Helmet.js para headers de segurança
- ✅ CORS configurado
- ✅ Validação de assinatura nos webhooks
- ✅ Sanitização de dados de entrada
- ✅ Logs de auditoria

## 🚀 Deploy

### Lightsail/EC2
```bash
# Instalar PM2
npm install -g pm2

# Executar aplicação
pm2 start server.js --name asaas-pix

# Configurar proxy reverso (Nginx)
server {
    listen 80;
    server_name bart.fun;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

## 📝 Logs

A aplicação gera logs estruturados para:
- ✅ Criação de pagamentos
- ✅ Webhooks recebidos
- ✅ Erros da API
- ✅ Requests HTTP
- ✅ Status changes

## 🔄 Fluxo de Pagamento PIX

1. **Cliente** acessa sua aplicação
2. **Aplicação** cria cobrança PIX via API
3. **Asaas** retorna QR Code e código copia-cola
4. **Cliente** paga via PIX
5. **Asaas** envia webhook de confirmação
6. **Aplicação** processa webhook e libera produto/serviço

## 🆘 Troubleshooting

### Erro 401 - Unauthorized
- Verifique se a API Key está correta
- Confirme se está usando o ambiente correto (sandbox/production)

### Erro 400 - Bad Request
- Valide os dados enviados
- CPF/CNPJ deve conter apenas números
- Valor deve ser maior que R$ 0,01

### Webhook não funciona
- Verifique se a URL é acessível publicamente
- Confirme se o WEBHOOK_SECRET está configurado
- Teste a assinatura do webhook

### QR Code não aparece
- Aguarde alguns segundos após criar o pagamento
- Tente buscar as informações PIX novamente
- Verifique se a cobrança foi criada com sucesso

## 📞 Suporte

- [Documentação Asaas](https://docs.asaas.com)
- [Status da API](https://status.asaas.com)
- [Suporte Asaas](https://ajuda.asaas.com)