// Polling do status do PIX
document.getElementById('pollPixStatusBtn').addEventListener('click', async () => {
    const paymentId = document.getElementById('paymentId').value;
    if (!paymentId) {
        showResult('Informe o ID do pagamento para monitorar.', true);
        return;
    }
    showLoading();
    let elapsed = 0;
    const interval = 5000; // 5 segundos
    const maxTime = 5 * 60 * 1000; // 5 minutos
    let timer;

    async function poll() {
        try {
            const response = await fetch(`/api/asaas/payments/${paymentId}/status`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            const result = await response.json();
            if (result.success) {
                showResult(result.data);
                // Se status for finalizado, para o polling
                if (['RECEIVED', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'FAILED'].includes(result.data.status)) {
                    clearInterval(timer);
                    document.getElementById('result').innerHTML += `<br><div class="success finished">⏹️ Monitoramento encerrado: status final (${result.data.status}).</div>`;
                }
            } else {
                showResult(result.error || 'Erro ao consultar status.', true);
            }
        } catch (error) {
            showResult('Erro de conexão: ' + error.message, true);
        }
    }

    timer = setInterval(() => {
        elapsed += interval;
        if (elapsed >= maxTime) {
            clearInterval(timer);
            document.getElementById('result').innerHTML += '<div class="error">⏹️ Monitoramento encerrado: tempo esgotado.</div>';
            return;
        }
        poll();
    }, interval);
    // Executa a primeira vez imediatamente
    poll();
});
// Listar clientes da Asaas
document.getElementById('listCustomersBtn').addEventListener('click', async (e) => {
    e.preventDefault();
    showLoading();
    try {
        const response = await fetch(`/api/asaas/customers`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const result = await response.json();
        if (result.success) {
            // Exibe lista formatada
            const customers = result.data;
            let html = `<div class="result success"><h3>📋 Clientes Asaas</h3><ul>`;
            function obfuscateEmail(email) {
                if (!email) return '';
                const [user, domain] = email.split('@');
                if (!user || !domain) return email;
                let obfuscatedUser = user.length > 2 ? user[0] + '***' + user[user.length-1] : user[0] + '*';
                let domainParts = domain.split('.');
                let obfuscatedDomain = domainParts[0][0] + '***.' + domainParts.slice(1).join('.');
                return `${obfuscatedUser}@${obfuscatedDomain}`;
            }
            customers.forEach(c => {
                html += `<li style="cursor:pointer" data-customer-id="${c.id}"><strong>${c.name}</strong> (${obfuscateEmail(c.email)}) - ID: ${c.id}</li>`;
            });
            html += '</ul></div>';
            document.getElementById('result').innerHTML = html;
            // Adiciona eventListener para seleção do cliente
            document.querySelectorAll('#result li[data-customer-id]').forEach(li => {
                li.addEventListener('click', function() {
                    document.getElementById('customerId').value = this.getAttribute('data-customer-id');
                    showTab('create');
                });
            });
        } else {
            showResult(result.error || 'Erro ao listar clientes.', true);
        }
    } catch (error) {
        showResult('Erro de conexão: ' + error.message, true);
    }
});

// Formulário de consulta de pagamento
document.getElementById('checkForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoading();

    const paymentId = document.getElementById('paymentId').value;
    try {
        const response = await fetch(`/api/asaas/payments/${paymentId}/status`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        const result = await response.json();
        if (result.success) {
            showResult(result.data);
        } else {
            showResult(result.error || 'Erro ao consultar status.', true);
        }
    } catch (error) {
        showResult('Erro de conexão: ' + error.message, true);
    }
});
// Tab switching logic for CSP compliance
document.addEventListener('DOMContentLoaded', function() {
    const tabButtons = [
        { id: 'tab-create', tab: 'create' },
        { id: 'tab-check', tab: 'check' },
        { id: 'tab-customer', tab: 'customer' }
    ];

    tabButtons.forEach(({ id, tab }) => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.addEventListener('click', function() {
                showTab(tab);
            });
        }
    });
});

function showTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    clearResult();
}

// Limpar resultado
function clearResult() {
    document.getElementById('result').innerHTML = '';
}

// Mostrar loading
function showLoading() {
    document.getElementById('result').innerHTML = '<div class="loading">⏳ Processando...</div>';
}

// Mostrar resultado
function showResult(data, isError = false) {
    const resultDiv = document.getElementById('result');
    const className = isError ? 'result error' : 'result success';
    
    if (isError) {
        resultDiv.innerHTML = `<div class="${className}"><strong>❌ Erro:</strong> ${data}</div>`;
        return;
    }

    if (data.pix) {
        document.getElementById('paymentId').value = data.id;
        resultDiv.innerHTML = `
            <div class="${className}">
                <h3>✅ Cobrança PIX Criada!</h3>
                <p><strong>ID:</strong> <span id="pix-payment-id" style="color:#667eea;text-decoration:underline;cursor:pointer">${data.id}</span></p>
                <p><strong>Status:</strong> ${data.status}</p>
                <p><strong>Valor:</strong> R$ ${parseFloat(data.value).toFixed(2)}</p>
                
                <div class="qr-code">
                    <h4>QR Code PIX:</h4>
                    <img src="${data.pix.qrCodeBase64}" alt="QR Code PIX">
                </div>
                
                <div>
                    <h4>Código PIX Copia e Cola:</h4>
                    <div class="pix-code">${data.pix.payload}</div>
                    <button class="copy-btn" onclick="copyPixCode('${data.pix.payload}')">📋 Copiar Código</button>
                </div>
            </div>
        `;
        // Adiciona eventListener para clicar no ID do PIX gerado
        setTimeout(() => {
            const pixIdSpan = document.getElementById('pix-payment-id');
            if (pixIdSpan) {
                pixIdSpan.addEventListener('click', function() {
                    document.getElementById('paymentId').value = pixIdSpan.textContent;
                    showTab('check');
                });
            }
        }, 0);
        
    } else {
        resultDiv.innerHTML = `<div class="${className}"><pre>${JSON.stringify(data, null, 2)}</pre></div>`;
    }
}

// Copiar código PIX
function copyPixCode(code) {
    navigator.clipboard.writeText(code).then(() => {
        alert('✅ Código PIX copiado!');
    });
}

// Formulário PIX
document.getElementById('pixForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoading();

    const formData = {
        customerId: document.getElementById('customerId').value,
        value: parseFloat(document.getElementById('value').value),
        description: document.getElementById('description').value,
        dueDate: document.getElementById('dueDate').value
    };

    try {
        const response = await fetch('/api/asaas/payments/pix', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();
        
        if (result.success) {
            showResult(result.data);
        } else {
            showResult(result.error, true);
        }
    } catch (error) {
        showResult('Erro de conexão: ' + error.message, true);
    }
});

// Formulário de cliente
document.getElementById('customerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    showLoading();

    const formData = {
        name: document.getElementById('customerName').value,
        email: document.getElementById('customerEmail').value,
        phone: document.getElementById('customerPhone').value,
        cpfCnpj: document.getElementById('customerCpf').value.replace(/\D/g, '')
    };

    try {
        const response = await fetch('/api/asaas/customers', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const result = await response.json();
        
        if (result.success) {
            showResult(result.data);
            // Auto-preencher o campo customerId na tab de PIX
            document.getElementById('customerId').value = result.data.id;
        } else {
            showResult(result.error, true);
        }
    } catch (error) {
        showResult('Erro de conexão: ' + error.message, true);
    }
});

// Auto-preencher data de vencimento com amanhã
document.addEventListener('DOMContentLoaded', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    document.getElementById('dueDate').value = tomorrow.toISOString().split('T')[0];
});