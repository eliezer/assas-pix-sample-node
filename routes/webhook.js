const express = require('express');
const crypto = require('crypto');

const router = express.Router();

// Middleware para validar webhook
const validateWebhook = (req, res, next) => {
  const signature = req.headers['asaas-signature'];
  const webhookSecret = process.env.WEBHOOK_SECRET;
  
  if (!signature || !webhookSecret) {
    return res.status(401).json({ error: 'Unauthorized webhook' });
  }

  const payload = JSON.stringify(req.body);
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(payload)
    .digest('hex');

  if (signature !== expectedSignature) {
    return res.status(401).json({ error: 'Invalid webhook signature' });
  }

  next();
};

// Webhook endpoint
router.post('/asaas', validateWebhook, async (req, res) => {
  try {
    const { event, payment } = req.body;
    
    console.log(`📨 Webhook received: ${event}`, {
      paymentId: payment?.id,
      status: payment?.status,
      value: payment?.value,
      timestamp: new Date().toISOString()
    });

    // Processar diferentes tipos de eventos
    switch (event) {
      case 'PAYMENT_CREATED':
        await handlePaymentCreated(payment);
        break;
        
      case 'PAYMENT_UPDATED':
        await handlePaymentUpdated(payment);
        break;
        
      case 'PAYMENT_CONFIRMED':
        await handlePaymentConfirmed(payment);
        break;
        
      case 'PAYMENT_RECEIVED':
        await handlePaymentReceived(payment);
        break;
        
      case 'PAYMENT_OVERDUE':
        await handlePaymentOverdue(payment);
        break;
        
      case 'PAYMENT_DELETED':
        await handlePaymentDeleted(payment);
        break;
        
      case 'PAYMENT_REFUNDED':
        await handlePaymentRefunded(payment);
        break;
        
      default:
        console.log(`⚠️  Unhandled webhook event: ${event}`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('❌ Webhook processing error:', error);
    res.status(500).json({ error: 'Webhook processing failed' });
  }
});

// Handlers para diferentes eventos
async function handlePaymentCreated(payment) {
  console.log('💰 Payment created:', payment.id);
  // Implementar lógica específica para pagamento criado
  // Ex: notificar sistema interno, salvar no banco de dados
}

async function handlePaymentUpdated(payment) {
  console.log('🔄 Payment updated:', payment.id, 'Status:', payment.status);
  // Implementar lógica para atualização de pagamento
}

async function handlePaymentConfirmed(payment) {
  console.log('✅ Payment confirmed:', payment.id);
  // Implementar lógica para pagamento confirmado
  // Ex: liberar produto/serviço, enviar email de confirmação
}

async function handlePaymentReceived(payment) {
  console.log('💵 Payment received:', payment.id, 'Value:', payment.value);
  // Implementar lógica para pagamento recebido
  // Ex: atualizar status do pedido, processar entrega
}

async function handlePaymentOverdue(payment) {
  console.log('⏰ Payment overdue:', payment.id);
  // Implementar lógica para pagamento vencido
  // Ex: enviar notificação, suspender serviço
}

async function handlePaymentDeleted(payment) {
  console.log('🗑️  Payment deleted:', payment.id);
  // Implementar lógica para pagamento excluído
}

async function handlePaymentRefunded(payment) {
  console.log('↩️  Payment refunded:', payment.id);
  // Implementar lógica para estorno
  // Ex: restaurar produto, notificar cliente
}

module.exports = router;