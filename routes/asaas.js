const express = require('express');
const { v4: uuidv4 } = require('uuid');
const moment = require('moment');
const asaasService = require('../services/asaasService');

const router = express.Router();

// Criar cliente
router.post('/customers', async (req, res) => {
  try {
    const customer = await asaasService.createCustomer(req.body);
    res.status(201).json({
      success: true,
      data: customer
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Buscar cliente
router.get('/customers/:id', async (req, res) => {
  try {
    const customer = await asaasService.getCustomer(req.params.id);
    res.json({
      success: true,
      data: customer
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Buscar clientes
router.get('/customers', async (req, res) => {
  try {
    const customers = await asaasService.getCustomers();
    res.json({
      success: true,
      data: customers.data
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Criar cobrança PIX
router.post('/payments/pix', async (req, res) => {
  try {
    const paymentData = {
      ...req.body,
      externalReference: req.body.externalReference || uuidv4(),
      dueDate: req.body.dueDate || moment().add(1, 'day').format('YYYY-MM-DD')
    };

    const payment = await asaasService.createPixPayment(paymentData);
    
    res.status(201).json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Buscar cobrança
router.get('/payments/:id', async (req, res) => {
  try {
    const payment = await asaasService.getPayment(req.params.id);
    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Buscar informações PIX da cobrança
router.get('/payments/:id/pix', async (req, res) => {
  try {
    const pixInfo = await asaasService.getPixInfo(req.params.id);
    res.json({
      success: true,
      data: pixInfo
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Listar cobranças
router.get('/payments', async (req, res) => {
  try {
    const payments = await asaasService.getPayments(req.query);
    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Verificar status do pagamento
router.get('/payments/:id/status', async (req, res) => {
  try {
    const status = await asaasService.checkPaymentStatus(req.params.id);
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
});

// Estornar pagamento PIX
router.post('/payments/:id/refund', async (req, res) => {
  try {
    const refund = await asaasService.refundPixPayment(req.params.id, req.body);
    res.json({
      success: true,
      data: refund
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;