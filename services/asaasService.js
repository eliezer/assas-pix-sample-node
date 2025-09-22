const axios = require('axios');
const QRCode = require('qrcode');

class AsaasService {
  constructor() {
    this.apiKey = process.env.ASAAS_API_KEY;
    this.baseURL = process.env.ASAAS_BASE_URL;
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'access_token': this.apiKey,
        'Content-Type': 'application/json'
      }
    });
  }

  // Criar cliente
  async createCustomer(customerData) {
    try {
      const response = await this.client.post('/customers', {
        name: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        mobilePhone: customerData.mobilePhone,
        cpfCnpj: customerData.cpfCnpj,
        postalCode: customerData.postalCode,
        address: customerData.address,
        addressNumber: customerData.addressNumber,
        complement: customerData.complement,
        province: customerData.province,
        city: customerData.city,
        state: customerData.state,
        observations: customerData.observations
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Buscar cliente
  async getCustomer(customerId) {
    try {
      const response = await this.client.get(`/customers/${customerId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

    // Buscar clientes
  async getCustomers() {
    try {
      const response = await this.client.get(`/customers`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }


  // Criar cobrança PIX
  async createPixPayment(paymentData) {
    try {
      const response = await this.client.post('/payments', {
        customer: paymentData.customerId,
        billingType: 'PIX',
        value: paymentData.value,
        dueDate: paymentData.dueDate,
        description: paymentData.description,
        externalReference: paymentData.externalReference,
        discount: paymentData.discount,
        interest: paymentData.interest,
        fine: paymentData.fine,
        postalService: false
      });

      const payment = response.data;

      // Buscar informações do PIX (QR Code e código)
      const pixInfo = await this.getPixInfo(payment.id);
      
      return {
        ...payment,
        pix: pixInfo
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Buscar informações do PIX
  async getPixInfo(paymentId) {
    try {
      const response = await this.client.get(`/payments/${paymentId}/pixQrCode`);
      const pixData = response.data;

      // Gerar QR Code em base64
      const qrCodeBase64 = await QRCode.toDataURL(pixData.payload, {
        errorCorrectionLevel: 'M',
        type: 'image/png',
        quality: 0.92,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: 256
      });

      return {
        ...pixData,
        qrCodeBase64
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Buscar cobrança
  async getPayment(paymentId) {
    try {
      const response = await this.client.get(`/payments/${paymentId}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Listar cobranças
  async getPayments(filters = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filters.customer) params.append('customer', filters.customer);
      if (filters.status) params.append('status', filters.status);
      if (filters.billingType) params.append('billingType', filters.billingType);
      if (filters.dateCreated) params.append('dateCreated[ge]', filters.dateCreated);
      if (filters.limit) params.append('limit', filters.limit);
      if (filters.offset) params.append('offset', filters.offset);

      const response = await this.client.get(`/payments?${params}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Estornar cobrança PIX
  async refundPixPayment(paymentId, refundData) {
    try {
      const response = await this.client.post(`/payments/${paymentId}/refund`, {
        value: refundData.value,
        description: refundData.description
      });
      
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Verificar status do pagamento
  async checkPaymentStatus(paymentId) {
    try {
      const payment = await this.getPayment(paymentId);
      return {
        id: payment.id,
        status: payment.status,
        value: payment.value,
        netValue: payment.netValue,
        dateCreated: payment.dateCreated,
        dueDate: payment.dueDate,
        paymentDate: payment.paymentDate,
        clientPaymentDate: payment.clientPaymentDate,
        installmentNumber: payment.installmentNumber,
        description: payment.description,
        externalReference: payment.externalReference
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Tratamento de erros
  handleError(error) {
    if (error.response) {
      // A API retornou um erro
      const { status, data } = error.response;
      return new Error(`Asaas API Error (${status}): ${data.errors?.[0]?.description || data.message || 'Unknown error'}`);
    } else if (error.request) {
      // Erro de rede
      return new Error('Network error: Unable to reach Asaas API');
    } else {
      // Outro erro
      return new Error(`Request error: ${error.message}`);
    }
  }
}

module.exports = new AsaasService();