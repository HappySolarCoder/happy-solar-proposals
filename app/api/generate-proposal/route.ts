import { NextRequest, NextResponse } from 'next/server';
import jsPDF from 'jspdf';

interface ProposalData {
  // Customer Info
  customerName: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerZip: string;
  customerPhone: string;
  customerEmail: string;
  
  // Energy Data
  monthlyBill: string;
  annualKwh: string;
  
  // System Design
  systemSize: string;
  panelType: string;
  hasBattery: boolean;
  batterySize: string;
  roofType: string;
  shading: string;
  
  // Pricing
  totalCost: string;
  incentives: string;
  netCost: string;
  
  // Financing
  cashOption: boolean;
  loanOption: boolean;
  leaseOption: boolean;
}

interface Calculations {
  monthlyBill: number;
  annualKwh: number;
  systemSize: number;
  solarProduction: number;
  newMonthlyBill: number;
  monthlySavings: number;
  annualSavings: number;
  savings25Year: number;
  netCost: number;
  paybackYears: number;
  co2Offset: number;
  treesEquivalent: number;
  loanMonthlyPayment: number;
  loanTotalCost: number;
  leaseMonthlyPayment: number;
  leaseTotalCost: number;
}

function calculateProposal(data: ProposalData): Calculations {
  const monthlyBill = parseFloat(data.monthlyBill);
  const annualKwh = parseInt(data.annualKwh) || Math.round((monthlyBill / 0.12) * 12);
  const systemSize = parseFloat(data.systemSize);
  const netCost = parseFloat(data.netCost);
  
  // Solar production (kWh/year)
  const solarProduction = systemSize * 365 * 5 * 0.85; // 5 sun hours/day, 85% efficiency
  
  // New monthly bill (reduced by solar production)
  const utilityRate = 0.12; // $0.12/kWh
  const remainingKwh = Math.max(0, annualKwh - solarProduction);
  const newMonthlyBill = (remainingKwh / 12) * utilityRate;
  
  // Savings
  const monthlySavings = monthlyBill - newMonthlyBill;
  const annualSavings = monthlySavings * 12;
  
  // 25-year savings (3% annual utility rate increase)
  let savings25Year = 0;
  for (let year = 1; year <= 25; year++) {
    savings25Year += annualSavings * Math.pow(1.03, year - 1);
  }
  
  // Payback period
  const paybackYears = netCost / annualSavings;
  
  // Environmental impact
  const co2Offset = systemSize * 1.5; // tons/year
  const treesEquivalent = co2Offset * 50; // trees
  
  // Loan calculation (20-year, 4.99% APR)
  const loanRate = 0.0499 / 12;
  const loanMonths = 240;
  const loanMonthlyPayment = netCost * (loanRate * Math.pow(1 + loanRate, loanMonths)) / (Math.pow(1 + loanRate, loanMonths) - 1);
  const loanTotalCost = loanMonthlyPayment * loanMonths;
  
  // Lease calculation (~80% of current bill)
  const leaseMonthlyPayment = monthlyBill * 0.80;
  const leaseTotalCost = leaseMonthlyPayment * 240; // 20 years
  
  return {
    monthlyBill,
    annualKwh,
    systemSize,
    solarProduction,
    newMonthlyBill,
    monthlySavings,
    annualSavings,
    savings25Year,
    netCost,
    paybackYears,
    co2Offset,
    treesEquivalent,
    loanMonthlyPayment,
    loanTotalCost,
    leaseMonthlyPayment,
    leaseTotalCost,
  };
}

