// Funções utilitárias para o simulador IRPFM 2026

/**
 * Formata um número em moeda brasileira.
 * @param {number} valor
 * @returns {string}
 */
function formatCurrency(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Calcula o imposto de renda (IRPF) mensal com base na tabela progressiva de 2026.
 * A função aplica as alíquotas e deduções conforme faixas definidas.
 * @param {number} rendaAnual - renda tributável anual (R$)
 * @returns {number} IRPF total anual
 */
function calcularIRPF(rendaAnual) {
  const rendaMensal = rendaAnual / 12;
  let irMensal;
  if (rendaMensal <= 5000) {
    irMensal = 0;
  } else if (rendaMensal <= 7350) {
    // Isenção parcial decrescente (supondo alíquota zero para simplicidade)
    irMensal = 0;
  } else if (rendaMensal <= 10000) {
    irMensal = rendaMensal * 0.075 - 551.25;
  } else if (rendaMensal <= 15000) {
    irMensal = rendaMensal * 0.15 - 1326.25;
  } else if (rendaMensal <= 20000) {
    irMensal = rendaMensal * 0.225 - 2451.25;
  } else {
    irMensal = rendaMensal * 0.275 - 3551.25;
  }
  // Imposto não pode ser negativo
  irMensal = Math.max(0, irMensal);
  return irMensal * 12;
}

/**
 * Calcula o IR sobre rendimentos financeiros (15% sobre rendimentos brutos).
 * @param {number} rendimentosBrutos - total de rendimentos financeiros anuais (R$)
 * @returns {number}
 */
function calcularIrRendimentos(rendimentosBrutos) {
  return rendimentosBrutos * 0.15;
}

/**
 * Calcula o IRRF sobre dividendos (10% sobre a parcela que exceder R$ 600.000).
 * @param {number} dividendos - valor anual de dividendos (R$)
 * @returns {number}
 */
function calcularIrDividendos(dividendos) {
  if (dividendos > 600000) {
    const excedente = dividendos - 600000;
    return excedente * 0.10;
  }
  return 0;
}

/**
 * Calcula o imposto de renda mínimo (IRPFM) total.
 * Utiliza a fórmula progressiva para rendas entre 600k e 1,2M e fixa acima de 1,2M.
 * @param {number} base - soma da renda tributável, dividendos e rendimentos brutos (R$)
 * @returns {{irpfmTotal: number, aliquota: number}}
 */
function calcularIrpfm(base) {
  let aliquota;
  if (base <= 600000) {
    aliquota = 0;
  } else if (base <= 1200000) {
    aliquota = ((base - 600000) / 600000) * 0.10;
  } else {
    aliquota = 0.10;
  }
  const irpfmTotal = base * aliquota;
  return { irpfmTotal, aliquota };
}

/**
 * Handler para o envio do formulário.
 */
document.getElementById('simulator-form').addEventListener('submit', (e) => {
  e.preventDefault();
  // Obtém valores do formulário, convertendo para número ou 0
  const rendaTributavel = parseFloat(document.getElementById('rendaTributavel').value) || 0;
  const dividendos = parseFloat(document.getElementById('dividendos').value) || 0;
  const rendimentosBrutos = parseFloat(document.getElementById('rendimentosBrutos').value) || 0;
  const rendimentosIsentos = parseFloat(document.getElementById('rendimentosIsentos').value) || 0;

  // Cálculo do imposto tradicional
  const irpfTrad = calcularIRPF(rendaTributavel);
  const irRendimentos = calcularIrRendimentos(rendimentosBrutos);
  const irDividendos = calcularIrDividendos(dividendos);
  const totalIrPago = irpfTrad + irRendimentos + irDividendos;

  // Base para o IRPFM (renda total, exceto rendimentos isentos incentivados)
  const baseIrpfm = rendaTributavel + rendimentosBrutos + dividendos;
  const { irpfmTotal, aliquota } = calcularIrpfm(baseIrpfm);
  const irpfmLiquido = Math.max(0, irpfmTotal - totalIrPago);

  // Atualiza a interface com os resultados formatados
  document.getElementById('irpfTrad').textContent = formatCurrency(irpfTrad);
  document.getElementById('irRend').textContent = formatCurrency(irRendimentos);
  document.getElementById('irDividendos').textContent = formatCurrency(irDividendos);
  document.getElementById('irTotalPago').textContent = formatCurrency(totalIrPago);

  document.getElementById('baseCalculo').textContent = formatCurrency(baseIrpfm);
  document.getElementById('aliquotaIrpfm').textContent = (aliquota * 100).toFixed(2) + '%';
  document.getElementById('irpfm').textContent = formatCurrency(irpfmTotal);
  document.getElementById('irpfmLiquido').textContent = formatCurrency(irpfmLiquido);

  document.getElementById('result-section').classList.remove('hidden');
});