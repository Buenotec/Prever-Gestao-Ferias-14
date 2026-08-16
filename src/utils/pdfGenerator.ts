import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { VacationRecord } from '../types';

// Prever Logo Helper
const PREVER_LOGO_URL = 'https://raw.githubusercontent.com/Buenotec/Logo-Prever/refs/heads/main/logo_Prever.png';

interface LogoData {
  base64: string;
  aspect: number;
}

let cachedLogoData: LogoData | null = null;

export async function loadPreverLogo(): Promise<LogoData | null> {
  if (cachedLogoData) return cachedLogoData;

  try {
    const logoData = await new Promise<LogoData | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.src = PREVER_LOGO_URL;
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const base64 = canvas.toDataURL('image/png');
            const aspect = img.width / (img.height || 1);
            resolve({ base64, aspect });
            return;
          }
        } catch (e) {
          console.warn('Canvas conversion failed, falling back to fetch', e);
        }
        resolve(null);
      };
      img.onerror = () => resolve(null);
    });

    if (logoData) {
      cachedLogoData = logoData;
      return logoData;
    }
  } catch (e) {
    console.warn('Image load error', e);
  }

  try {
    const res = await fetch(PREVER_LOGO_URL);
    const blob = await res.blob();
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    const aspect = await new Promise<number>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img.width / (img.height || 1));
      img.onerror = () => resolve(2.8);
      img.src = base64;
    });

    cachedLogoData = { base64, aspect };
    return cachedLogoData;
  } catch (e) {
    console.warn('Fetch logo failed', e);
    return null;
  }
}

