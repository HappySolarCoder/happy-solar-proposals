'use client';

import { useState } from 'react';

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

export default function ProposalBuilder() {
  const [formData, setFormData] = useState<ProposalData>({
    customerName: '',
    customerAddress: '',
    customerCity: '',
    customerState: 'AZ',
    customerZip: '',
    customerPhone: '',
    customerEmail: '',
    monthlyBill: '',
    annualKwh: '',
    systemSize: '10',
    panelType: 'high-efficiency',
    hasBattery: false,
    batterySize: '13.5',
    roofType: 'asphalt',
    shading: 'none',
    totalCost: '',
    incentives: '',
    netCost: '',
    cashOption: true,
    loanOption: true,
    leaseOption: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Auto-calculate incentives and net cost when total cost changes
    if (name === 'totalCost' && value) {
      const cost = parseFloat(value);
      const incentive = cost * 0.30; // 30% ITC
      const net = cost - incentive;
      setFormData(prev => ({
        ...prev,
        incentives: incentive.toFixed(2),
        netCost: net.toFixed(2)
      }));
    }

    // Auto-calculate annual kWh from monthly bill
    if (name === 'monthlyBill' && value) {
      const bill = parseFloat(value);
      const kwh = Math.round((bill / 0.12) * 12); // Assume $0.12/kWh
      setFormData(prev => ({
        ...prev,
        annualKwh: kwh.toString()
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/generate-proposal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to generate proposal');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${formData.customerName.replace(/\s+/g, '_')}_Solar_Proposal.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      setError('Failed to generate proposal. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4">Proposal Builder</h1>
          <p className="text-xl text-secondary">
            Generate professional solar proposals in 60 seconds
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Customer Information */}
          <div className="card">
            <h2 className="section-header">Customer Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label htmlFor="customerName" className="block text-sm font-medium mb-2">
                  Customer Name *
                </label>
                <input
                  type="text"
                  id="customerName"
                  name="customerName"
                  value={formData.customerName}
                  onChange={handleChange}
                  required
                  className="w-full"
                  placeholder="John Homeowner"
                />
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="customerAddress" className="block text-sm font-medium mb-2">
                  Street Address *
                </label>
                <input
                  type="text"
                  id="customerAddress"
                  name="customerAddress"
                  value={formData.customerAddress}
                  onChange={handleChange}
                  required
                  className="w-full"
                  placeholder="123 Solar Street"
                />
              </div>

              <div>
                <label htmlFor="customerCity" className="block text-sm font-medium mb-2">
                  City *
                </label>
                <input
                  type="text"
                  id="customerCity"
                  name="customerCity"
                  value={formData.customerCity}
                  onChange={handleChange}
                  required
                  className="w-full"
                  placeholder="Scottsdale"
                />
              </div>

              <div>
                <label htmlFor="customerState" className="block text-sm font-medium mb-2">
                  State *
                </label>
                <select
                  id="customerState"
                  name="customerState"
                  value={formData.customerState}
                  onChange={handleChange}
                  required
                  className="w-full"
                >
                  <option value="AZ">Arizona</option>
                  <option value="CA">California</option>
                  <option value="NV">Nevada</option>
                  <option value="TX">Texas</option>
                </select>
              </div>

              <div>
                <label htmlFor="customerZip" className="block text-sm font-medium mb-2">
                  ZIP Code *
                </label>
                <input
                  type="text"
                  id="customerZip"
                  name="customerZip"
                  value={formData.customerZip}
                  onChange={handleChange}
                  required
                  className="w-full"
                  placeholder="85250"
                />
              </div>

              <div>
                <label htmlFor="customerPhone" className="block text-sm font-medium mb-2">
                  Phone *
                </label>
                <input
                  type="tel"
                  id="customerPhone"
                  name="customerPhone"
                  value={formData.customerPhone}
                  onChange={handleChange}
                  required
                  className="w-full"
                  placeholder="(480) 555-1234"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="customerEmail" className="block text-sm font-medium mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  id="customerEmail"
                  name="customerEmail"
                  value={formData.customerEmail}
                  onChange={handleChange}
                  required
                  className="w-full"
                  placeholder="john@example.com"
                />
              </div>
            </div>
          </div>

          {/* Energy Data */}
          <div className="card">
            <h2 className="section-header">Energy Data</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="monthlyBill" className="block text-sm font-medium mb-2">
                  Average Monthly Electric Bill ($) *
                </label>
                <input
                  type="number"
                  id="monthlyBill"
                  name="monthlyBill"
                  value={formData.monthlyBill}
                  onChange={handleChange}
                  required
                  className="w-full"
                  placeholder="250"
                  step="0.01"
                />
              </div>

              <div>
                <label htmlFor="annualKwh" className="block text-sm font-medium mb-2">
                  Annual kWh Usage
                </label>
                <input
                  type="number"
                  id="annualKwh"
                  name="annualKwh"
                  value={formData.annualKwh}
                  onChange={handleChange}
                  className="w-full"
                  placeholder="12000 (auto-calculated from bill)"
                />
                <p className="text-xs text-secondary mt-1">Auto-calculated based on monthly bill</p>
              </div>
            </div>
          </div>

          {/* System Design */}
          <div className="card">
            <h2 className="section-header">System Design</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="systemSize" className="block text-sm font-medium mb-2">
                  System Size (kW) *
                </label>
                <select
                  id="systemSize"
                  name="systemSize"
                  value={formData.systemSize}
                  onChange={handleChange}
                  required
                  className="w-full"
                >
                  <option value="5">5 kW</option>
                  <option value="7">7 kW</option>
                  <option value="10">10 kW</option>
                  <option value="12">12 kW</option>
                  <option value="15">15 kW</option>
                </select>
              </div>

              <div>
                <label htmlFor="panelType" className="block text-sm font-medium mb-2">
                  Panel Type *
                </label>
                <select
                  id="panelType"
                  name="panelType"
                  value={formData.panelType}
                  onChange={handleChange}
                  required
                  className="w-full"
                >
                  <option value="standard">Standard Efficiency</option>
                  <option value="high-efficiency">High Efficiency (400W)</option>
                  <option value="premium">Premium</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="hasBattery"
                    checked={formData.hasBattery}
                    onChange={handleChange}
                    className="w-6 h-6"
                  />
                  <span className="text-lg font-medium">Include Battery Storage</span>
                </label>
              </div>

              {formData.hasBattery && (
                <div>
                  <label htmlFor="batterySize" className="block text-sm font-medium mb-2">
                    Battery Size (kWh)
                  </label>
                  <select
                    id="batterySize"
                    name="batterySize"
                    value={formData.batterySize}
                    onChange={handleChange}
                    className="w-full"
                  >
                    <option value="10">10 kWh</option>
                    <option value="13.5">13.5 kWh (Tesla Powerwall)</option>
                    <option value="16">16 kWh</option>
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="roofType" className="block text-sm font-medium mb-2">
                  Roof Type
                </label>
                <select
                  id="roofType"
                  name="roofType"
                  value={formData.roofType}
                  onChange={handleChange}
                  className="w-full"
                >
                  <option value="asphalt">Asphalt Shingle</option>
                  <option value="tile">Tile</option>
                  <option value="metal">Metal</option>
                  <option value="flat">Flat</option>
                </select>
              </div>

              <div>
                <label htmlFor="shading" className="block text-sm font-medium mb-2">
                  Shading
                </label>
                <select
                  id="shading"
                  name="shading"
                  value={formData.shading}
                  onChange={handleChange}
                  className="w-full"
                >
                  <option value="none">None</option>
                  <option value="minimal">Minimal</option>
                  <option value="moderate">Moderate</option>
                </select>
              </div>
            </div>
          </div>

          {/* Pricing */}
          <div className="card">
            <h2 className="section-header">Pricing</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label htmlFor="totalCost" className="block text-sm font-medium mb-2">
                  Total System Cost ($) *
                </label>
                <input
                  type="number"
                  id="totalCost"
                  name="totalCost"
                  value={formData.totalCost}
                  onChange={handleChange}
                  required
                  className="w-full"
                  placeholder="35000"
                  step="0.01"
                />
              </div>

              <div>
                <label htmlFor="incentives" className="block text-sm font-medium mb-2">
                  Incentives/Rebates ($)
                </label>
                <input
                  type="number"
                  id="incentives"
                  name="incentives"
                  value={formData.incentives}
                  onChange={handleChange}
                  className="w-full"
                  placeholder="10500 (30% ITC)"
                  step="0.01"
                  disabled
                />
                <p className="text-xs text-secondary mt-1">Auto-calculated (30% Federal ITC)</p>
              </div>

              <div>
                <label htmlFor="netCost" className="block text-sm font-medium mb-2">
                  Net Cost After Incentives ($)
                </label>
                <input
                  type="number"
                  id="netCost"
                  name="netCost"
                  value={formData.netCost}
                  onChange={handleChange}
                  className="w-full"
                  placeholder="24500"
                  step="0.01"
                  disabled
                />
                <p className="text-xs text-secondary mt-1">Auto-calculated</p>
              </div>
            </div>
          </div>

          {/* Financing Options */}
          <div className="card">
            <h2 className="section-header">Financing Options</h2>
            <p className="text-secondary mb-4">Select which options to include in the proposal</p>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="cashOption"
                  checked={formData.cashOption}
                  onChange={handleChange}
                  className="w-5 h-5"
                />
                <span className="font-medium">Cash Purchase</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="loanOption"
                  checked={formData.loanOption}
                  onChange={handleChange}
                  className="w-5 h-5"
                />
                <span className="font-medium">Solar Loan (20-year, 4.99% APR)</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="leaseOption"
                  checked={formData.leaseOption}
                  onChange={handleChange}
                  className="w-5 h-5"
                />
                <span className="font-medium">Lease ($0 down)</span>
              </label>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full text-xl py-6"
          >
            {loading ? 'Generating Proposal...' : '🚀 Generate Proposal PDF'}
          </button>
        </form>
      </div>
    </div>
  );
}
