import React, { useState, useEffect } from 'react';
import {
  Building2,
  TrendingUp,
  DollarSign,
  Users,
  MessageSquare,
  Plus,
  Edit2,
  Trash2,
  FileText,
  AlertTriangle,
  RefreshCw,
  UserCheck
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Property, Transaction, Customer, Inquiry, Inspection } from '../types';

interface AdminDashboardProps {
  onPropertyChange: () => void;
}

export default function AdminDashboard({ onPropertyChange }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'properties' | 'transactions' | 'customers' | 'conflict' | 'analytics'>('overview');
  const [properties, setProperties] = useState<Property[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(false);

  // Property Form State
  const [isAddingProperty, setIsAddingProperty] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [propTitle, setPropTitle] = useState('');
  const [propDesc, setPropDesc] = useState('');
  const [propLocation, setPropLocation] = useState('Lekki Phase 1, Lagos');
  const [propType, setPropType] = useState<'Duplex' | 'Apartment' | 'Land' | 'Penthouse' | 'Villa'>('Duplex');
  const [propPrice, setPropPrice] = useState(150000000);
  const [propFacilities, setPropFacilities] = useState('Swimming Pool, 24/7 Security, Gym, Electricity');
  const [propImages, setPropImages] = useState('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80');
  const [propArea, setPropArea] = useState('450 sqm');
  const [propBedrooms, setPropBedrooms] = useState(4);
  const [propBathrooms, setPropBathrooms] = useState(5);
  const [propStatus, setPropStatus] = useState<'Available' | 'Sold'>('Available');

  // Customer Notes State
  const [editingCustomerId, setEditingCustomerId] = useState<string | null>(null);
  const [customerNotes, setCustomerNotes] = useState('');

  // Support Dispute Tickets Simulation
  const [supportTickets, setSupportTickets] = useState<Array<{ id: string; user: string; type: string; details: string; status: 'Open' | 'Resolved' }>>([
    { id: "TKT-302", user: "Dr. Charles Ogundipe", type: "Refund Request", details: "Buyer mistakenly authorized redundant double deposit on shortlet. Needs quick cancellation of secondary TX-9302 reference.", status: "Open" },
    { id: "TKT-104", user: "Chioma Nze", type: "Document Handover", details: "Requested high-resolution physical dispatch of Certificate of Occupancy for Abuja Land parcel.", status: "Resolved" }
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resProps, resTx, resCust, resInq, resInsp] = await Promise.all([
        fetch('/api/properties'),
        fetch('/api/transactions'),
        fetch('/api/customers'),
        fetch('/api/inquiries'),
        fetch('/api/inspections')
      ]);

      const [dataProps, dataTx, dataCust, dataInq, dataInsp] = await Promise.all([
        resProps.json(),
        resTx.json(),
        resCust.json(),
        resInq.json(),
        resInsp.json()
      ]);

      setProperties(dataProps);
      setTransactions(dataTx);
      setCustomers(dataCust);
      setInquiries(dataInq);
      setInspections(dataInsp);
    } catch (err) {
      console.error("Failed to load admin dataset", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const handleAddOrEditProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingPropertyId ? `/api/properties/${editingPropertyId}` : '/api/properties';
    const method = editingPropertyId ? 'PUT' : 'POST';

    const facilitiesArray = propFacilities.split(',').map(f => f.trim()).filter(Boolean);
    const imagesArray = propImages.split(',').map(img => img.trim()).filter(Boolean);

    const payload = {
      title: propTitle,
      description: propDesc,
      location: propLocation,
      property_type: propType,
      price: Number(propPrice),
      facilities: facilitiesArray,
      images: imagesArray,
      status: propStatus,
      specifications: {
        bedrooms: propType !== 'Land' ? Number(propBedrooms) : undefined,
        bathrooms: propType !== 'Land' ? Number(propBathrooms) : undefined,
        area: propArea
      },
      landmarks: ["Lekki Circle", "Maitama Central Park"],
      agent: {
        name: "Amara Nwachukwu",
        phone: "+234 803 987 6543",
        email: "amara@kristyhomes.com",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80"
      }
    };

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        setIsAddingProperty(false);
        setEditingPropertyId(null);
        resetForm();
        fetchData();
        onPropertyChange();
      } else {
        alert("Action failed. Verify syntax.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setPropTitle('');
    setPropDesc('');
    setPropLocation('Lekki Phase 1, Lagos');
    setPropType('Duplex');
    setPropPrice(150000000);
    setPropFacilities('Swimming Pool, 24/7 Security, Gym, Electricity');
    setPropImages('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80');
    setPropArea('450 sqm');
    setPropBedrooms(4);
    setPropBathrooms(5);
    setPropStatus('Available');
  };

  const handleEditTrigger = (prop: Property) => {
    setEditingPropertyId(prop.id);
    setPropTitle(prop.title);
    setPropDesc(prop.description);
    setPropLocation(prop.location);
    setPropType(prop.property_type);
    setPropPrice(prop.price);
    setPropFacilities(prop.facilities.join(', '));
    setPropImages(prop.images.join(', '));
    setPropArea(prop.specifications.area);
    setPropBedrooms(prop.specifications.bedrooms || 4);
    setPropBathrooms(prop.specifications.bathrooms || 5);
    setPropStatus(prop.status);
    setIsAddingProperty(true);
  };

  const handleDeleteProperty = async (id: string) => {
    if (confirm("Are you sure you want to delete this property?")) {
      try {
        const res = await fetch(`/api/properties/${id}`, { method: 'DELETE' });
        if (res.ok) {
          fetchData();
          onPropertyChange();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSaveCustomerNotes = async (id: string) => {
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: customerNotes })
      });
      if (response.ok) {
        setEditingCustomerId(null);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateCustomer = async (id: string, updates: Partial<Customer>) => {
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this customer's account? All login privileges and client records will be removed.")) {
      return;
    }
    try {
      const response = await fetch(`/api/customers/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerRefund = async (txId: string) => {
    if (confirm("Trigger instant refund? This will reverse payment logs and re-list the property as Available.")) {
      try {
        const response = await fetch(`/api/transactions/${txId}/refund`, { method: 'PUT' });
        if (response.ok) {
          fetchData();
          onPropertyChange();
          alert("Refund authorized successfully!");
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleSendWhatsAppReceipt = (tx: Transaction) => {
    alert(`Receipt reference ${tx.transaction_reference} queued and dispatched to client's phone number ${tx.customer_phone} via secure WhatsApp channel.`);
  };

  const handleExportCSV = () => {
    let csv = "ID,Customer,Email,Property,Amount,Reference,Status,Date\n";
    transactions.forEach(t => {
      csv += `"${t.id}","${t.customer_name}","${t.customer_email}","${t.property_title}",${t.amount},"${t.transaction_reference}","${t.payment_status}","${t.created_at}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KristyHomes_Transactions_${Date.now()}.csv`;
    a.click();
  };

  // Metrics Calcs
  const activeCount = properties.filter(p => p.status === 'Available').length;
  const soldCount = properties.filter(p => p.status === 'Sold').length;
  const successfulTx = transactions.filter(t => t.payment_status === 'Successful');
  const totalRevenue = successfulTx.reduce((sum, t) => sum + t.amount, 0);

  // Analytics Chart Data
  const monthlyRevenueData = [
    { name: 'Jan', Sales: 180000000 },
    { name: 'Feb', Sales: 240000000 },
    { name: 'Mar', Sales: 155000000 },
    { name: 'Apr', Sales: 320000000 },
    { name: 'May', Sales: totalRevenue > 0 ? totalRevenue / 1.5 : 240000000 },
    { name: 'Jun', Sales: totalRevenue > 0 ? totalRevenue : 450000000 }
  ];

  const distributionData = [
    { name: 'Duplexes', value: properties.filter(p => p.property_type === 'Duplex').length },
    { name: 'Apartments', value: properties.filter(p => p.property_type === 'Apartment').length },
    { name: 'Lands', value: properties.filter(p => p.property_type === 'Land').length },
  ];

  const COLORS = ['#D4AF37', '#6B7280', '#111827'];

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 font-sans text-gray-700 shadow-sm">
      {/* Dashboard Toolbar Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-b border-gray-200 pb-5 mb-6 gap-4">
        <div className="text-left">
          <span className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold block">Administrator Command Center</span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0A0A0A] font-sans uppercase tracking-wider flex items-center space-x-2">
            <span>Kristy Homes Executive Board</span>
          </h2>
        </div>
        <div className="flex items-center space-x-3 shrink-0">
          <button
            onClick={fetchData}
            className="p-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 rounded cursor-pointer"
            title="Refresh database logs"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded font-semibold font-mono flex items-center space-x-1.5">
            <span className="h-2 w-2 bg-emerald-500 rounded-full animate-ping" />
            <span>DB Online</span>
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto border-b border-gray-200 pb-2 mb-6">
        {(['overview', 'properties', 'transactions', 'customers', 'conflict', 'analytics'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setIsAddingProperty(false);
            }}
            className={`py-2 px-4 rounded text-xs font-bold uppercase tracking-wider transition-all shrink-0 cursor-pointer ${
              activeTab === tab
                ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-b-2 border-[#D4AF37]'
                : 'text-gray-500 hover:text-black hover:bg-gray-100'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Loading state display */}
      {loading && (
        <div className="py-6 text-center text-xs text-[#D4AF37] flex items-center justify-center space-x-2 font-semibold">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Synchronizing live database records...</span>
        </div>
      )}

      {/* Tab Contents */}

      {/* 1. OVERVIEW */}
      {activeTab === 'overview' && !loading && (
        <div className="space-y-6">
          {/* Bento metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center space-x-4 shadow-sm">
              <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-lg">
                <Building2 className="h-6 w-6" />
              </div>
              <div className="text-left">
                <span className="text-[10px] text-gray-500 uppercase block font-bold">Total Properties</span>
                <span className="text-lg font-bold text-[#0A0A0A] font-mono">{properties.length}</span>
                <span className="text-[9px] text-gray-500 block">{activeCount} Avail / {soldCount} Sold</span>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center space-x-4 shadow-sm">
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-lg">
                <DollarSign className="h-6 w-6" />
              </div>
              <div className="text-left">
                <span className="text-[10px] text-gray-500 uppercase block font-bold">Simulated Revenue</span>
                <span className="text-lg font-bold text-emerald-700 font-mono">₦{(totalRevenue).toLocaleString('en-NG')}</span>
                <span className="text-[9px] text-gray-500 block">{successfulTx.length} Settled Sales</span>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center space-x-4 shadow-sm">
              <div className="p-3 bg-blue-50 text-blue-700 rounded-lg">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div className="text-left">
                <span className="text-[10px] text-gray-500 uppercase block font-bold">Lead Inquiries</span>
                <span className="text-lg font-bold text-[#0A0A0A] font-mono">{inquiries.length}</span>
                <span className="text-[9px] text-gray-500 block">{inspections.length} Inspections</span>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center space-x-4 shadow-sm">
              <div className="p-3 bg-purple-50 text-purple-700 rounded-lg">
                <Users className="h-6 w-6" />
              </div>
              <div className="text-left">
                <span className="text-[10px] text-gray-500 uppercase block font-bold">CRM Profiles</span>
                <span className="text-lg font-bold text-[#0A0A0A] font-mono">{customers.length}</span>
                <span className="text-[9px] text-gray-500 block">Investor accounts</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Settlements log */}
            <div className="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5 space-y-4 shadow-sm">
              <h3 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider border-b border-gray-200 pb-2 text-left">
                Recent Transaction Settlings
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                     <tr className="border-b border-gray-200 text-gray-500">
                      <th className="py-2.5">Date</th>
                      <th className="py-2.5">Customer</th>
                      <th className="py-2.5">Settlement</th>
                      <th className="py-2.5 text-right">Sum</th>
                      <th className="py-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {transactions.slice(0, 4).map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-3 text-gray-500 font-mono">{new Date(tx.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="font-semibold text-gray-900">{tx.customer_name}</div>
                          <div className="text-[9px] text-gray-500">{tx.customer_email}</div>
                        </td>
                        <td className="truncate max-w-[120px]" title={tx.property_title}>{tx.property_title}</td>
                        <td className="py-3 text-right font-bold text-emerald-700 font-mono">₦{tx.amount.toLocaleString()}</td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                            tx.payment_status === 'Successful' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-100'
                          }`}>
                            {tx.payment_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Leads / Inquiries */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 shadow-sm">
              <h3 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider border-b border-gray-200 pb-2 text-left">
                Recent Direct Lead Inquiries
              </h3>
              <div className="space-y-3 max-h-[250px] overflow-y-auto custom-scrollbar pr-1">
                {inquiries.slice(0, 3).map((inq) => (
                  <div key={inq.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-left">
                    <div className="flex justify-between items-start">
                      <span className="font-semibold text-gray-800 text-xs block">{inq.customer_name}</span>
                      <span className="text-[8px] text-gray-500 font-mono">{new Date(inq.created_at).toLocaleDateString()}</span>
                    </div>
                    <span className="text-[9px] text-[#D4AF37] block font-medium mt-0.5">Interested in: {inq.property_title}</span>
                    <p className="text-[10px] text-gray-600 mt-1.5 leading-relaxed line-clamp-2">"{inq.message}"</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. PROPERTIES CRUD */}
      {activeTab === 'properties' && !loading && (
        <div className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider">
              Asset & Land Listing Catalogs
            </h3>
            {!isAddingProperty && (
              <button
                onClick={() => {
                  resetForm();
                  setIsAddingProperty(true);
                }}
                className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white px-4 py-2 rounded text-xs font-semibold flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add Property</span>
              </button>
            )}
          </div>

          {isAddingProperty ? (
            <form onSubmit={handleAddOrEditProperty} className="bg-gray-50 border border-gray-200 rounded-lg p-6 space-y-4 text-xs text-left">
              <h4 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase mb-4 border-b border-gray-200 pb-2">
                {editingPropertyId ? 'Modify Property Details' : 'Deploy New Real Estate Listing'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Property Title</label>
                  <input
                    type="text"
                    required
                    value={propTitle}
                    onChange={(e) => setPropTitle(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Zoning Location</label>
                  <input
                    type="text"
                    required
                    value={propLocation}
                    onChange={(e) => setPropLocation(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Marketing Description</label>
                <textarea
                  rows={3}
                  required
                  value={propDesc}
                  onChange={(e) => setPropDesc(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Type</label>
                  <select
                    value={propType}
                    onChange={(e) => setPropType(e.target.value as any)}
                    className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="Duplex">Duplex</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Land">Land</option>
                    <option value="Villa">Villa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Price (₦)</label>
                  <input
                    type="number"
                    required
                    value={propPrice}
                    onChange={(e) => setPropPrice(Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Area / Dimensions</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 500 sqm"
                    value={propArea}
                    onChange={(e) => setPropArea(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Listing Status</label>
                  <select
                    value={propStatus}
                    onChange={(e) => setPropStatus(e.target.value as any)}
                    className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="Available">Available</option>
                    <option value="Sold">Sold</option>
                  </select>
                </div>
              </div>

              {propType !== 'Land' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Bedrooms</label>
                    <input
                      type="number"
                      value={propBedrooms}
                      onChange={(e) => setPropBedrooms(Number(e.target.value))}
                      className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Bathrooms</label>
                    <input
                      type="number"
                      value={propBathrooms}
                      onChange={(e) => setPropBathrooms(Number(e.target.value))}
                      className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Facilities (Comma Separated)</label>
                <input
                  type="text"
                  value={propFacilities}
                  onChange={(e) => setPropFacilities(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase tracking-wider mb-1">Image URLs (Comma Separated for Multi-Images)</label>
                <input
                  type="text"
                  value={propImages}
                  onChange={(e) => setPropImages(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                  placeholder="https://images.unsplash.com/photo-..., https://i.ibb.co/..."
                />
                <span className="text-[10px] text-gray-500 mt-1 block">
                  💡 <strong>Tip:</strong> Copy-pasting direct image URLs works perfectly. Paste HTML embed codes (e.g. from ImgBB) is also supported and automatically parsed.
                </span>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingProperty(false);
                    setEditingPropertyId(null);
                  }}
                  className="px-4 py-2 border border-gray-200 rounded-lg font-bold text-gray-500 hover:text-black hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white px-5 py-2 rounded font-sans font-bold uppercase tracking-wider cursor-pointer"
                >
                  Save Property
                </button>
              </div>
            </form>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {properties.map((prop) => (
                <div key={prop.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col justify-between shadow-sm">
                  <div>
                    <div className="aspect-video w-full relative border-b border-gray-200">
                      <img src={prop.images[0]} alt={prop.title} className="h-full w-full object-cover" />
                      <span className={`absolute top-3 right-3 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide border ${
                        prop.status === 'Available' ? 'bg-white/90 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-100 text-red-650'
                      }`}>
                        {prop.status}
                      </span>
                    </div>
                    <div className="p-4 space-y-1.5 text-left">
                      <span className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-wider">{prop.property_type}</span>
                      <h4 className="font-sans font-bold text-[#0A0A0A] text-sm truncate">{prop.title}</h4>
                      <p className="text-gray-500 font-mono text-[10px]">{prop.location}</p>
                      <p className="text-[#0A0A0A] font-mono font-bold text-xs mt-1">₦{prop.price.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="p-4 pt-3 border-t border-gray-100 flex justify-end space-x-2 mt-4 bg-gray-50/50">
                    <button
                      onClick={() => handleEditTrigger(prop)}
                      className="p-1.5 border border-gray-200 text-gray-500 hover:text-[#D4AF37] hover:border-[#D4AF37]/30 rounded-lg transition-colors cursor-pointer"
                      title="Edit property details"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteProperty(prop.id)}
                      className="p-1.5 border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-200 rounded-lg transition-colors cursor-pointer"
                      title="Delete property"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. TRANSACTION MANAGEMENT */}
      {activeTab === 'transactions' && !loading && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
            <h3 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider">
              Financial Settlements & Audit Trails
            </h3>
            <button
              onClick={handleExportCSV}
              className="bg-white hover:bg-gray-50 border border-gray-200 px-3.5 py-1.5 rounded-lg text-xs text-gray-700 font-semibold flex items-center space-x-1.5 cursor-pointer shrink-0"
            >
              <FileText className="h-4 w-4 text-[#D4AF37]" />
              <span>Export Ledger to CSV</span>
            </button>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 bg-gray-50">
                    <th className="py-3 px-4">Ref / Date</th>
                    <th className="py-3 px-4">Client Contact</th>
                    <th className="py-3 px-4">Allocated Asset</th>
                    <th className="py-3 px-4 text-right">Sum Settled</th>
                    <th className="py-3 px-4 text-center">Settlement Status</th>
                    <th className="py-3 px-4 text-right">Discharge Operations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-left">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50/50">
                      <td className="py-3 px-4 space-y-0.5">
                        <div className="font-mono font-bold text-gray-800">{tx.transaction_reference}</div>
                        <div className="text-[10px] text-gray-500 font-mono">{new Date(tx.created_at).toLocaleString()}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-gray-950">{tx.customer_name}</div>
                        <div className="text-[10px] text-gray-500 font-mono">{tx.customer_email} • {tx.customer_phone}</div>
                      </td>
                      <td className="py-3 px-4 max-w-[150px] truncate" title={tx.property_title}>{tx.property_title}</td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700">₦{tx.amount.toLocaleString()}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase border tracking-wider ${
                          tx.payment_status === 'Successful'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : tx.payment_status === 'Refunded'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                        }`}>
                          {tx.payment_status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right space-y-1 sm:space-y-0 sm:space-x-1.5 flex flex-wrap justify-end">
                        <button
                          onClick={() => handleSendWhatsAppReceipt(tx)}
                          className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 rounded text-[10px] font-semibold transition-colors cursor-pointer"
                        >
                          WhatsApp
                        </button>
                        {tx.payment_status === 'Successful' && (
                          <button
                            onClick={() => handleTriggerRefund(tx.id)}
                            className="px-2 py-1 bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 rounded text-[10px] font-semibold transition-colors cursor-pointer"
                          >
                            Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. CUSTOMER CRM */}
      {activeTab === 'customers' && !loading && (
        <div className="space-y-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider text-left">
              Secured CRM & Lead Client Profiles
            </h3>
            <span className="text-[10px] text-gray-500 bg-gray-100 px-2 py-1 rounded">
              Total Clients: <strong>{customers.length}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {customers.map((cust) => {
              const isLocked = cust.status === 'Locked';
              return (
                <div key={cust.id} className="bg-white border border-gray-200 rounded-lg p-6 flex flex-col lg:flex-row justify-between gap-6 text-xs shadow-sm relative">
                  {/* Left Column: Basic Info */}
                  <div className="space-y-3 text-left lg:max-w-xs w-full">
                    <div className="flex items-center space-x-2">
                      <UserCheck className="h-4.5 w-4.5 text-[#D4AF37]" />
                      <strong className="text-gray-900 font-sans text-sm">{cust.full_name}</strong>
                    </div>

                    <div className="text-gray-500 font-mono space-y-1 bg-gray-50 p-3 rounded border border-gray-100">
                      <div>Email: <span className="text-gray-700 font-sans">{cust.email}</span></div>
                      <div>Phone: <span className="text-gray-700 font-sans">{cust.phone_number || 'N/A'}</span></div>
                      <div>Joined: <span className="font-sans">{new Date(cust.created_at || '').toLocaleDateString()}</span></div>
                      <div className="pt-1.5 flex items-center space-x-2">
                        <span>Status:</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                          isLocked 
                            ? 'bg-red-100 text-red-700 border border-red-200' 
                            : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {cust.status || 'Active'}
                        </span>
                      </div>
                    </div>

                    {/* Dangerous Action */}
                    <button
                      onClick={() => handleDeleteCustomer(cust.id)}
                      className="text-red-600 hover:text-red-800 font-bold uppercase tracking-wider text-[10px] flex items-center space-x-1 border border-red-200 hover:bg-red-50 px-2 py-1 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete Account</span>
                    </button>
                  </div>

                  {/* Middle Column: Advisor Notes (Editable) */}
                  <div className="flex-grow bg-gray-50 border border-gray-200 rounded-lg p-4 text-left flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center border-b border-gray-200 pb-1.5 mb-2 text-[10px] text-gray-500 font-bold uppercase">
                        <span>Advisor Notes</span>
                        {editingCustomerId !== cust.id ? (
                          <button
                            onClick={() => {
                              setEditingCustomerId(cust.id);
                              setCustomerNotes(cust.notes || '');
                            }}
                            className="text-[#D4AF37] hover:underline cursor-pointer"
                          >
                            Modify Notes
                          </button>
                        ) : (
                          <div className="space-x-2">
                            <button onClick={() => handleSaveCustomerNotes(cust.id)} className="text-emerald-700 hover:underline cursor-pointer">Save</button>
                            <button onClick={() => setEditingCustomerId(null)} className="text-gray-500 hover:underline cursor-pointer">Cancel</button>
                          </div>
                        )}
                      </div>

                      {editingCustomerId === cust.id ? (
                        <textarea
                          rows={3}
                          value={customerNotes}
                          onChange={(e) => setCustomerNotes(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded p-2 text-xs focus:outline-none focus:border-[#D4AF37] resize-none text-gray-800"
                          placeholder="Record client requirements..."
                        />
                      ) : (
                        <p className="text-gray-600 leading-relaxed italic">
                          "{cust.notes || 'No notes archived yet. Use notes to document investor criteria, callback times, and budget constraints.'}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Security, Login Problems & Forgot Password Troubleshooting */}
                  <div className="lg:w-80 bg-amber-50/50 border border-amber-200/60 rounded-lg p-4 text-left space-y-3.5">
                    <div className="border-b border-amber-200/60 pb-1.5">
                      <span className="font-bold text-[10px] text-amber-800 uppercase tracking-wider block">
                        🔑 Access & Login Troubleshooter
                      </span>
                    </div>

                    <div className="space-y-1.5 text-gray-600 font-mono text-[10px]">
                      <div className="flex justify-between">
                        <span>Account Password:</span>
                        <strong className="text-gray-800 bg-white px-1.5 rounded font-sans text-xs select-all">
                          {cust.password || 'charles123'}
                        </strong>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Failed Attempts:</span>
                        <span className={`px-1.5 py-0.2 rounded font-sans text-xs font-bold ${
                          (cust.login_attempts || 0) > 0 ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {cust.login_attempts || 0} / 3
                        </span>
                      </div>
                      <div className="pt-1.5 border-t border-amber-200/40 space-y-1 text-gray-500 font-sans">
                        <div className="font-semibold text-[9px] uppercase tracking-wide text-amber-900">Security Challenge Details</div>
                        <div>Quest: <span className="text-gray-700 italic font-medium">"{cust.security_question || 'What is your pet\'s name?'}"</span></div>
                        <div>Answer: <span className="text-emerald-700 font-mono font-bold uppercase">"{cust.security_answer || 'Rex'}"</span></div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-amber-200/40">
                      {isLocked ? (
                        <button
                          onClick={() => handleUpdateCustomer(cust.id, { status: 'Active', login_attempts: 0 })}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded font-bold uppercase text-[9px] tracking-wide flex-1 text-center transition-colors shadow-sm cursor-pointer"
                        >
                          Unlock Account
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateCustomer(cust.id, { status: 'Locked' })}
                          className="bg-red-600 hover:bg-red-700 text-white px-2.5 py-1.5 rounded font-bold uppercase text-[9px] tracking-wide flex-1 text-center transition-colors shadow-sm cursor-pointer"
                        >
                          Lock Account
                        </button>
                      )}

                      <button
                        onClick={() => {
                          const newPass = window.prompt("Enter new secure password for this client:", cust.password || '');
                          if (newPass && newPass.trim()) {
                            handleUpdateCustomer(cust.id, { password: newPass.trim() });
                          }
                        }}
                        className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-300 px-2 py-1.5 rounded font-bold uppercase text-[9px] tracking-wide text-center transition-colors cursor-pointer"
                      >
                        Reset Pass
                      </button>

                      {(cust.login_attempts || 0) > 0 && !isLocked && (
                        <button
                          onClick={() => handleUpdateCustomer(cust.id, { login_attempts: 0 })}
                          className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white px-2 py-1.5 rounded font-bold uppercase text-[9px] tracking-wide text-center transition-colors cursor-pointer"
                        >
                          Reset Tries
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. CONFLICT RESOLUTION */}
      {activeTab === 'conflict' && !loading && (
        <div className="space-y-6">
          <div className="border border-red-200 bg-red-50 rounded-lg p-5 flex items-start space-x-3 mb-4 text-left">
            <AlertTriangle className="h-5.5 w-5.5 text-red-600 shrink-0 mt-0.5 animate-pulse" />
            <div>
              <h4 className="text-red-800 font-bold text-xs uppercase tracking-wider">Dispute Resolution and Refund Audits</h4>
              <p className="text-xs text-red-700 leading-relaxed mt-1">
                This center is authorized for handling buyer dispute claims, duplicate payment reversals, and pending client support tickets. Issuing a refund instantly rolls back property allocation and updates the transaction log.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {supportTickets.map((tkt) => (
              <div key={tkt.id} className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs shadow-sm text-left">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-[10px] font-bold text-gray-400">{tkt.id}</span>
                    <strong className="text-gray-900 font-sans">{tkt.user}</strong>
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                      tkt.status === 'Open' ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-gray-100 text-gray-500'
                    }`}>
                      {tkt.status}
                    </span>
                  </div>
                  <div className="text-[#D4AF37] font-semibold">{tkt.type}</div>
                  <p className="text-gray-600 text-xs leading-relaxed max-w-xl">"{tkt.details}"</p>
                </div>

                {tkt.status === 'Open' && (
                  <button
                    onClick={() => {
                      setSupportTickets(prev => prev.map(t => t.id === tkt.id ? { ...t, status: 'Resolved' as const } : t));
                      alert("Ticket status resolved and closed!");
                    }}
                    className="bg-[#D4AF37] text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-wider hover:bg-[#D4AF37]/90 transition-all cursor-pointer shrink-0"
                  >
                    Resolve Ticket
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. ANALYTICS */}
      {activeTab === 'analytics' && !loading && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Revenue Area Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 shadow-sm">
              <div className="text-left">
                <h4 className="text-[#0A0A0A] text-xs font-bold uppercase tracking-wider">Revenue Settlings Curve (NGN)</h4>
                <p className="text-[10px] text-gray-500">Capital appreciation and asset transaction volumes.</p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#D4AF37" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={10} />
                    <YAxis stroke="#6b7280" fontSize={10} tickFormatter={(val) => `₦${val / 1000000}M`} />
                    <Tooltip formatter={(value) => [`₦${Number(value).toLocaleString()}`, 'Settled Sales']} />
                    <Area type="monotone" dataKey="Sales" stroke="#D4AF37" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Distribution Bar Chart */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 shadow-sm">
              <div className="text-left">
                <h4 className="text-[#0A0A0A] text-xs font-bold uppercase tracking-wider">Asset Distribution Ratio</h4>
                <p className="text-[10px] text-gray-500">Asset counts by category across our catalogs.</p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distributionData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" stroke="#6b7280" fontSize={10} />
                    <YAxis stroke="#6b7280" fontSize={10} />
                    <Tooltip formatter={(value) => [value, 'Listed Units']} />
                    <Bar dataKey="value" fill="#D4AF37" radius={[4, 4, 0, 0]}>
                      {distributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