function generatePDF(data: ProposalData, calc: Calculations): jsPDF {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Helper functions
  const addHeader = (pageNum: number) => {
    doc.setFillColor(10, 10, 10);
    doc.rect(0, 0, pageWidth, 20, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text('HAPPY SOLAR', 10, 12);
    doc.text(`Page ${pageNum}`, pageWidth - 30, 12);
  };
  
  const addFooter = () => {
    doc.setFillColor(10, 10, 10);
    doc.rect(0, pageHeight - 15, pageWidth, 15, 'F');
    doc.setTextColor(255, 149, 0);
    doc.setFontSize(9);
    doc.text('happyslr.com | (480) 555-1234 | info@happyslr.com', pageWidth / 2, pageHeight - 7, { align: 'center' });
  };
  
  // Page 1: Cover
  doc.setFillColor(10, 10, 10);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(40);
  doc.setFont('helvetica', 'bold');
  doc.text('HAPPY SOLAR', pageWidth / 2, 60, { align: 'center' });
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(28);
  doc.text('Your Solar Proposal', pageWidth / 2, 90, { align: 'center' });
  
  doc.setFontSize(16);
  doc.text(data.customerName, pageWidth / 2, 120, { align: 'center' });
  doc.text(`${data.customerAddress}`, pageWidth / 2, 132, { align: 'center' });
  doc.text(`${data.customerCity}, ${data.customerState} ${data.customerZip}`, pageWidth / 2, 144, { align: 'center' });
  
  doc.setFontSize(14);
  doc.setTextColor(255, 149, 0);
  doc.text(`${calc.systemSize} kW Solar System${data.hasBattery ? ` + ${data.batterySize} kWh Battery` : ''}`, pageWidth / 2, 170, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setTextColor(200, 200, 200);
  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  doc.text(today, pageWidth / 2, 190, { align: 'center' });
  
  // Page 2: Savings Summary
  doc.addPage();
  addHeader(2);
  
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Savings Summary', 20, 40);
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  
  let y = 60;
  doc.text(`Current Electric Bill:`, 20, y);
  doc.text(`$${calc.monthlyBill.toFixed(0)}/month`, pageWidth - 20, y, { align: 'right' });
  
  y += 15;
  doc.text(`New Electric Bill (with solar):`, 20, y);
  doc.text(`$${calc.newMonthlyBill.toFixed(0)}/month`, pageWidth - 20, y, { align: 'right' });
  
  y += 20;
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(`Monthly Savings:`, 20, y);
  doc.text(`$${calc.monthlySavings.toFixed(0)}`, pageWidth - 20, y, { align: 'right' });
  
  y += 20;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`Annual Savings:`, 20, y);
  doc.text(`$${calc.annualSavings.toFixed(0)}`, pageWidth - 20, y, { align: 'right' });
  
  y += 15;
  doc.setTextColor(0, 255, 100);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(`25-Year Savings:`, 20, y);
  doc.text(`$${calc.savings25Year.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, pageWidth - 20, y, { align: 'right' });
  
  y += 20;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`Payback Period:`, 20, y);
  doc.text(`${calc.paybackYears.toFixed(1)} years`, pageWidth - 20, y, { align: 'right' });
  
  // Simple bar chart for 5, 10, 15, 20, 25 years
  y += 40;
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Cumulative Savings Over Time', 20, y);
  
  y += 15;
  const years = [5, 10, 15, 20, 25];
  years.forEach((year, i) => {
    const cumulativeSavings = calc.annualSavings * year * Math.pow(1.03, year / 2);
    const barWidth = (cumulativeSavings / calc.savings25Year) * 150;
    
    doc.setFillColor(255, 149, 0);
    doc.rect(20, y + i * 15, barWidth, 10, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(`${year}yr`, 5, y + i * 15 + 7);
    doc.text(`$${cumulativeSavings.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, 180, y + i * 15 + 7, { align: 'right' });
  });
  
  addFooter();
  
  // Page 3: System Details
  doc.addPage();
  addHeader(3);
  
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('System Details', 20, 40);
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  
  y = 60;
  const details = [
    ['System Size:', `${calc.systemSize} kW`],
    ['Panel Type:', data.panelType.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')],
    ['Number of Panels:', `${Math.ceil((calc.systemSize * 1000) / 400)}`],
    ['Battery:', data.hasBattery ? `${data.batterySize} kWh (Tesla Powerwall)` : 'Not included'],
    ['Roof Type:', data.roofType.charAt(0).toUpperCase() + data.roofType.slice(1)],
    ['Shading:', data.shading.charAt(0).toUpperCase() + data.shading.slice(1)],
    ['Expected Annual Production:', `${calc.solarProduction.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} kWh`],
    ['Installation Timeline:', '4-6 weeks'],
  ];
  
  details.forEach(([label, value]) => {
    doc.text(label, 20, y);
    doc.text(value, pageWidth - 20, y, { align: 'right' });
    y += 15;
  });
  
  addFooter();
  
  // Page 4: Financing Options
  doc.addPage();
  addHeader(4);
  
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Financing Options', 20, 40);
  
  y = 60;
  
  if (data.cashOption) {
    doc.setTextColor(255, 149, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Option 1: Cash Purchase', 20, y);
    
    y += 15;
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Total Cost: $${parseFloat(data.totalCost).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, 30, y);
    y += 10;
    doc.text(`After Incentives: $${calc.netCost.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, 30, y);
    y += 10;
    doc.text(`Payback Period: ${calc.paybackYears.toFixed(1)} years`, 30, y);
    y += 20;
  }
  
  if (data.loanOption) {
    doc.setTextColor(255, 149, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Option 2: Solar Loan', 20, y);
    
    y += 15;
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('$0 Down Payment', 30, y);
    y += 10;
    doc.text(`Monthly Payment: $${calc.loanMonthlyPayment.toFixed(0)}`, 30, y);
    y += 10;
    doc.text('APR: 4.99% | Term: 20 years', 30, y);
    y += 10;
    doc.text(`Total Cost: $${calc.loanTotalCost.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, 30, y);
    y += 20;
  }
  
  if (data.leaseOption) {
    doc.setTextColor(255, 149, 0);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('Option 3: Solar Lease', 20, y);
    
    y += 15;
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('$0 Down Payment', 30, y);
    y += 10;
    doc.text(`Monthly Payment: $${calc.leaseMonthlyPayment.toFixed(0)}`, 30, y);
    y += 10;
    doc.text('Term: 20 years', 30, y);
    y += 10;
    doc.text(`Total Cost: $${calc.leaseTotalCost.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, 30, y);
  }
  
  addFooter();
  
  // Page 5: Environmental Impact
  doc.addPage();
  addHeader(5);
  
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Environmental Impact', 20, 40);
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  
  y = 70;
  doc.text('🌍 Your solar system will:', 20, y);
  
  y += 25;
  doc.setFontSize(16);
  doc.setTextColor(0, 255, 100);
  doc.text(`Offset ${calc.co2Offset.toFixed(1)} tons of CO2 per year`, 30, y);
  
  y += 20;
  doc.text(`Equivalent to planting ${Math.round(calc.treesEquivalent)} trees`, 30, y);
  
  y += 20;
  doc.text(`Equivalent to taking ${Math.round(calc.co2Offset / 4.6)} cars off the road`, 30, y);
  
  y += 30;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.text('Over 25 years, your solar system will prevent the emission of', 20, y);
  y += 10;
  doc.setTextColor(0, 255, 100);
  doc.setFontSize(16);
  doc.text(`${(calc.co2Offset * 25).toFixed(0)} tons of CO2`, 20, y);
  
  addFooter();
  
  // Page 6: Next Steps
  doc.addPage();
  addHeader(6);
  
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('Ready to Go Solar?', pageWidth / 2, 60, { align: 'center' });
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text('Next Steps:', pageWidth / 2, 90, { align: 'center' });
  
  y = 110;
  const steps = [
    '1. Schedule your free installation consultation',
    '2. Site survey and final system design',
    '3. Permits and approvals (we handle this)',
    '4. Installation (4-6 weeks)',
    '5. Inspection and activation',
    '6. Start saving!'
  ];
  
  steps.forEach(step => {
    doc.text(step, pageWidth / 2, y, { align: 'center' });
    y += 12;
  });
  
  y += 20;
  doc.setTextColor(255, 149, 0);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Contact Us Today:', pageWidth / 2, y, { align: 'center' });
  
  y += 15;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text('Phone: (480) 555-1234', pageWidth / 2, y, { align: 'center' });
  y += 12;
  doc.text('Email: info@happyslr.com', pageWidth / 2, y, { align: 'center' });
  y += 12;
  doc.text('Website: happyslr.com', pageWidth / 2, y, { align: 'center' });
  
  addFooter();
  
  return doc;
}

export async function POST(request: NextRequest) {
  try {
    const data: ProposalData = await request.json();
    
    // Calculate all metrics
    const calculations = calculateProposal(data);
    
    // Generate PDF
    const pdf = generatePDF(data, calculations);
    
    // Return PDF as blob
    const pdfBlob = pdf.output('arraybuffer');
    
    return new NextResponse(pdfBlob, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${data.customerName.replace(/\s+/g, '_')}_Solar_Proposal.pdf"`,
      },
    });
  } catch (error) {
    console.error('Error generating proposal:', error);
    return NextResponse.json(
      { error: 'Failed to generate proposal' },
      { status: 500 }
    );
  }
}