// Helper for BR date formatting
function formatDateBR(dateStr?: string) {
  if (!dateStr) return 'N/I';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function getCLTStatusTextLabel(status: VacationRecord['cltStatus'], days: number): string {
  if (status === 'vencido') return `VENCIDO (${Math.abs(days)}d atraso)`;
  if (status === 'critico') return `CRÍTICO (Vence em ${days}d)`;
  if (status === 'atencao') return `ATENÇÃO (Vence em ${days}d)`;
  return 'Em dia';
}

/**
 * Truncate/fit text into a maximum width in millimeters.
 */
function fitText(doc: jsPDF, text: string, maxWidth: number): string {
  if (!text) return '';
  if (doc.getTextWidth(text) <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 0 && doc.getTextWidth(truncated + '...') > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return truncated.length > 0 ? truncated + '...' : '';
}

interface HeaderOptions {
  doc: jsPDF;
  logoData: LogoData | null;
  title: string;
  subtitle: string;
  empresaName?: string;
  totalRecords?: number;
  accentColor?: [number, number, number];
  pageNumber?: number;
  totalPages?: number;
}

export function renderStandardPdfHeader(options: HeaderOptions) {
  const {
    doc,
    logoData,
    title,
    subtitle,
    empresaName = 'Todas as Empresas',
    totalRecords,
    accentColor = [245, 158, 11], // Gold / Amber
    pageNumber,
    totalPages
  } = options;

  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Dark Slate Canvas (#0f172a)
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, 24, 'F');

  // Accent Line at bottom
  doc.setFillColor(...accentColor);
  doc.rect(0, 23.2, pageWidth, 0.8, 'F');

  let titleX = 10;

  if (logoData) {
    const logoH = 16;
    const logoW = Math.min(logoH * logoData.aspect, 48); // Max width 48mm for logo
    doc.addImage(logoData.base64, 'PNG', 10, 3.5, logoW, logoH);
    titleX = 10 + logoW + 5;
  } else {
    doc.setFillColor(...accentColor);
    doc.roundedRect(10, 4.5, 20, 7, 1, 1, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text('PREVER', 20, 9, { align: 'center' });
    titleX = 34;
  }

  // Right side box allocation
  const rightBoxWidth = pageWidth > 250 ? 95 : 75; // 95mm for landscape, 75mm for portrait
  const rightX = pageWidth - 10;
  const maxTitleWidth = pageWidth - titleX - rightBoxWidth - 6;

  // Render Right Column Info FIRST
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(251, 191, 36); // Amber-400 gold

  const empresaText = `Empresa: ${empresaName}`;
  const fittedEmpresa = fitText(doc, empresaText, rightBoxWidth);
  doc.text(fittedEmpresa, rightX, 9.5, { align: 'right' });

  // Right Line 2: Meta info
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(226, 232, 240); // slate-200

  const dateStr = new Date().toLocaleDateString('pt-BR');
  let metaStr = `Emissão: ${dateStr}`;
  if (totalRecords !== undefined) {
    metaStr += ` | Total: ${totalRecords} colab.`;
  }
  if (pageNumber) {
    metaStr += ` | Pág. ${pageNumber}${totalPages ? ` de ${totalPages}` : ''}`;
  }
  const fittedMeta = fitText(doc, metaStr, rightBoxWidth);
  doc.text(fittedMeta, rightX, 16.5, { align: 'right' });

  // Render Left Column Title & Subtitle
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  const titleFontSize = pageWidth > 250 ? 11 : 9.5;
  doc.setFontSize(titleFontSize);

  const fittedTitle = fitText(doc, title, maxTitleWidth);
  doc.text(fittedTitle, titleX, 10.5);

  // Subtitle
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // slate-400
  const fittedSubtitle = fitText(doc, subtitle, maxTitleWidth);
  doc.text(fittedSubtitle, titleX, 16.5);
}

// 1. Generate Official Vacation Notice / Recibo de Férias (CLT Art. 135)
export async function generateVacationNoticePDF(record: VacationRecord) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF();
  
  renderStandardPdfHeader({
    doc,
    logoData,
    title: 'AVISO DE CONCESSÃO DE FÉRIAS (CLT ART. 135)',
    subtitle: 'Aviso Prévio e Recibo Individual de Férias — Grupo Prever Assistência Familiar',
    empresaName: record.empresa || 'Grupo Prever',
    accentColor: [245, 158, 11]
  });

  const startY = 30;

  // Title Section
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('AVISO PRÉVIO DE FÉRIAS INDIVIDUAIS', 14, startY);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Emissão: ${new Date().toLocaleDateString('pt-BR')}`, 196, startY, { align: 'right' });

  // 1. DADOS DO COLABORADOR E DA EMPRESA
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('1. DADOS DO COLABORADOR E DA EMPRESA', 14, startY + 8);

  const empTableData = [
    [
      { content: 'Colaborador:', styles: { fontStyle: 'bold' as const } },
      { content: record.employeeName || '—' },
      { content: 'Matrícula:', styles: { fontStyle: 'bold' as const } },
      { content: record.registrationCode || '—' }
    ],
    [
      { content: 'CPF:', styles: { fontStyle: 'bold' as const } },
      { content: record.cpf || '—' },
      { content: 'Data Admissão:', styles: { fontStyle: 'bold' as const } },
      { content: formatDateBR(record.dataAdmissao) }
    ],
    [
      { content: 'Empresa / CNPJ:', styles: { fontStyle: 'bold' as const } },
      { content: `${record.empresa || ''}${record.cnpj ? ` (${record.cnpj})` : ''}` || '—' },
      { content: 'Departamento:', styles: { fontStyle: 'bold' as const } },
      { content: record.department || '—' }
    ],
    [
      { content: 'Cargo / Função:', styles: { fontStyle: 'bold' as const } },
      { content: record.role || '—' },
      { content: 'Código Registro:', styles: { fontStyle: 'bold' as const } },
      { content: record.sourceFileName || 'SISTEMA_RH' }
    ]
  ];

  autoTable(doc, {
    startY: startY + 11,
    body: empTableData,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 32, fillColor: [248, 250, 252] },
      1: { cellWidth: 59 },
      2: { cellWidth: 32, fillColor: [248, 250, 252] },
      3: { cellWidth: 59 }
    }
  });

  let currentY = (doc as any).lastAutoTable.finalY + 8;

  // 2. PERÍODOS DE AQUISIÇÃO E FRUIÇÃO DAS FÉRIAS
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('2. PERÍODOS DE AQUISIÇÃO E FRUIÇÃO DAS FÉRIAS (CLT)', 14, currentY);

  const periodTableData = [
    [
      { content: 'Período Aquisitivo:', styles: { fontStyle: 'bold' as const } },
      { content: `${formatDateBR(record.periodoAquisitivoInicio)} a ${formatDateBR(record.periodoAquisitivoFim)}` },
      { content: 'Prazo Limite CLT:', styles: { fontStyle: 'bold' as const } },
      { content: formatDateBR(record.prazoLimiteConcessao) }
    ],
    [
      { content: 'Período de Gozo:', styles: { fontStyle: 'bold' as const } },
      { content: `de ${formatDateBR(record.periodoGozoInicio)} a ${formatDateBR(record.periodoGozoFim)} (${record.diasGozo} dias)` },
      { content: 'Abono Pecuniário:', styles: { fontStyle: 'bold' as const } },
      { content: record.abonoPecuniario ? `SIM (${record.diasAbono} dias convertidos)` : 'NÃO' }
    ],
    [
      { content: 'Retorno ao Trabalho:', styles: { fontStyle: 'bold' as const } },
      { content: formatDateBR(addDays(record.periodoGozoFim, 1)) },
      { content: 'Status CLT:', styles: { fontStyle: 'bold' as const } },
      { content: getCLTStatusTextLabel(record.cltStatus, record.daysToDeadline) }
    ]
  ];

  autoTable(doc, {
    startY: currentY + 3,
    body: periodTableData,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 35, fillColor: [248, 250, 252] },
      1: { cellWidth: 56 },
      2: { cellWidth: 35, fillColor: [248, 250, 252] },
      3: { cellWidth: 56 }
    }
  });

  currentY = (doc as any).lastAutoTable.finalY + 8;

  // 3. COMUNICADO FORMAL LEGAL (CLT ART. 135)
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('3. COMUNICADO LEGAL E TERMO DE CIÊNCIA', 14, currentY);

  currentY += 5;

  const legalText = `Comunicamos a V. Sa., nos termos do Artigo 135 da Consolidação das Leis do Trabalho (CLT), que lhe serão concedidas férias relativas ao período aquisitivo acima discriminado, a serem usufruídas do dia ${formatDateBR(record.periodoGozoInicio)} ao dia ${formatDateBR(record.periodoGozoFim)}. Solicitamos a devolução da 2ª via deste documento devidamente assinada.`;

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);

  const splitLegal = doc.splitTextToSize(legalText, 182);
  doc.text(splitLegal, 14, currentY);

  currentY += (splitLegal.length * 4.5) + 6;

  // Observações if present
  if (record.observacoes) {
    doc.setFont('helvetica', 'bold');
    doc.text('Observações do RH:', 14, currentY);
    doc.setFont('helvetica', 'normal');
    const splitObs = doc.splitTextToSize(record.observacoes, 182);
    doc.text(splitObs, 14, currentY + 4.5);
    currentY += (splitObs.length * 4.5) + 8;
  }

  // 4. RECIBO E ASSINATURAS
  currentY += 6;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 45, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('RECIBO DE NOTIFICAÇÃO E CIÊNCIA', 18, currentY + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Em ____ / ____ / ________ , recebi a 1ª via deste aviso de férias e tomo ciência das datas estipuladas.`, 18, currentY + 14);

  // Signatures
  const sigY = currentY + 32;
  const empresaFull = `${record.empresa || 'Grupo Prever'}${record.cnpj ? ` (${record.cnpj})` : ''}`;

  doc.setDrawColor(148, 163, 184);
  doc.line(22, sigY, 95, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(fitText(doc, empresaFull, 70), 22, sigY + 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Gestão de Recursos Humanos / DP', 22, sigY + 8);

  doc.setDrawColor(148, 163, 184);
  doc.line(115, sigY, 188, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(fitText(doc, record.employeeName.toUpperCase(), 70), 115, sigY + 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Assinatura do Colaborador (CPF: ${record.cpf || '—'})`, 115, sigY + 8);

  // Footer
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`Documento gerado pelo Portal de Inteligência Grupo Prever — Código: ${record.registrationCode || 'RH'}-${Date.now()}`, 14, 285);

  doc.save(`Aviso_Ferias_Prever_${record.employeeName.replace(/\s+/g, '_')}.pdf`);
}

// 2. Generate Managerial Vacation Summary Report
export async function generateManagerialReportPDF(records: VacationRecord[], filterInfo: string) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF('landscape');

  const tableData = records.map(r => [
    r.employeeName,
    r.registrationCode || '—',
    `${r.empresa || ''}${r.cnpj ? ` (${r.cnpj})` : ''}`,
    r.department || '—',
    `${formatDateBR(r.periodoAquisitivoInicio)} - ${formatDateBR(r.periodoAquisitivoFim)}`,
    `${formatDateBR(r.periodoGozoInicio)} a ${formatDateBR(r.periodoGozoFim)} (${r.diasGozo}d)`,
    formatDateBR(r.prazoLimiteConcessao),
    getCLTStatusTextLabel(r.cltStatus, r.daysToDeadline),
    r.status.toUpperCase().replace('_', ' ')
  ]);

  autoTable(doc, {
    startY: 28,
    head: [['Colaborador', 'Matrícula', 'Empresa / CNPJ', 'Departamento', 'Período Aquisitivo', 'Período de Férias', 'Prazo Limite CLT', 'Status Concessão CLT', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [251, 191, 36], fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2.5, overflow: 'linebreak' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 42 },
      1: { cellWidth: 18, halign: 'center' },
      2: { cellWidth: 48 },
      3: { cellWidth: 32 },
      4: { cellWidth: 32, halign: 'center' },
      5: { cellWidth: 35, halign: 'center' },
      6: { cellWidth: 22, halign: 'center' },
      7: { cellWidth: 28, halign: 'center' },
      8: { cellWidth: 20, halign: 'center' }
    },
    didDrawPage: (data) => {
      renderStandardPdfHeader({
        doc,
        logoData,
        title: 'DEMONSTRATIVO DE FÉRIAS DA EQUIPE',
        subtitle: 'Relatório gerencial de concessão e programação de férias — Grupo Prever Assistência Familiar',
        empresaName: filterInfo || 'Todas as Empresas',
        totalRecords: records.length,
        pageNumber: data.pageNumber,
        accentColor: [245, 158, 11]
      });
    }
  });

  doc.save(`Relatorio_Ferias_Prever_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 3. Generate CLT Risk & Compliance Report
export async function generateCLTRiskReportPDF(records: VacationRecord[]) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF();

  const riskRecords = records.filter(r => r.cltStatus === 'vencido' || r.cltStatus === 'critico' || r.cltStatus === 'atencao');

  const tableData = riskRecords.map(r => [
    r.employeeName,
    `${r.empresa || ''}${r.cnpj ? ` (${r.cnpj})` : ''}`,
    r.department || '—',
    formatDateBR(r.prazoLimiteConcessao),
    r.daysToDeadline < 0 ? `${Math.abs(r.daysToDeadline)}d atraso` : `${r.daysToDeadline}d restantes`,
    r.cltStatus === 'vencido' ? 'PAGAMENTO EM DOBRO (Art. 137 CLT)' : 'AGENDAR URGENTE',
    r.status.toUpperCase()
  ]);

  autoTable(doc, {
    startY: 28,
    head: [['Colaborador', 'Empresa / CNPJ', 'Departamento', 'Prazo Limite CLT', 'Situação Concessiva', 'Impacto Legal CLT', 'Fruição']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: [244, 63, 94], fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 2.5, overflow: 'linebreak' },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 36 },
      1: { cellWidth: 40 },
      2: { cellWidth: 25 },
      3: { cellWidth: 18, halign: 'center' },
      4: { cellWidth: 20, halign: 'center' },
      5: { fontStyle: 'bold', textColor: [225, 29, 72], cellWidth: 28, halign: 'center' },
      6: { cellWidth: 15, halign: 'center' }
    },
    didDrawPage: (data) => {
      renderStandardPdfHeader({
        doc,
        logoData,
        title: 'AUDITORIA & RISCOS TRABALHISTAS (CLT)',
        subtitle: 'Análise preventiva de prazos concessionais e risco de dobra de férias — Art. 137 CLT',
        empresaName: 'Todas as Empresas',
        totalRecords: riskRecords.length,
        pageNumber: data.pageNumber,
        accentColor: [225, 29, 72] // Rose accent
      });
    }
  });

  doc.save(`Auditoria_Riscos_CLT_Prever_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 4. Generate Annual Department Schedule Report
export async function generateDepartmentScheduleReportPDF(records: VacationRecord[]) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF('landscape');

  const tableData = records.map(r => [
    r.department || '—',
    r.employeeName,
    `${r.empresa || ''}${r.cnpj ? ` (${r.cnpj})` : ''}`,
    r.role || '—',
    formatDateBR(r.periodoGozoInicio),
    formatDateBR(r.periodoGozoFim),
    `${r.diasGozo} dias`,
    r.status.toUpperCase()
  ]);

  autoTable(doc, {
    startY: 28,
    head: [['Departamento', 'Colaborador', 'Empresa / CNPJ', 'Cargo', 'Início das Férias', 'Fim das Férias', 'Duração', 'Status']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [52, 211, 153], fontStyle: 'bold', fontSize: 8.5 },
    styles: { fontSize: 8, cellPadding: 2.5, overflow: 'linebreak' },
    columnStyles: {
      0: { cellWidth: 35 },
      1: { fontStyle: 'bold', cellWidth: 45 },
      2: { cellWidth: 50 },
      3: { cellWidth: 35 },
      4: { cellWidth: 25, halign: 'center' },
      5: { cellWidth: 25, halign: 'center' },
      6: { cellWidth: 22, halign: 'center' },
      7: { cellWidth: 40, halign: 'center' }
    },
    didDrawPage: (data) => {
      renderStandardPdfHeader({
        doc,
        logoData,
        title: 'ESCALA ANUAL DE FÉRIAS POR DEPARTAMENTO',
        subtitle: 'Escala operacional unificada e planejamento por setores — Grupo Prever Assistência Familiar',
        empresaName: 'Todas as Empresas',
        totalRecords: records.length,
        pageNumber: data.pageNumber,
        accentColor: [16, 185, 129] // Emerald accent
      });
    }
  });

  doc.save(`Escala_Anual_Departamentos_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 5. Generate Abono Pecuniario Report
export async function generateAbonoReportPDF(records: VacationRecord[]) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF();

  const abonoRecords = records.filter(r => r.abonoPecuniario);

  const tableData = abonoRecords.map(r => [
    r.employeeName,
    r.registrationCode || '—',
    `${r.empresa || ''}${r.cnpj ? ` (${r.cnpj})` : ''}`,
    r.department || '—',
    `${r.diasAbono} dias`,
    formatDateBR(r.periodoGozoInicio),
    'APROVADO / DP'
  ]);

  autoTable(doc, {
    startY: 28,
    head: [['Colaborador', 'Matrícula', 'Empresa / CNPJ', 'Departamento', 'Dias Convertidos', 'Início Férias', 'Status DP']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [192, 132, 252], fontStyle: 'bold', fontSize: 8.5 },
    styles: { fontSize: 8, cellPadding: 2.5, overflow: 'linebreak' },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 40 },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 45 },
      3: { cellWidth: 30 },
      4: { cellWidth: 20, halign: 'center' },
      5: { cellWidth: 22, halign: 'center' },
      6: { cellWidth: 22, halign: 'center' }
    },
    didDrawPage: (data) => {
      renderStandardPdfHeader({
        doc,
        logoData,
        title: 'RELATÓRIO DE ABONOS PECUNIÁRIOS (FOLHA)',
        subtitle: 'Demonstrativo de conversão de férias em abono pecuniário (10 dias) — Art. 143 CLT',
        empresaName: 'Todas as Empresas',
        totalRecords: abonoRecords.length,
        pageNumber: data.pageNumber,
        accentColor: [168, 85, 247] // Purple accent
      });
    }
  });

  doc.save(`Abonos_Pecuniarios_Prever_${new Date().toISOString().split('T')[0]}.pdf`);
}

// 6. Generate Employee Individual Statement PDF
export async function generateEmployeeStatementPDF(record: VacationRecord) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF();

  renderStandardPdfHeader({
    doc,
    logoData,
    title: 'FICHA HISTÓRICA & EXTRATO DE FÉRIAS',
    subtitle: 'Demonstrativo individual e extrato de saldo de férias do colaborador',
    empresaName: record.empresa || 'Grupo Prever',
    accentColor: [245, 158, 11]
  });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Colaborador: ${record.employeeName}`, 14, 32);

  const infoTable = [
    [
      { content: 'Matrícula:', styles: { fontStyle: 'bold' as const } },
      { content: record.registrationCode || '—' },
      { content: 'CPF:', styles: { fontStyle: 'bold' as const } },
      { content: record.cpf || '—' }
    ],
    [
      { content: 'Empresa / CNPJ:', styles: { fontStyle: 'bold' as const } },
      { content: `${record.empresa || ''}${record.cnpj ? ` (${record.cnpj})` : ''}` || '—' },
      { content: 'Departamento:', styles: { fontStyle: 'bold' as const } },
      { content: record.department || '—' }
    ],
    [
      { content: 'Cargo / Função:', styles: { fontStyle: 'bold' as const } },
      { content: record.role || '—' },
      { content: 'Status Concessivo:', styles: { fontStyle: 'bold' as const } },
      { content: getCLTStatusTextLabel(record.cltStatus, record.daysToDeadline) }
    ],
    [
      { content: 'Data Admissão:', styles: { fontStyle: 'bold' as const } },
      { content: formatDateBR(record.dataAdmissao) },
      { content: 'Prazo Limite CLT:', styles: { fontStyle: 'bold' as const } },
      { content: formatDateBR(record.prazoLimiteConcessao) }
    ],
    [
      { content: 'Período Aquisitivo:', styles: { fontStyle: 'bold' as const } },
      { content: `${formatDateBR(record.periodoAquisitivoInicio)} - ${formatDateBR(record.periodoAquisitivoFim)}` },
      { content: 'Fruição:', styles: { fontStyle: 'bold' as const } },
      { content: record.status.toUpperCase() }
    ],
    [
      { content: 'Período de Férias:', styles: { fontStyle: 'bold' as const } },
      { content: `${formatDateBR(record.periodoGozoInicio)} a ${formatDateBR(record.periodoGozoFim)}` },
      { content: 'Dias Usufruídos:', styles: { fontStyle: 'bold' as const } },
      { content: `${record.diasGozo} dias` }
    ],
    [
      { content: 'Abono Pecuniário:', styles: { fontStyle: 'bold' as const } },
      { content: record.abonoPecuniario && record.diasAbono ? `SIM (${record.diasAbono}d)` : 'NÃO' },
      { content: 'Adiantamento 13º:', styles: { fontStyle: 'bold' as const } },
      { content: record.decimoTerceiro && record.decimoTerceiro !== '....' ? record.decimoTerceiro : 'NÃO' }
    ]
  ];

  autoTable(doc, {
    startY: 37,
    body: infoTable,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.5, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 35, fillColor: [248, 250, 252] },
      1: { cellWidth: 56 },
      2: { cellWidth: 35, fillColor: [248, 250, 252] },
      3: { cellWidth: 56 }
    }
  });

  doc.save(`Extrato_Ferias_${record.employeeName.replace(/\s+/g, '_')}.pdf`);
}

// Helper to draw status icons in PDF documents
function drawPdfStatusIcon(doc: jsPDF, x: number, y: number, type: 'em_dia' | 'atencao' | 'critico' | 'gozo', size = 4.8) {
  const r = 1;
  if (type === 'em_dia') {
    doc.setFillColor(16, 185, 129);
    doc.roundedRect(x, y, size, size, r, r, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.45);
    doc.line(x + size * 0.22, y + size * 0.52, x + size * 0.42, y + size * 0.72);
    doc.line(x + size * 0.42, y + size * 0.72, x + size * 0.78, y + size * 0.25);
  } else if (type === 'atencao') {
    doc.setFillColor(245, 158, 11);
    doc.roundedRect(x, y, size, size, r, r, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(size * 1.5);
    doc.setFont('helvetica', 'bold');
    doc.text('!', x + size * 0.5, y + size * 0.76, { align: 'center' });
  } else if (type === 'critico') {
    doc.setFillColor(225, 29, 72);
    doc.roundedRect(x, y, size, size, r, r, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.45);
    doc.line(x + size * 0.25, y + size * 0.25, x + size * 0.75, y + size * 0.75);
    doc.line(x + size * 0.75, y + size * 0.25, x + size * 0.25, y + size * 0.75);
  } else if (type === 'gozo') {
    doc.setFillColor(6, 182, 212);
    doc.roundedRect(x, y, size, size, r, r, 'F');
    doc.setDrawColor(255, 255, 255);
    doc.setLineWidth(0.4);
    doc.line(x + size * 0.2, y + size * 0.35, x + size * 0.8, y + size * 0.35);
    doc.line(x + size * 0.3, y + size * 0.52, x + size * 0.7, y + size * 0.52);
    doc.line(x + size * 0.4, y + size * 0.7, x + size * 0.6, y + size * 0.7);
  }
}

// Helper to get exact month number (1..12) from vacation record
export function getRecordMonthNumber(r: VacationRecord): number {
  if (r.periodoGozoInicio) {
    if (r.periodoGozoInicio.includes('-')) {
      const parts = r.periodoGozoInicio.split('-');
      if (parts.length >= 2) {
        const m = parseInt(parts[1], 10);
        if (m >= 1 && m <= 12) return m;
      }
    } else if (r.periodoGozoInicio.includes('/')) {
      const parts = r.periodoGozoInicio.split('/');
      if (parts.length >= 2) {
        const m = parseInt(parts[1], 10);
        if (m >= 1 && m <= 12) return m;
      }
    }
  }
  if (r.prazoLimiteConcessao) {
    if (r.prazoLimiteConcessao.includes('-')) {
      const parts = r.prazoLimiteConcessao.split('-');
      if (parts.length >= 2) {
        const m = parseInt(parts[1], 10);
        if (m >= 1 && m <= 12) return m;
      }
    } else if (r.prazoLimiteConcessao.includes('/')) {
      const parts = r.prazoLimiteConcessao.split('/');
      if (parts.length >= 2) {
        const m = parseInt(parts[1], 10);
        if (m >= 1 && m <= 12) return m;
      }
    }
  }
  return 1;
}

// 7. Generate Farol Férias Annual Matrix PDF (A4 Landscape)
export async function generateFarolFeriasPDF(
  records: VacationRecord[],
  year: number = 2025,
  empresaName: string = 'Todas as Empresas',
  mesesFilterText?: string
) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const monthNames = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

  // Sort records chronologically by month (1 to 12) then by start date then by employee name
  const sortedRecords = [...records].sort((a, b) => {
    const mA = getRecordMonthNumber(a);
    const mB = getRecordMonthNumber(b);
    if (mA !== mB) return mA - mB;

    const dA = a.periodoGozoInicio || '';
    const dB = b.periodoGozoInicio || '';
    if (dA !== dB) return dA.localeCompare(dB);

    return (a.employeeName || '').localeCompare(b.employeeName || '', 'pt-BR');
  });

  const tableData = sortedRecords.map((r) => {
    const monthNum = getRecordMonthNumber(r);
    const monthLabel = monthNames[monthNum - 1];
    const cltText = r.status === 'em_gozo'
      ? 'EM FÉRIAS'
      : r.cltStatus === 'critico' || r.cltStatus === 'vencido'
      ? 'CRÍTICO'
      : r.cltStatus === 'atencao'
      ? 'ATENÇÃO'
      : 'EM DIA';

    const aquisitivoStr = `${formatDateBR(r.periodoAquisitivoInicio)} - ${formatDateBR(r.periodoAquisitivoFim)}`;
    const gozoStr = `${formatDateBR(r.periodoGozoInicio)} a ${formatDateBR(r.periodoGozoFim)}`;

    return [
      monthLabel,
      r.employeeName,
      r.registrationCode || '—',
      `${r.empresa || ''}${r.cnpj ? ` (${r.cnpj})` : ''}`,
      r.department || '—',
      aquisitivoStr,
      formatDateBR(r.prazoLimiteConcessao),
      gozoStr,
      `${r.diasGozo}d`,
      r.abonoPecuniario ? `Sim (${r.diasAbono}d)` : 'Não',
      cltText
    ];
  });

  const reportTitle = mesesFilterText && mesesFilterText !== 'Todos os Meses'
    ? `DEMONSTRATIVO DE FÉRIAS / ${year} (${mesesFilterText.toUpperCase()})`
    : `DEMONSTRATIVO ANUAL DE FÉRIAS & FAROL CLT / ${year}`;

  const reportSubtitle = mesesFilterText && mesesFilterText !== 'Todos os Meses'
    ? `Filtrado por Mês: ${mesesFilterText} — Grupo Prever Assistência Familiar`
    : 'Cronograma anual unificado de concessão de férias — Grupo Prever Assistência Familiar';

  autoTable(doc, {
    startY: 41,
    margin: { top: 28, bottom: 12, left: 14, right: 14 },
    head: [['Mês', 'Colaborador', 'Matrícula', 'Empresa / CNPJ', 'Departamento', 'Período Aquisitivo', 'Prazo CLT', 'Período de Férias', 'Dias', 'Abono', 'Farol CLT']],
    body: tableData,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [251, 191, 36],
      fontStyle: 'bold',
      fontSize: 8,
      cellPadding: 2.2,
      halign: 'center'
    },
    styles: {
      fontSize: 7.5,
      cellPadding: 2,
      overflow: 'linebreak'
    },
    columnStyles: {
      0: { fontStyle: 'bold', halign: 'center', cellWidth: 12, fillColor: [254, 243, 199] },
      1: { fontStyle: 'bold', cellWidth: 38 },
      2: { cellWidth: 16, halign: 'center' },
      3: { cellWidth: 36 },
      4: { cellWidth: 26 },
      5: { cellWidth: 36, halign: 'center' },
      6: { cellWidth: 22, halign: 'center' },
      7: { cellWidth: 36, halign: 'center' },
      8: { cellWidth: 12, halign: 'center' },
      9: { cellWidth: 16, halign: 'center' },
      10: { fontStyle: 'bold', halign: 'center', cellWidth: 19 }
    },
    didDrawPage: (data) => {
      renderStandardPdfHeader({
        doc,
        logoData,
        title: reportTitle,
        subtitle: reportSubtitle,
        empresaName: empresaName || 'Todas as Empresas',
        totalRecords: sortedRecords.length,
        pageNumber: data.pageNumber,
        accentColor: [245, 158, 11]
      });

      if (data.pageNumber === 1) {
        const totalEmDia = sortedRecords.filter(r => r.cltStatus === 'em_dia').length;
        const totalAtencao = sortedRecords.filter(r => r.cltStatus === 'atencao').length;
        const totalCritico = sortedRecords.filter(r => r.cltStatus === 'critico' || r.cltStatus === 'vencido').length;
        const totalGozo = sortedRecords.filter(r => r.status === 'em_gozo').length;

        // Enlarged Farol Legend Box
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(14, 25.5, 269, 12, 1.5, 1.5, 'FD');

        doc.setFontSize(9.5);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(15, 23, 42);
        doc.text('LEGENDA DO FAROL:', 18, 33);

        drawPdfStatusIcon(doc, 60, 29, 'em_dia', 4.8);
        doc.setFontSize(9);
        doc.setTextColor(16, 185, 129);
        doc.text(`Em Dia (>60d): ${totalEmDia}`, 66, 33);

        drawPdfStatusIcon(doc, 114, 29, 'atencao', 4.8);
        doc.setFontSize(9);
        doc.setTextColor(217, 119, 6);
        doc.text(`Atenção (<60d): ${totalAtencao}`, 120, 33);

        drawPdfStatusIcon(doc, 168, 29, 'critico', 4.8);
        doc.setFontSize(9);
        doc.setTextColor(225, 29, 72);
        doc.text(`Crítico (<30d): ${totalCritico}`, 174, 33);

        drawPdfStatusIcon(doc, 222, 29, 'gozo', 4.8);
        doc.setFontSize(9);
        doc.setTextColor(6, 182, 212);
        doc.text(`Em Férias Ativas: ${totalGozo}`, 228, 33);
      }
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 10) {
        const val = String(data.cell.raw);
        if (val === 'CRÍTICO') {
          data.cell.styles.textColor = [225, 29, 72];
          data.cell.styles.fillColor = [255, 228, 230];
        } else if (val === 'ATENÇÃO') {
          data.cell.styles.textColor = [180, 83, 9];
          data.cell.styles.fillColor = [254, 243, 199];
        } else if (val === 'EM FÉRIAS' || val === 'EM GOZO') {
          data.cell.styles.textColor = [14, 116, 144];
          data.cell.styles.fillColor = [207, 250, 254];
        } else {
          data.cell.styles.textColor = [4, 120, 87];
          data.cell.styles.fillColor = [209, 250, 229];
        }
      }
    }
  });

  const monthSuffix = mesesFilterText && mesesFilterText !== 'Todos os Meses' ? `_${mesesFilterText.replace(/[\s,]+/g, '_')}` : '';
  doc.save(`Farol_Ferias_Tabela_${year}${monthSuffix}.pdf`);
}

// Helper to format employee names into clean, highly readable compact title case
export function formatCompactName(fullName?: string): string {
  if (!fullName) return '—';
  const name = fullName.trim();
  const words = name.split(/\s+/).filter(w => w.length > 0);
  if (words.length <= 1) return name;

  const toTitleCase = (str: string) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

  const ignoreWords = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);
  const meaningfulWords = words.filter(w => !ignoreWords.has(w.toLowerCase()));

  if (meaningfulWords.length === 1) {
    return toTitleCase(meaningfulWords[0]);
  }

  const firstName = toTitleCase(meaningfulWords[0]);
  const lastName = toTitleCase(meaningfulWords[meaningfulWords.length - 1]);

  if (meaningfulWords.length === 2) {
    const combined = `${firstName} ${lastName}`;
    if (combined.length <= 19) return combined;
    return `${firstName} ${lastName.charAt(0)}.`;
  }

  const middleInitial = meaningfulWords[1].charAt(0).toUpperCase();
  const candidate = `${firstName} ${middleInitial}. ${lastName}`;
  if (candidate.length <= 20) {
    return candidate;
  }

  const shortCandidate = `${firstName} ${lastName}`;
  if (shortCandidate.length <= 19) {
    return shortCandidate;
  }

  return `${firstName} ${lastName.charAt(0)}.`;
}

// 8. Generate Farol Férias Visual Grid PDF (12 Columns - A4 Landscape)
export async function generateFarolFeriasVisualGridPDF(
  records: VacationRecord[],
  year: number = 2025,
  empresaName: string = 'Todas as Empresas',
  mesesFilterText?: string
) {
  const logoData = await loadPreverLogo();
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4' // 297mm x 210mm
  });

  const monthNames = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];

  const monthlyData: Record<number, VacationRecord[]> = {
    1: [], 2: [], 3: [], 4: [], 5: [], 6: [],
    7: [], 8: [], 9: [], 10: [], 11: [], 12: []
  };

  records.forEach((r) => {
    const monthNum = getRecordMonthNumber(r);
    monthlyData[monthNum].push(r);
  });

  for (let m = 1; m <= 12; m++) {
    monthlyData[m].sort((a, b) => {
      const dA = a.periodoGozoInicio || '';
      const dB = b.periodoGozoInicio || '';
      if (dA !== dB) return dA.localeCompare(dB);
      return (a.employeeName || '').localeCompare(b.employeeName || '', 'pt-BR');
    });
  }

  const renderPageHeader = (pageNumber: number) => {
    const gridTitle = mesesFilterText && mesesFilterText !== 'Todos os Meses'
      ? `DEMONSTRATIVO DE FÉRIAS / ${year} (${mesesFilterText.toUpperCase()})`
      : `DEMONSTRATIVO ANUAL DE FÉRIAS / ${year}`;

    const gridSubtitle = mesesFilterText && mesesFilterText !== 'Todos os Meses'
      ? `Filtrado por Mês: ${mesesFilterText} — Grupo Prever Assistência Familiar`
      : 'Cronograma anual unificado de concessão de férias — Grupo Prever Assistência Familiar';

    renderStandardPdfHeader({
      doc,
      logoData,
      title: gridTitle,
      subtitle: gridSubtitle,
      empresaName: empresaName || 'Todas as Empresas',
      totalRecords: records.length,
      pageNumber,
      accentColor: [245, 158, 11]
    });

    // Enlarged Summary bar
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(8, 25.5, 281, 12, 1.5, 1.5, 'FD');

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('LEGENDA DO FAROL:', 12, 33);

    const totalEmDia = records.filter(r => r.cltStatus === 'em_dia').length;
    const totalAtencao = records.filter(r => r.cltStatus === 'atencao').length;
    const totalCritico = records.filter(r => r.cltStatus === 'critico' || r.cltStatus === 'vencido').length;
    const totalGozo = records.filter(r => r.status === 'em_gozo').length;

    drawPdfStatusIcon(doc, 52, 29, 'em_dia', 4.8);
    doc.setFontSize(9);
    doc.setTextColor(16, 185, 129);
    doc.text(`Em Dia (>60d): ${totalEmDia}`, 58, 33);

    drawPdfStatusIcon(doc, 108, 29, 'atencao', 4.8);
    doc.setFontSize(9);
    doc.setTextColor(217, 119, 6);
    doc.text(`Atenção (<60d): ${totalAtencao}`, 114, 33);

    drawPdfStatusIcon(doc, 164, 29, 'critico', 4.8);
    doc.setFontSize(9);
    doc.setTextColor(225, 29, 72);
    doc.text(`Crítico (<30d): ${totalCritico}`, 170, 33);

    drawPdfStatusIcon(doc, 220, 29, 'gozo', 4.8);
    doc.setFontSize(9);
    doc.setTextColor(6, 182, 212);
    doc.text(`Em Férias Ativas: ${totalGozo}`, 226, 33);
  };

  let currentPage = 1;
  renderPageHeader(currentPage);

  const marginX = 8;
  const startY = 40;
  const colWidth = 22.9;
  const colGap = 0.5;
  const monthHeaderHeight = 8;
  const cardHeight = 15.2;
  const cardGap = 1.0;
  const maxPageY = 200;

  const drawMonthHeaders = (yPos: number) => {
    for (let m = 1; m <= 12; m++) {
      const colX = marginX + (m - 1) * (colWidth + colGap);
      const count = monthlyData[m].length;

      doc.setFillColor(245, 158, 11);
      doc.rect(colX, yPos, colWidth, monthHeaderHeight, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(15, 23, 42);
      doc.text(monthNames[m - 1], colX + colWidth / 2, yPos + 3.8, { align: 'center' });

      doc.setFontSize(6.5);
      doc.text(`(${count})`, colX + colWidth / 2, yPos + 6.8, { align: 'center' });
    }
  };

  drawMonthHeaders(startY);

  const monthPointers: Record<number, number> = {
    1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0,
    7: 0, 8: 0, 9: 0, 10: 0, 11: 0, 12: 0
  };

  let currentY = startY + monthHeaderHeight + 1;

  const hasRemainingRecords = () => {
    for (let m = 1; m <= 12; m++) {
      if (monthPointers[m] < monthlyData[m].length) return true;
    }
    return false;
  };

  while (hasRemainingRecords()) {
    let pageOverflow = false;

    for (let m = 1; m <= 12; m++) {
      const list = monthlyData[m];
      let pIdx = monthPointers[m];
      let cardY = currentY;

      while (pIdx < list.length) {
        if (cardY + cardHeight > maxPageY) {
          pageOverflow = true;
          break;
        }

        const r = list[pIdx];
        const colX = marginX + (m - 1) * (colWidth + colGap);

        // Card Container
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.roundedRect(colX, cardY, colWidth, cardHeight, 1, 1, 'FD');

        // Employee Name (Title case compact format)
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(5.8);
        doc.setTextColor(15, 23, 42);

        let cleanName = formatCompactName(r.employeeName);
        if (cleanName.length > 20) {
          cleanName = cleanName.substring(0, 18) + '..';
        }
        doc.text(cleanName, colX + 1.2, cardY + 3.2);

        // Subtitle (Matrícula / Role / Dept)
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(4.8);
        doc.setTextColor(100, 116, 139);
        let roleStr = r.registrationCode ? `Mat: ${r.registrationCode}` : (r.role || r.department || 'CLT');
        if (roleStr.length > 20) roleStr = roleStr.substring(0, 18) + '..';
        doc.text(roleStr, colX + 1.2, cardY + 6.1);

        // Vacation Period Dates
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(4.8);
        doc.setTextColor(30, 41, 59);

        let gozoIn = (r.periodoGozoInicio || r.periodoAquisitivoInicio || '').split('-').reverse().join('.').slice(0, 8);
        let gozoFim = (r.periodoGozoFim || r.periodoAquisitivoFim || '').split('-').reverse().join('.').slice(0, 8);
        const periodStr = `${gozoIn}/${gozoFim}`;
        doc.text(periodStr, colX + 1.2, cardY + 9.2);

        // Status Badge & Abono
        const isGozoNow = r.status === 'em_gozo';
        let badgeLabel = 'EM DIA';
        let badgeBg: [number, number, number] = [209, 250, 229];
        let badgeTxt: [number, number, number] = [4, 120, 87];
        let statusType: 'em_dia' | 'atencao' | 'critico' | 'gozo' = 'em_dia';

        if (isGozoNow) {
          badgeLabel = 'EM FÉRIAS';
          badgeBg = [207, 250, 254];
          badgeTxt = [14, 116, 144];
          statusType = 'gozo';
        } else if (r.cltStatus === 'critico' || r.cltStatus === 'vencido') {
          badgeLabel = 'CRÍTICO';
          badgeBg = [255, 228, 230];
          badgeTxt = [225, 29, 72];
          statusType = 'critico';
        } else if (r.cltStatus === 'atencao') {
          badgeLabel = 'ATENÇÃO';
          badgeBg = [254, 243, 199];
          badgeTxt = [180, 83, 9];
          statusType = 'atencao';
        }

        const badgeWidth = r.abonoPecuniario ? 14.0 : 18.5;
        doc.setFillColor(...badgeBg);
        doc.roundedRect(colX + 1.2, cardY + 10.8, badgeWidth, 3.4, 0.8, 0.8, 'F');

        // Draw optimized mini status icon inside badge (size = 2.6mm)
        drawPdfStatusIcon(doc, colX + 1.5, cardY + 11.2, statusType, 2.6);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(4.5);
        doc.setTextColor(...badgeTxt);
        doc.text(badgeLabel, colX + 1.5 + 2.6 + 0.8 + ((badgeWidth - 4.9) / 2), cardY + 13.3, { align: 'center' });

        if (r.abonoPecuniario) {
          doc.setFillColor(243, 232, 255);
          doc.roundedRect(colX + 15.8, cardY + 10.8, 5.8, 3.4, 0.8, 0.8, 'F');
          doc.setTextColor(126, 34, 206);
          doc.setFontSize(4.5);
          doc.text('10d', colX + 18.7, cardY + 13.3, { align: 'center' });
        }

        pIdx++;
        cardY += cardHeight + cardGap;
      }

      monthPointers[m] = pIdx;
    }

    if (pageOverflow && hasRemainingRecords()) {
      doc.addPage('a4', 'landscape');
      currentPage++;
      renderPageHeader(currentPage);
      drawMonthHeaders(startY);
      currentY = startY + monthHeaderHeight + 1;
    } else {
      break;
    }
  }

  doc.save(`Farol_Ferias_Matriz_Visual_${year}_${new Date().toISOString().split('T')[0]}.pdf`);
}
