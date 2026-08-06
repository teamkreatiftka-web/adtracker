'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  LayoutDashboard, 
  Lightbulb, 
  CheckCircle2, 
  Activity, 
  Trophy,
  Plus,
  ArrowRight,
  TrendingUp,
  Settings,
  LogOut,
  Newspaper,
  ChevronRight,
  Search,
  User,
  X,
  Trash2,
  XCircle,
  Pencil,
  Sparkles,
  Edit2
} from 'lucide-react';

// --- TYPES ---
interface Product {
  id: string;
  name: string;
  createdAt?: string;
}

type JenisKreatif = 'Video' | 'Foto';
type StatusKreatif = 'ongoing' | 'ready' | 'testing' | 'winning' | 'gagal';

interface DailyBreakdown {
  id: string;
  cep: string;
  creativeId?: string;
  jenis: JenisKreatif;
  spend: number;
  purchase: number;
  omset?: number;
}

interface DailyReport {
  tanggal: string;
  product_id?: string;
  totalSpend: number;
  totalOmset?: number;
  breakdown: DailyBreakdown[];
}

interface CreativeDataWinning {
  purchase: number;
  cpr: number;
  spend: number;
  periode: string;
  postId: string;
}

interface Creative {
  id: string;
  product_id?: string;
  cep: string;
  copywriting: string;
  jenis: JenisKreatif;
  linkGdrive?: string;
  status: StatusKreatif;
  dataWinning?: CreativeDataWinning;
  createdAt: string;
  imagePreview?: string;
  namaKampanye?: string;
  namaAdset?: string;
}

// --- MOCK DATA FOR INITIAL RENDER ---
const getTodayDate = () => new Date().toISOString().split('T')[0];

export default function Dashboard() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'laporan' | 'ongoing' | 'ready' | 'testing' | 'winning' | 'gagal'>('dashboard');
  
  // Dashboard State
  const [dateRangeType, setDateRangeType] = useState<'7_days' | 'this_month' | 'custom'>('7_days');
  const [customDateStart, setCustomDateStart] = useState<string>('');
  const [customDateEnd, setCustomDateEnd] = useState<string>('');
  
  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('prod-1');
  const [reports, setReports] = useState<DailyReport[]>([]);
  const [creatives, setCreatives] = useState<Creative[]>([]);
  
  // Modals Product
  const [addProductModalOpen, setAddProductModalOpen] = useState(false);
  const [newProductName, setNewProductName] = useState('');
  const [breakdownSearch, setBreakdownSearch] = useState('');
  
  // Laporan State
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [reportForm, setReportForm] = useState({ cep: '', jenis: 'Video' as JenisKreatif, spend: '', purchase: '' });
  const [manualTotalSpend, setManualTotalSpend] = useState<string>('');
  const [manualTotalOmset, setManualTotalOmset] = useState<string>('');
  
  // Creative State
  const [creativeForm, setCreativeForm] = useState({ cep: '', copywriting: '', jenis: 'Video' as JenisKreatif, linkGdrive: '', namaKampanye: '', namaAdset: '' });
  const [readyLink, setReadyLink] = useState<{id: string, link: string} | null>(null);
  const [testingFilter, setTestingFilter] = useState<'All' | 'Video' | 'Foto'>('All');
  
  // Modals State
  const [winningModal, setWinningModal] = useState<{isOpen: boolean, creativeId: string | null}>({isOpen: false, creativeId: null});
  const [winningForm, setWinningForm] = useState({ purchase: '', cpr: '', spend: '', periode: '', postId: '' });
  const [detailModal, setDetailModal] = useState<{isOpen: boolean, creative: Creative | null}>({isOpen: false, creative: null});
  const [selectCreativeModal, setSelectCreativeModal] = useState<{isOpen: boolean, selectedCeps: string[]}>({isOpen: false, selectedCeps: []});
  const [addSpendModal, setAddSpendModal] = useState<{isOpen: boolean, breakdownId: string | null, additionalAmount: string}>({isOpen: false, breakdownId: null, additionalAmount: ''});
  const [editBreakdownModal, setEditBreakdownModal] = useState<{isOpen: boolean, breakdownId: string | null, spend: string, purchase: string, omset: string}>({isOpen: false, breakdownId: null, spend: '', purchase: '', omset: ''});
  const [editDailyTotalModal, setEditDailyTotalModal] = useState<{isOpen: boolean, spend: string, omset: string}>({isOpen: false, spend: '', omset: ''});
  const [testingModal, setTestingModal] = useState<{isOpen: boolean, creativeId: string | null, namaKampanye: string, namaAdset: string}>({isOpen: false, creativeId: null, namaKampanye: '', namaAdset: ''});
  const [deleteModal, setDeleteModal] = useState<{isOpen: boolean, creativeId: string | null}>({isOpen: false, creativeId: null});
  
  // App States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Load Data
  const loadData = async (isBackground = false) => {
    if (!isBackground) setIsRefreshing(true);
    try {
      const { data: productsData, error: productError } = await supabase.from('ad_products').select('*');
      if (productsData && productsData.length > 0) {
        setProducts(productsData);
        setSelectedProductId(prev => prev || productsData[0].id);
      } else if (productError && productError.code === '42P01') {
        console.warn('Tabel ad_products belum dibuat di Supabase.');
      }

      const { data: reportsData } = await supabase.from('ad_reports').select('*');
      const { data: creativesData } = await supabase.from('ad_creatives').select('*');

      if (reportsData) setReports(reportsData);
      if (creativesData) setCreatives(creativesData);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setSelectedDate(prev => prev || getTodayDate());
      setMounted(true);
      if (!isBackground) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      loadData(true);
    }, 60000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (mounted) {
      const report = filteredReports.find(r => r.tanggal === selectedDate);
      if (report) {
        setManualTotalSpend(report.totalSpend > 0 ? report.totalSpend.toString() : '');
        setManualTotalOmset((report.totalOmset || 0) > 0 ? report.totalOmset!.toString() : '');
      } else {
        setManualTotalSpend('');
        setManualTotalOmset('');
      }
    }
  }, [selectedDate, reports, selectedProductId]);

  if (!mounted) return <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center text-white">Loading...</div>;

  // --- ACTIONS ---
  
  const filteredReports = reports.filter(r => r.product_id === selectedProductId || (!r.product_id && selectedProductId === 'prod-1'));
  const filteredCreatives = creatives.filter(c => c.product_id === selectedProductId || (!c.product_id && selectedProductId === 'prod-1'));

  const currentReport = filteredReports.find(r => r.tanggal === selectedDate) || { tanggal: selectedDate, totalSpend: 0, totalOmset: 0, breakdown: [], product_id: selectedProductId };
  const calculatedTotalSpend = currentReport.breakdown.reduce((sum, item) => sum + item.spend, 0);
  const calculatedTotalOmset = currentReport.breakdown.reduce((sum, item) => sum + (item.omset || 0), 0);
  const displayTotalSpend = currentReport.totalSpend > 0 ? currentReport.totalSpend : calculatedTotalSpend;
  const displayTotalOmset = (currentReport.totalOmset || 0) > 0 ? currentReport.totalOmset! : calculatedTotalOmset;
  const profit = displayTotalOmset - displayTotalSpend;
  const totalPurchase = currentReport.breakdown.reduce((sum, item) => sum + item.purchase, 0);
  const cprHarian = totalPurchase > 0 ? displayTotalSpend / totalPurchase : 0;

  // --- DASHBOARD CALCULATIONS ---
  const todayDate = new Date();
  
  const getFilteredDashboardReports = () => {
    let start = new Date(0); 
    let end = new Date(); 

    if (dateRangeType === '7_days') {
      start = new Date();
      start.setDate(todayDate.getDate() - 6); 
    } else if (dateRangeType === 'this_month') {
      start = new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);
    } else if (dateRangeType === 'custom') {
      if (customDateStart) start = new Date(customDateStart);
      if (customDateEnd) end = new Date(customDateEnd);
    }

    const startStr = start.toISOString().split('T')[0];
    const endStr = end.toISOString().split('T')[0];

    return filteredReports.filter(r => r.tanggal >= startStr && r.tanggal <= endStr);
  };

  const dashboardReports = getFilteredDashboardReports();
  
  let totalDashboardSpend = 0;
  let totalDashboardOmset = 0;
  let totalDashboardPurchase = 0;

  dashboardReports.forEach(r => {
    const calculatedSpend = r.breakdown.reduce((sum, item) => sum + item.spend, 0);
    const calculatedOmset = r.breakdown.reduce((sum, item) => sum + (item.omset || 0), 0);
    const reportSpend = r.totalSpend > 0 ? r.totalSpend : calculatedSpend;
    const reportOmset = (r.totalOmset || 0) > 0 ? r.totalOmset! : calculatedOmset;
    const reportPurchase = r.breakdown.reduce((sum, item) => sum + item.purchase, 0);

    totalDashboardSpend += reportSpend;
    totalDashboardOmset += reportOmset;
    totalDashboardPurchase += reportPurchase;
  });

  const dashboardProfit = totalDashboardOmset - totalDashboardSpend;
  const dashboardROAS = totalDashboardSpend > 0 ? totalDashboardOmset / totalDashboardSpend : 0;
  const dashboardCPR = totalDashboardPurchase > 0 ? totalDashboardSpend / totalDashboardPurchase : 0;

  const handleSelectCreativeToggle = (id: string) => {
    setSelectCreativeModal(prev => ({
      ...prev,
      selectedCeps: prev.selectedCeps.includes(id) 
        ? prev.selectedCeps.filter(c => c !== id)
        : [...prev.selectedCeps, id]
    }));
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProductName) return;
    
    setIsSubmitting(true);
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name: newProductName,
      createdAt: new Date().toISOString()
    };
    
    setProducts([...products, newProduct]);
    setSelectedProductId(newProduct.id);
    await supabase.from('ad_products').insert(newProduct);
    setNewProductName('');
    setAddProductModalOpen(false);
    setIsSubmitting(false);
  };

  const handleAddSelectedCreatives = async () => {
    const existing = filteredReports.find(r => r.tanggal === selectedDate);
    const existingBreakdowns = existing ? existing.breakdown : [];
    
    // We map over selected IDs
    const newBreakdowns: DailyBreakdown[] = selectCreativeModal.selectedCeps.map(id => {
      // Find the creative by ID
      const c = filteredCreatives.find(cr => cr.id === id);
      if (!c) return null;
      
      return {
        id: Date.now().toString() + Math.random().toString(),
        cep: c.cep,
        creativeId: c.id,
        jenis: c.jenis,
        spend: 0,
        purchase: 0
      };
    }).filter(Boolean) as DailyBreakdown[];
    
    // Keep existing breakdowns, and add new ones if they don't already exist by creativeId or CEP fallback
    const finalBreakdowns = [...existingBreakdowns];
    
    for (const nb of newBreakdowns) {
      if (!finalBreakdowns.some(b => b.creativeId === nb.creativeId)) {
         finalBreakdowns.push(nb);
      }
    }

    if (existing) {
      setReports(prev => prev.map(r => r.tanggal === selectedDate && r.product_id === (existing.product_id || 'prod-1') ? { ...r, breakdown: finalBreakdowns } : r));
      await supabase.from('ad_reports').update({ breakdown: finalBreakdowns }).eq('tanggal', selectedDate).eq('product_id', existing.product_id || 'prod-1');
    } else {
      if (finalBreakdowns.length > 0) {
        const newReport: DailyReport = { tanggal: selectedDate, product_id: selectedProductId, totalSpend: 0, totalOmset: 0, breakdown: finalBreakdowns };
        setReports(prev => [...prev, newReport]);
        await supabase.from('ad_reports').insert(newReport);
      }
    }
    setSelectCreativeModal({isOpen: false, selectedCeps: []});
  };

  const handleUpdateBreakdownData = async (breakdownId: string, field: 'spend' | 'purchase' | 'omset', value: string) => {
    const existing = filteredReports.find(r => r.tanggal === selectedDate);
    if (!existing) return;

    const numValue = field === 'spend' || field === 'omset' ? (parseFloat(value) || 0) : (parseInt(value) || 0);

    const newBreakdown = existing.breakdown.map(b => b.id === breakdownId ? { ...b, [field]: numValue } : b);
    setReports(prev => prev.map(r => r.tanggal === selectedDate && r.product_id === (existing.product_id || 'prod-1') ? { ...r, breakdown: newBreakdown } : r));
    await supabase.from('ad_reports').update({ breakdown: newBreakdown }).eq('tanggal', selectedDate).eq('product_id', existing.product_id || 'prod-1');
  };

  const handleEditBreakdownSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBreakdownModal.breakdownId) return;

    setIsSubmitting(true);
    const existing = filteredReports.find(r => r.tanggal === selectedDate);
    if (!existing) { setIsSubmitting(false); return; }

    const target = existing.breakdown.find(b => b.id === editBreakdownModal.breakdownId);
    if (!target) { setIsSubmitting(false); return; }

    const newSpend = parseFloat(editBreakdownModal.spend) || 0;
    const newPurchase = parseInt(editBreakdownModal.purchase) || 0;
    const newOmset = parseFloat(editBreakdownModal.omset) || 0;

    const newBreakdown = existing.breakdown.map(b => b.id === editBreakdownModal.breakdownId ? { ...b, spend: newSpend, purchase: newPurchase, omset: newOmset } : b);
    
    setReports(prev => prev.map(r => r.tanggal === selectedDate && r.product_id === (existing.product_id || 'prod-1') ? { ...r, breakdown: newBreakdown } : r));
    await supabase.from('ad_reports').update({ breakdown: newBreakdown }).eq('tanggal', selectedDate).eq('product_id', existing.product_id || 'prod-1');
    
    setEditBreakdownModal({isOpen: false, breakdownId: null, spend: '', purchase: '', omset: ''});
    setIsSubmitting(false);
  };

  const handleAddSpendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addSpendModal.breakdownId || !addSpendModal.additionalAmount) return;

    const amount = parseFloat(addSpendModal.additionalAmount);
    if (isNaN(amount) || amount === 0) {
      setAddSpendModal({isOpen: false, breakdownId: null, additionalAmount: ''});
      return;
    }

    setIsSubmitting(true);
    const existing = filteredReports.find(r => r.tanggal === selectedDate);
    if (!existing) { setIsSubmitting(false); return; }

    const target = existing.breakdown.find(b => b.id === addSpendModal.breakdownId);
    if (!target) { setIsSubmitting(false); return; }

    const newSpend = (target.spend || 0) + amount;
    await handleUpdateBreakdownData(addSpendModal.breakdownId, 'spend', newSpend.toString());
    
    setAddSpendModal({isOpen: false, breakdownId: null, additionalAmount: ''});
    setIsSubmitting(false);
  };

  const handleDeleteReport = async () => {
    const existing = filteredReports.find(r => r.tanggal === selectedDate);
    setReports(prev => prev.filter(r => !(r.tanggal === selectedDate && r.product_id === (existing?.product_id || 'prod-1'))));
    setManualTotalSpend('');
    setManualTotalOmset('');
    if (existing) await supabase.from('ad_reports').delete().eq('tanggal', selectedDate).eq('product_id', existing.product_id || 'prod-1');
  };

  const handleDeleteBreakdown = async (breakdownId: string) => {
    const existing = filteredReports.find(r => r.tanggal === selectedDate);
    if (!existing) return;

    const newBreakdown = existing.breakdown.filter(b => b.id !== breakdownId);
    setReports(prev => prev.map(r => r.tanggal === selectedDate && r.product_id === (existing.product_id || 'prod-1') ? { ...r, breakdown: newBreakdown } : r));
    await supabase.from('ad_reports').update({ breakdown: newBreakdown }).eq('tanggal', selectedDate).eq('product_id', existing.product_id || 'prod-1');
  };

  const handleEditDailyTotalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const spendVal = parseFloat(editDailyTotalModal.spend);
    const omsetVal = parseFloat(editDailyTotalModal.omset);
    
    let updates: any = {};
    if (!isNaN(spendVal)) updates.totalSpend = spendVal;
    if (!isNaN(omsetVal)) updates.totalOmset = omsetVal;
    
    if (Object.keys(updates).length === 0) {
      setEditDailyTotalModal({isOpen: false, spend: '', omset: ''});
      return;
    }
    
    setIsSubmitting(true);
    const existing = filteredReports.find(r => r.tanggal === selectedDate);
    if (existing) {
      setReports(prev => prev.map(r => r.tanggal === selectedDate && r.product_id === (existing.product_id || 'prod-1') ? { ...r, ...updates } : r));
      await supabase.from('ad_reports').update(updates).eq('tanggal', selectedDate).eq('product_id', existing.product_id || 'prod-1');
    } else {
      const newReport: DailyReport = { 
        tanggal: selectedDate, 
        product_id: selectedProductId,
        totalSpend: updates.totalSpend || 0, 
        totalOmset: updates.totalOmset || 0,
        breakdown: [] 
      };
      setReports(prev => [...prev, newReport]);
      await supabase.from('ad_reports').insert(newReport);
    }
    
    // Also update the manual inputs so they reflect the new values
    if (updates.totalSpend !== undefined) setManualTotalSpend(updates.totalSpend.toString());
    if (updates.totalOmset !== undefined) setManualTotalOmset(updates.totalOmset.toString());
    
    setEditDailyTotalModal({isOpen: false, spend: '', omset: ''});
    setIsSubmitting(false);
  };

  const handleUpdateTotals = async () => {
    const spendVal = parseFloat(manualTotalSpend);
    const omsetVal = parseFloat(manualTotalOmset);
    
    let updates: any = {};
    if (!isNaN(spendVal)) updates.totalSpend = spendVal;
    if (!isNaN(omsetVal)) updates.totalOmset = omsetVal;
    
    if (Object.keys(updates).length === 0) return;
    
    setIsSubmitting(true);
    const existing = filteredReports.find(r => r.tanggal === selectedDate);
    if (existing) {
      setReports(prev => prev.map(r => r.tanggal === selectedDate && r.product_id === (existing.product_id || 'prod-1') ? { ...r, ...updates } : r));
      await supabase.from('ad_reports').update(updates).eq('tanggal', selectedDate).eq('product_id', existing.product_id || 'prod-1');
    } else {
      const newReport: DailyReport = { 
        tanggal: selectedDate, 
        product_id: selectedProductId,
        totalSpend: updates.totalSpend || 0, 
        totalOmset: updates.totalOmset || 0,
        breakdown: [] 
      };
      setReports(prev => [...prev, newReport]);
      await supabase.from('ad_reports').insert(newReport);
    }
    
    setIsSubmitting(false);
  };

  const handleAddCreative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creativeForm.cep || !creativeForm.copywriting) return;
    
    setIsSubmitting(true);
    const newCreative: Creative = {
      id: Date.now().toString(),
      product_id: selectedProductId,
      cep: creativeForm.cep,
      copywriting: creativeForm.copywriting,
      jenis: creativeForm.jenis,
      linkGdrive: creativeForm.linkGdrive || undefined,
      namaKampanye: creativeForm.namaKampanye || undefined,
      namaAdset: creativeForm.namaAdset || undefined,
      status: creativeForm.linkGdrive ? 'ready' : 'ongoing',
      createdAt: new Date().toISOString()
    };
    
    setCreatives([...creatives, newCreative]);
    await supabase.from('ad_creatives').insert(newCreative);
    setCreativeForm({ cep: '', copywriting: '', jenis: 'Video', linkGdrive: '', namaKampanye: '', namaAdset: '' });
    setIsSubmitting(false);
  };

  const moveCreative = async (id: string, newStatus: StatusKreatif) => {
    setCreatives(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
    await supabase.from('ad_creatives').update({ status: newStatus }).eq('id', id);
  };

  const handleStartTesting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testingModal.creativeId || !testingModal.namaKampanye) return;
    
    setCreatives(prev => prev.map(c => c.id === testingModal.creativeId ? { ...c, status: 'testing', namaKampanye: testingModal.namaKampanye, namaAdset: testingModal.namaAdset } : c));
    await supabase.from('ad_creatives').update({ status: 'testing', "namaKampanye": testingModal.namaKampanye, "namaAdset": testingModal.namaAdset }).eq('id', testingModal.creativeId);
    setTestingModal({isOpen: false, creativeId: null, namaKampanye: '', namaAdset: ''});
  };

  const saveReadyLink = async (id: string) => {
    if (!readyLink || readyLink.id !== id) return;
    setCreatives(prev => prev.map(c => c.id === id ? { ...c, linkGdrive: readyLink.link } : c));
    await supabase.from('ad_creatives').update({ linkGdrive: readyLink.link }).eq('id', id);
    setReadyLink(null);
  };

  const submitWinning = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!winningModal.creativeId) return;
    
    setIsSubmitting(true);
    const data: CreativeDataWinning = {
      purchase: parseInt(winningForm.purchase) || 0,
      cpr: parseFloat(winningForm.cpr) || 0,
      spend: parseFloat(winningForm.spend) || 0,
      periode: winningForm.periode,
      postId: winningForm.postId
    };
    
    setCreatives(prev => prev.map(c => c.id === winningModal.creativeId ? { ...c, status: 'winning', dataWinning: data } : c));
    await supabase.from('ad_creatives').update({ status: 'winning', dataWinning: data }).eq('id', winningModal.creativeId);
    setWinningModal({isOpen: false, creativeId: null});
    setWinningForm({ purchase: '', cpr: '', spend: '', periode: '', postId: '' });
    setIsSubmitting(false);
  };

  const saveImagePreview = async (id: string, url: string) => {
    setCreatives(prev => prev.map(c => c.id === id ? { ...c, imagePreview: url } : c));
    await supabase.from('ad_creatives').update({ imagePreview: url }).eq('id', id);
  };

  const deleteCreative = async () => {
    if (!deleteModal.creativeId) return;
    const id = deleteModal.creativeId;
    setCreatives(prev => prev.filter(c => c.id !== id));
    await supabase.from('ad_creatives').delete().eq('id', id);
    setDeleteModal({isOpen: false, creativeId: null});
  };

  const getCreativeSpendToday = (cep: string) => {
    const report = filteredReports.find(r => r.tanggal === selectedDate);
    if (!report) return 0;
    const breakdown = report.breakdown.find(b => b.cep === cep);
    return breakdown ? breakdown.spend : 0;
  };

  // --- HELPERS ---
  const formatCurrency = (num: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num);
  };
  
  const formatDate = (isoString?: string) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard Ringkasan', icon: LayoutDashboard },
    { id: 'laporan', label: 'Laporan Harian', icon: Newspaper },
    { id: 'ongoing', label: 'Ide / Ongoing', icon: Lightbulb },
    { id: 'ready', label: 'Ready Tayang', icon: CheckCircle2 },
    { id: 'testing', label: 'Fase Testing', icon: Activity },
    { id: 'winning', label: 'Winning Ads', icon: Trophy },
    { id: 'gagal', label: 'Gagal / Off', icon: XCircle },
  ] as const;

  return (
    <div className="flex h-screen w-full bg-[#0A0A0A] text-[#1a1a1a] font-sans overflow-hidden">
      
      {/* SIDEBAR */}
      <div className="w-[260px] h-full flex flex-col px-4 py-8 text-white relative z-10 shrink-0">
        <div className="flex items-center gap-3 px-4 mb-6">
          <div className="w-8 h-8 rounded-full bg-[#cbfb45] flex items-center justify-center text-black font-bold shrink-0">
            Ad
          </div>
          <span className="font-bold text-xl tracking-wide flex-1">AdTrack</span>
          {isRefreshing && (
            <div className="w-2 h-2 rounded-full bg-[#cbfb45] animate-pulse" title="Refreshing Data..."></div>
          )}
        </div>

        {/* Product Selector */}
        <div className="px-4 mb-6">
          <label className="text-[10px] uppercase font-bold text-gray-500 tracking-wider mb-2 block">Produk Aktif</label>
          <div className="bg-white/10 rounded-2xl p-1 flex flex-col gap-1">
            <select 
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="bg-transparent text-white text-sm font-semibold p-2 outline-none w-full cursor-pointer appearance-none"
            >
              {products.length === 0 && <option value="prod-1" className="text-black">PANDUAN STIMULASI ANAK CERDAS</option>}
              {products.map(p => (
                <option key={p.id} value={p.id} className="text-black">
                  {p.name}
                </option>
              ))}
            </select>
            <button 
              onClick={() => setAddProductModalOpen(true)}
              className="flex items-center gap-2 text-[#cbfb45] hover:bg-white/5 p-2 rounded-xl text-xs font-bold transition-colors w-full"
            >
              <Plus size={14} /> Tambah Produk
            </button>
          </div>
        </div>
        
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between px-4 py-3 rounded-2xl transition-all ${
                  isActive 
                  ? 'bg-white/10 text-white font-medium' 
                  : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={20} className={isActive ? 'text-[#cbfb45]' : ''} />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight size={16} />}
              </button>
            );
          })}
        </nav>

        {/* PROMO CARD (Matches image style) */}
        <div className="mt-auto mb-6 bg-[#cbfb45] rounded-[2rem] p-6 text-black flex flex-col gap-4">
          <div className="w-12 h-12 bg-white/30 rounded-full flex items-center justify-center mb-2">
            <TrendingUp size={24} />
          </div>
          <div>
            <h4 className="font-bold text-lg leading-tight">Scale Up<br/>Winning Ads</h4>
            <p className="text-xs text-black/70 mt-1 font-medium">Fokus ke konversi tinggi</p>
          </div>
          <button className="bg-black text-white text-sm font-semibold py-3 px-4 rounded-xl w-fit flex items-center gap-2 hover:bg-gray-800 transition-colors">
            Let's Go <ArrowRight size={16} />
          </button>
        </div>
        
        <div className="flex flex-col gap-2 mt-4">
          <button className="flex items-center gap-3 px-4 py-2 text-gray-500 hover:text-white transition-colors">
            <Newspaper size={18} /> <span className="text-sm">Log Aktivitas</span>
          </button>
          <button className="flex items-center gap-3 px-4 py-2 text-gray-500 hover:text-white transition-colors">
            <Settings size={18} /> <span className="text-sm">Pengaturan</span>
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex bg-[#ffffff] rounded-l-[2rem] my-2 mr-2 overflow-hidden relative shadow-2xl">
        
        {/* CENTER PANEL */}
        <div className="flex-1 overflow-y-auto px-4 md:px-8 py-8 border-r border-gray-100 relative min-w-0">
          
          {/* Header */}
          <div className="flex items-center gap-6 mb-8">
             <div className="flex items-center gap-3 bg-[#F4F5F7] px-4 py-2 rounded-full w-full max-w-md">
                <Search size={18} className="text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Cari kreatif atau CEP..." 
                  className="bg-transparent border-none outline-none w-full text-sm placeholder:text-gray-400"
                />
             </div>
             <div className="ml-auto flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-[#F4F5F7] flex items-center justify-center cursor-pointer">
                  <User size={20} className="text-gray-600" />
                </div>
             </div>
          </div>

          <h1 className="text-3xl font-bold mb-8 capitalize">
            {activeTab === 'dashboard' ? 'Dashboard Ringkasan' : activeTab === 'laporan' ? 'Laporan Harian' : `Pipeline: ${activeTab}`}
          </h1>

          {/* TAB CONTENT: DASHBOARD RINGKASAN */}
          {activeTab === 'dashboard' && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#F4F5F7] p-6 rounded-[2rem]">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">Performa Produk</h2>
                  <p className="text-gray-500 text-sm mt-1">Berdasarkan rentang waktu yang dipilih</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-3">
                  <select 
                    value={dateRangeType} 
                    onChange={(e) => setDateRangeType(e.target.value as any)}
                    className="bg-white border-none rounded-xl px-4 py-3 outline-none shadow-sm focus:ring-2 focus:ring-[#cbfb45] font-medium"
                  >
                    <option value="7_days">7 Hari Terakhir</option>
                    <option value="this_month">Bulan Ini</option>
                    <option value="custom">Custom Hari</option>
                  </select>
                  
                  {dateRangeType === 'custom' && (
                    <div className="flex items-center gap-2">
                      <input 
                        type="date" 
                        value={customDateStart} 
                        onChange={e => setCustomDateStart(e.target.value)}
                        className="bg-white border-none rounded-xl px-4 py-3 outline-none shadow-sm focus:ring-2 focus:ring-[#cbfb45] text-sm"
                      />
                      <span className="text-gray-400 font-bold">-</span>
                      <input 
                        type="date" 
                        value={customDateEnd} 
                        onChange={e => setCustomDateEnd(e.target.value)}
                        className="bg-white border-none rounded-xl px-4 py-3 outline-none shadow-sm focus:ring-2 focus:ring-[#cbfb45] text-sm"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-[#F4F5F7] p-6 rounded-[2rem] flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-white text-red-500 rounded-2xl flex items-center justify-center shadow-sm">
                      <TrendingUp size={24} className="rotate-180" />
                    </div>
                    <span className="bg-white text-gray-600 text-xs font-bold px-3 py-1 rounded-full shadow-sm">Total Spend</span>
                  </div>
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">Rp {totalDashboardSpend.toLocaleString('id-ID')}</h3>
                  </div>
                </div>
                
                <div className="bg-[#F4F5F7] p-6 rounded-[2rem] flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-white text-green-500 rounded-2xl flex items-center justify-center shadow-sm">
                      <TrendingUp size={24} />
                    </div>
                    <span className="bg-white text-gray-600 text-xs font-bold px-3 py-1 rounded-full shadow-sm">Total Omset</span>
                  </div>
                  <div>
                    <h3 className="text-3xl font-black tracking-tight text-green-600">Rp {totalDashboardOmset.toLocaleString('id-ID')}</h3>
                  </div>
                </div>
                
                <div className="bg-[#F4F5F7] p-6 rounded-[2rem] flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm ${dashboardProfit >= 0 ? 'text-black' : 'text-red-500'}`}>
                      <Activity size={24} />
                    </div>
                    <span className="bg-white text-gray-600 text-xs font-bold px-3 py-1 rounded-full shadow-sm">Profit / Loss</span>
                  </div>
                  <div>
                    <h3 className={`text-3xl font-black tracking-tight ${dashboardProfit >= 0 ? '' : 'text-red-500'}`}>
                      {dashboardProfit < 0 ? '-' : ''}Rp {Math.abs(dashboardProfit).toLocaleString('id-ID')}
                    </h3>
                  </div>
                </div>
                
                <div className="bg-[#F4F5F7] p-6 rounded-[2rem] flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-white text-purple-500 rounded-2xl flex items-center justify-center shadow-sm">
                      <Trophy size={24} />
                    </div>
                    <span className="bg-white text-gray-600 text-xs font-bold px-3 py-1 rounded-full shadow-sm">ROAS</span>
                  </div>
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">{dashboardROAS.toFixed(2)}x</h3>
                  </div>
                </div>
                
                <div className="bg-[#F4F5F7] p-6 rounded-[2rem] flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-white text-blue-500 rounded-2xl flex items-center justify-center shadow-sm">
                      <CheckCircle2 size={24} />
                    </div>
                    <span className="bg-white text-gray-600 text-xs font-bold px-3 py-1 rounded-full shadow-sm">Total Purchase</span>
                  </div>
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">{totalDashboardPurchase.toLocaleString('id-ID')}</h3>
                  </div>
                </div>
                
                <div className="bg-[#F4F5F7] p-6 rounded-[2rem] flex flex-col justify-between">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-white text-orange-500 rounded-2xl flex items-center justify-center shadow-sm">
                      <Lightbulb size={24} />
                    </div>
                    <span className="bg-white text-gray-600 text-xs font-bold px-3 py-1 rounded-full shadow-sm">CPR (Cost per Result)</span>
                  </div>
                  <div>
                    <h3 className="text-3xl font-black tracking-tight">Rp {dashboardCPR.toLocaleString('id-ID', {maximumFractionDigits: 0})}</h3>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: LAPORAN HARIAN */}
          {activeTab === 'laporan' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* Top Controls */}
              <div className="flex flex-wrap items-end gap-4 bg-[#F4F5F7] p-6 rounded-[2rem]">
                <div className="flex flex-col gap-2 w-48 shrink-0">
                  <label className="text-sm font-semibold text-gray-600 px-2">Tanggal Laporan</label>
                  <input 
                    type="date" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-white border-none rounded-xl px-4 py-3 outline-none shadow-sm focus:ring-2 focus:ring-[#cbfb45]"
                  />
                </div>
                
                <div className="flex flex-col gap-2 flex-1 min-w-[250px]">
                  <label className="text-sm font-semibold text-gray-600 px-2">Input Manual Total Spend & Omset</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      inputMode="numeric"
                      placeholder="Total Spend"
                      value={manualTotalSpend}
                      onChange={(e) => setManualTotalSpend(e.target.value.replace(/\./g, ''))}
                      className="bg-white border-none rounded-xl px-4 py-3 outline-none shadow-sm w-full focus:ring-2 focus:ring-[#cbfb45]"
                    />
                    <input 
                      type="text" 
                      inputMode="numeric"
                      placeholder="Total Omset"
                      value={manualTotalOmset}
                      onChange={(e) => setManualTotalOmset(e.target.value.replace(/\./g, ''))}
                      className="bg-white border-none rounded-xl px-4 py-3 outline-none shadow-sm w-full focus:ring-2 focus:ring-[#cbfb45]"
                    />
                    <button 
                      onClick={handleUpdateTotals}
                      disabled={isSubmitting}
                      className={`bg-[#cbfb45] text-black font-semibold rounded-xl px-6 py-3 transition-colors whitespace-nowrap ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#b8e830]'}`}
                    >
                      {isSubmitting ? 'Menyimpan...' : 'Simpan Total'}
                    </button>
                    <button 
                      onClick={handleDeleteReport}
                      className="bg-red-50 text-red-500 font-semibold rounded-xl px-6 py-3 hover:bg-red-100 transition-colors whitespace-nowrap"
                      title="Hapus Seluruh Laporan Hari Ini"
                    >
                      Hapus Laporan
                    </button>
                  </div>
                </div>
              </div>

              {/* Form Input Breakdown */}
              <div>
                <div className="flex items-center justify-between px-2 mb-4">
                  <h3 className="text-lg font-bold">Breakdown Kreatif Hari Ini</h3>
                  <button 
                    onClick={() => setSelectCreativeModal({isOpen: true, selectedCeps: currentReport.breakdown.map(b => b.creativeId || filteredCreatives.find(c => c.cep === b.cep)?.id).filter(Boolean) as string[]})}
                    className="bg-black text-[#cbfb45] font-semibold rounded-xl px-6 py-3 hover:bg-gray-800 transition-colors flex items-center gap-2 text-sm"
                  >
                    <Plus size={18} /> Pilih Kreatif Tayang
                  </button>
                </div>
              </div>

              {/* Tabel Breakdown */}
              <div className="bg-[#F4F5F7] rounded-[2rem] p-6 overflow-hidden">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 px-2">
                  <h3 className="text-lg font-bold">Data Breakdown Hari Ini</h3>
                  <div className="relative w-full sm:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="Cari CEP atau nominal..." 
                      value={breakdownSearch}
                      onChange={(e) => setBreakdownSearch(e.target.value)}
                      className="w-full sm:w-64 pl-9 pr-4 py-2 rounded-xl bg-white border-none outline-none focus:ring-2 focus:ring-[#cbfb45] text-sm"
                    />
                  </div>
                </div>
                {currentReport.breakdown.length === 0 ? (
                  <div className="text-center py-10 text-gray-400">Belum ada data kreatif hari ini.</div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                    {currentReport.breakdown
                      .filter(item => 
                        item.cep.toLowerCase().includes(breakdownSearch.toLowerCase()) || 
                        item.spend.toString().includes(breakdownSearch) ||
                        item.purchase.toString().includes(breakdownSearch)
                      )
                      .sort((a,b) => a.cep.localeCompare(b.cep)).map((item) => {
                      const linkedCreative = filteredCreatives.find(c => item.creativeId ? c.id === item.creativeId : c.cep === item.cep);
                      
                      return (
                        <div key={item.id} className="bg-white p-2.5 rounded-[20px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col h-full group">
                          <div 
                            className={`relative w-full ${item.jenis === 'Video' ? 'aspect-[9/16]' : 'aspect-[4/5]'} rounded-[16px] bg-gray-100 overflow-hidden mb-3 cursor-pointer`}
                            onClick={() => {
                              if (linkedCreative) setDetailModal({isOpen: true, creative: linkedCreative});
                            }}
                          >
                            {linkedCreative?.imagePreview ? (
                              linkedCreative.jenis === 'Video' ? (
                                <video src={linkedCreative.imagePreview} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" autoPlay loop muted playsInline />
                              ) : (
                                <img src={linkedCreative.imagePreview} alt={item.cep} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              )
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50">
                                <Activity size={24} className="mb-1 opacity-50" />
                                <span className="text-[10px] font-medium">No Preview</span>
                              </div>
                            )}
                            
                            <div className="absolute top-2 left-2 bg-black/30 backdrop-blur-md text-white text-[9px] font-medium px-2 py-1 rounded-full">
                              Breakdown
                            </div>
                            <div className="absolute top-2 right-2 w-6 h-6 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-colors">
                              <ArrowRight size={12} className="-rotate-45" />
                            </div>
                          </div>
                          
                          <div className="px-1 flex justify-between items-center mb-3">
                            <div>
                              <h4 className="font-bold text-base text-gray-900 leading-none">{item.cep}</h4>
                              <span className="text-[10px] text-gray-500 font-medium inline-block mt-1">{item.jenis}</span>
                            </div>
                            <button 
                              onClick={() => handleDeleteBreakdown(item.id)}
                              className="w-7 h-7 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                              title="Hapus Breakdown"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                          
                          <div className="px-1 grid grid-cols-2 gap-2 mb-3">
                            <div className="col-span-2 flex items-end justify-between gap-1">
                              <div>
                                <div className="text-[10px] text-gray-400 mb-0.5 font-medium">Spend</div>
                                <div className="font-bold text-sm bg-gray-50 border border-gray-100 rounded-lg px-2 py-1.5">{formatCurrency(item.spend).replace(/,00$/, '')}</div>
                              </div>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => setEditBreakdownModal({isOpen: true, breakdownId: item.id, spend: item.spend.toString(), purchase: item.purchase.toString(), omset: (item.omset || 0).toString()})}
                                  className="w-8 h-[30px] rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center hover:bg-gray-200 transition-colors shrink-0"
                                  title="Edit Data"
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  onClick={() => setAddSpendModal({isOpen: true, breakdownId: item.id, additionalAmount: ''})}
                                  className="w-8 h-[30px] rounded-lg bg-[#cbfb45] text-black flex items-center justify-center hover:bg-[#b8e830] transition-colors shrink-0"
                                  title="Tambah Spend"
                                >
                                  <Plus size={14} />
                                </button>
                              </div>
                            </div>
                            <div className="col-span-2 grid grid-cols-2 gap-2">
                              <div>
                                <div className="text-[10px] text-gray-400 mb-0.5 font-medium">Purchase</div>
                                <div className="font-bold text-sm bg-gray-50 border border-gray-100 rounded-lg px-2 py-1.5">{item.purchase}</div>
                              </div>
                              <div>
                                <div className="text-[10px] text-gray-400 mb-0.5 font-medium">Omset</div>
                                <div className="font-bold text-sm bg-gray-50 border border-gray-100 rounded-lg px-2 py-1.5">{formatCurrency(item.omset || 0).replace(/,00$/, '')}</div>
                              </div>
                            </div>
                            <div className="col-span-2 grid grid-cols-2 gap-2 pt-1 border-t border-gray-50">
                              <div>
                                <div className="text-[10px] text-gray-400 mb-0.5 font-medium">CPR</div>
                                <div className="font-bold text-[11px] text-[#8bb11c] truncate" title={item.purchase > 0 ? formatCurrency(item.spend / item.purchase) : '-'}>
                                  {item.purchase > 0 ? formatCurrency(item.spend / item.purchase).replace(/,00$/, '') : '-'}
                                </div>
                              </div>
                              <div>
                                <div className="text-[10px] text-gray-400 mb-0.5 font-medium">ROAS</div>
                                <div className="font-bold text-[11px] text-purple-600 truncate">
                                  {item.spend > 0 && item.omset ? (item.omset / item.spend).toFixed(2) + 'x' : '-'}
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => {
                              if (linkedCreative) setDetailModal({isOpen: true, creative: linkedCreative});
                            }}
                            className="w-full mt-auto bg-[#1c1c1e] text-white py-2.5 rounded-[12px] font-semibold text-xs hover:bg-black transition-colors"
                          >
                            Lihat Detail
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB CONTENT: ONGOING */}
          {activeTab === 'ongoing' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="bg-[#F4F5F7] p-6 rounded-[2rem] flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-2 gap-4">
                  <h3 className="font-bold text-lg">Buat Ide Kreatif Baru</h3>
                </div>

                <form onSubmit={handleAddCreative} className="flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                      <input required placeholder="Kode CEP (ex: CEP-100)" value={creativeForm.cep} onChange={e => setCreativeForm({...creativeForm, cep: e.target.value})} className="flex-1 bg-white border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45] shadow-sm"/>
                      <select value={creativeForm.jenis} onChange={e => setCreativeForm({...creativeForm, jenis: e.target.value as JenisKreatif})} className="bg-white border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45] shadow-sm cursor-pointer sm:w-40">
                        <option value="Video">Video</option>
                        <option value="Foto">Foto</option>
                      </select>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-4">
                      <input placeholder="Nama Kampanye (Opsional)" value={creativeForm.namaKampanye || ''} onChange={e => setCreativeForm({...creativeForm, namaKampanye: e.target.value})} className="flex-1 bg-white border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45] shadow-sm"/>
                      <input placeholder="Nama Adset (Opsional)" value={creativeForm.namaAdset || ''} onChange={e => setCreativeForm({...creativeForm, namaAdset: e.target.value})} className="flex-1 bg-white border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45] shadow-sm"/>
                    </div>
                    <textarea required placeholder="Copywriting / Naskah Ide" value={creativeForm.copywriting} onChange={e => setCreativeForm({...creativeForm, copywriting: e.target.value})} className="w-full bg-white border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45] shadow-sm min-h-[120px] resize-none"></textarea>
                    <input placeholder="Link GDrive (Opsional)" value={creativeForm.linkGdrive || ''} onChange={e => setCreativeForm({...creativeForm, linkGdrive: e.target.value})} className="w-full bg-white border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45] shadow-sm" />
                    <button type="submit" disabled={isSubmitting} className={`bg-[#cbfb45] text-black font-semibold rounded-2xl py-4 w-full md:w-auto md:self-end md:px-8 transition-colors ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#b8e830]'}`}>
                      {isSubmitting ? 'Menyimpan...' : 'Simpan Ide Kreatif'}
                    </button>
                  </form>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredCreatives.filter(c => c.status === 'ongoing').map(c => (
                  <div key={c.id} className="bg-white border border-gray-100 p-6 rounded-3xl shadow-sm flex flex-col gap-4 relative overflow-hidden group">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex gap-2 items-center mb-2">
                          <span className="bg-gray-100 text-gray-600 text-xs font-bold px-3 py-1 rounded-full">{c.jenis}</span>
                          <span className="text-[10px] font-semibold text-gray-400">{formatDate(c.createdAt)}</span>
                        </div>
                        <h4 className="font-bold text-xl">{c.cep}</h4>
                        {(c.namaKampanye || c.namaAdset) && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {c.namaKampanye && <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-blue-100">Camp: {c.namaKampanye}</span>}
                            {c.namaAdset && <span className="bg-purple-50 text-purple-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-purple-100">Adset: {c.namaAdset}</span>}
                          </div>
                        )}
                      </div>
                      <button 
                        onClick={() => setDeleteModal({isOpen: true, creativeId: c.id})}
                        className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors opacity-0 group-hover:opacity-100"
                        title="Hapus Ide"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-3 bg-gray-50 p-3 rounded-xl">{c.copywriting}</p>
                    <button onClick={() => moveCreative(c.id, 'ready')} className="mt-auto bg-black text-white w-full py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-800 transition-colors">
                      Pindah ke Ready <ArrowRight size={16}/>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB CONTENT: READY */}
          {activeTab === 'ready' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {filteredCreatives.filter(c => c.status === 'ready').map(c => (
                  <div key={c.id} className="bg-[#F4F5F7] p-6 rounded-3xl shadow-sm flex flex-col gap-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex gap-2 items-center mb-1">
                          <span className="bg-white text-gray-800 shadow-sm text-xs font-bold px-3 py-1 rounded-full">{c.jenis}</span>
                          <span className="text-[10px] font-semibold text-gray-400">{formatDate(c.createdAt)}</span>
                        </div>
                        <h4 className="font-bold text-xl">{c.cep}</h4>
                        {(c.namaKampanye || c.namaAdset) && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {c.namaKampanye && <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-blue-100">Camp: {c.namaKampanye}</span>}
                            {c.namaAdset && <span className="bg-purple-50 text-purple-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-purple-100">Adset: {c.namaAdset}</span>}
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm bg-white p-3 rounded-xl line-clamp-2">{c.copywriting}</p>
                    
                    <div className="flex flex-col gap-2 mt-2">
                      <label className="text-xs font-bold text-gray-500 ml-1">Link Google Drive</label>
                      {readyLink?.id === c.id ? (
                        <div className="flex gap-2">
                          <input 
                            autoFocus
                            placeholder="Paste link gdrive..." 
                            value={readyLink.link} 
                            onChange={(e) => setReadyLink({id: c.id, link: e.target.value})}
                            className="flex-1 bg-white border-none rounded-xl px-4 py-2 text-sm outline-none shadow-sm focus:ring-2 focus:ring-[#cbfb45]"
                          />
                          <button onClick={() => saveReadyLink(c.id)} className="bg-[#cbfb45] text-black px-4 rounded-xl font-semibold text-sm">Simpan</button>
                        </div>
                      ) : (
                        <div 
                          onClick={() => setReadyLink({id: c.id, link: c.linkGdrive || ''})}
                          className="bg-white border-none rounded-xl px-4 py-3 text-sm shadow-sm cursor-text text-gray-700 flex items-center gap-2 hover:ring-2 hover:ring-gray-200"
                        >
                           {c.linkGdrive ? <span className="text-blue-500 truncate">{c.linkGdrive}</span> : <span className="text-gray-400 italic">Klik untuk tambah link...</span>}
                        </div>
                      )}
                    </div>
                    
                    <button 
                      onClick={() => setTestingModal({isOpen: true, creativeId: c.id, namaKampanye: c.namaKampanye || '', namaAdset: c.namaAdset || ''})} 
                      disabled={!c.linkGdrive}
                      className={`mt-4 w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-colors ${c.linkGdrive ? 'bg-[#cbfb45] text-black hover:bg-[#b8e830]' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                    >
                      Mulai Testing Iklan
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB CONTENT: TESTING */}
          {activeTab === 'testing' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="flex gap-2">
                 <button onClick={() => setTestingFilter('All')} className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${testingFilter === 'All' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>Semua</button>
                 <button onClick={() => setTestingFilter('Video')} className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${testingFilter === 'Video' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>Video</button>
                 <button onClick={() => setTestingFilter('Foto')} className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${testingFilter === 'Foto' ? 'bg-black text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}>Gambar</button>
               </div>
               <div className="space-y-8">
                 {Array.from(new Set(filteredCreatives.filter(c => c.status === 'testing').map(c => c.namaKampanye || 'Tanpa Kampanye'))).map(kampanye => (
                   <div key={kampanye}>
                     <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><span className="w-2 h-6 bg-[#cbfb45] rounded-full inline-block"></span> {kampanye}</h3>
                     <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
                      {filteredCreatives.filter(c => c.status === 'testing' && (c.namaKampanye || 'Tanpa Kampanye') === kampanye && (testingFilter === 'All' || c.jenis === testingFilter)).map(c => (
                  <div key={c.id} className="bg-white p-2.5 rounded-[20px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col h-full group">
                    <div className={`relative w-full ${c.jenis === 'Video' ? 'aspect-[9/16]' : 'aspect-[4/5]'} rounded-[16px] bg-gray-100 overflow-hidden mb-3 group`}>
                      {c.imagePreview ? (
                        c.jenis === 'Video' ? (
                          <video src={c.imagePreview} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                        ) : (
                          <img src={c.imagePreview} alt={c.cep} className="w-full h-full object-cover" />
                        )
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-3 bg-gray-50">
                          <input 
                            type="text" 
                            placeholder="Paste Media URL..." 
                            className="w-full text-[10px] p-2 rounded-lg border border-gray-200 bg-white shadow-sm outline-none focus:border-black"
                            onKeyDown={(e) => {
                              if(e.key === 'Enter') saveImagePreview(c.id, e.currentTarget.value)
                            }}
                          />
                          <span className="text-[9px] text-gray-400 mt-1 font-medium text-center">Tekan Enter untuk simpan</span>
                        </div>
                      )}
                      
                      <div className="absolute top-2 left-2 bg-black/30 backdrop-blur-md text-white text-[9px] font-medium px-2 py-1 rounded-full">
                        Testing
                      </div>
                      <button 
                         onClick={() => setDetailModal({isOpen: true, creative: c})}
                         className="absolute top-2 right-2 w-6 h-6 bg-black/30 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-colors"
                      >
                        <ArrowRight size={12} className="-rotate-45" />
                      </button>
                      
                      {c.imagePreview && (
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button 
                            onClick={() => saveImagePreview(c.id, '')}
                            className="text-[10px] bg-white text-black px-3 py-1.5 rounded-full font-bold"
                          >
                            Edit Media
                          </button>
                        </div>
                      )}
                    </div>
                    
                    <div className="px-1 flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-bold text-base text-gray-900 leading-none mb-1">{c.cep}</h4>
                        {(c.namaKampanye || c.namaAdset) && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {c.namaKampanye && <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-blue-100">C: {c.namaKampanye}</span>}
                            {c.namaAdset && <span className="bg-purple-50 text-purple-600 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-purple-100">A: {c.namaAdset}</span>}
                          </div>
                        )}
                        <div className="text-[9px] font-semibold text-gray-400">{formatDate(c.createdAt)}</div>
                      </div>
                      <span className="text-[9px] text-gray-500 font-medium bg-gray-100 px-2 py-0.5 rounded-full">{c.jenis}</span>
                    </div>
                    
                    <button 
                      onClick={() => setDetailModal({isOpen: true, creative: c})}
                      className="w-full bg-[#1c1c1e] text-white py-2.5 rounded-[12px] font-semibold text-xs hover:bg-black transition-colors mt-auto"
                    >
                      Detail
                    </button>
                  </div>
                ))}
              </div>
            </div>
            ))}
            </div>
          </div>
          )}

          {/* TAB CONTENT: WINNING */}
          {activeTab === 'winning' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                {filteredCreatives.filter(c => c.status === 'winning').map(c => (
                  <div key={c.id} onClick={() => setDetailModal({isOpen: true, creative: c})} className="bg-black text-white p-1 rounded-3xl shadow-xl relative overflow-hidden group cursor-pointer hover:scale-[1.01] transition-transform duration-300">
                     {/* Decorative gradient border effect */}
                     <div className="absolute inset-0 bg-gradient-to-br from-[#cbfb45] to-black opacity-20"></div>
                     
                     <div className="bg-[#111111] h-full rounded-[1.4rem] p-6 relative z-10 flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                           <div>
                              <div className="flex items-center gap-3 mb-1">
                                 <h4 className="font-bold text-2xl text-[#cbfb45]">{c.cep}</h4>
                                 {(c.namaKampanye || c.namaAdset) && (
                                   <div className="flex gap-2 mt-2 flex-wrap">
                                     {c.namaKampanye && <span className="bg-blue-500/20 text-blue-300 text-xs font-bold px-2 py-1 rounded-md border border-blue-500/30">Camp: {c.namaKampanye}</span>}
                                     {c.namaAdset && <span className="bg-purple-500/20 text-purple-300 text-xs font-bold px-2 py-1 rounded-md border border-purple-500/30">Adset: {c.namaAdset}</span>}
                                   </div>
                                 )}
                                 <span className="bg-white/10 text-white text-xs font-bold px-3 py-1 rounded-full">{c.jenis}</span>
                              </div>
                              <div className="flex items-center gap-3 text-xs text-gray-400 mt-2">
                                <span>Dibuat: {formatDate(c.createdAt)}</span>
                                <span>•</span>
                                <span>Periode: {c.dataWinning?.periode}</span>
                                {c.dataWinning?.postId && (
                                  <>
                                    <span>•</span>
                                    <span className="bg-[#cbfb45]/20 text-[#cbfb45] px-2 py-0.5 rounded text-[10px] font-bold">Post ID: {c.dataWinning.postId}</span>
                                  </>
                                )}
                              </div>
                           </div>
                           <Trophy className="text-[#cbfb45] shrink-0" size={32}/>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 mb-6 bg-white/5 p-4 rounded-2xl">
                           <div>
                              <div className="text-xs text-gray-400 mb-1">Purchase</div>
                              <div className="font-bold text-xl">{c.dataWinning?.purchase}</div>
                           </div>
                           <div>
                              <div className="text-xs text-gray-400 mb-1">CPR</div>
                              <div className="font-bold text-xl text-[#cbfb45]">{formatCurrency(c.dataWinning?.cpr || 0)}</div>
                           </div>
                           <div className="min-w-0">
                              <div className="text-xs text-gray-400 mb-1">Total Spend</div>
                              <div className="font-bold text-xl truncate" title={formatCurrency(c.dataWinning?.spend || 0)}>{formatCurrency(c.dataWinning?.spend || 0)}</div>
                           </div>
                        </div>

                        <div className="mt-auto pt-4 border-t border-white/10">
                           <div className="text-xs text-gray-400 mb-2 font-semibold">Copywriting Hook</div>
                           <p className="text-sm text-gray-300 line-clamp-2">{c.copywriting}</p>
                        </div>
                     </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB CONTENT: GAGAL */}
          {activeTab === 'gagal' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCreatives.filter(c => c.status === 'gagal').map(c => (
                  <div key={c.id} className="bg-white p-3 rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex flex-col h-full opacity-80 hover:opacity-100 transition-opacity">
                    <div className={`relative w-full ${c.jenis === 'Video' ? 'aspect-[9/16]' : 'aspect-[4/5]'} rounded-[20px] bg-gray-100 overflow-hidden mb-4 group`}>
                      {c.imagePreview ? (
                        c.jenis === 'Video' ? (
                          <video src={c.imagePreview} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                        ) : (
                          <img src={c.imagePreview} alt={c.cep} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                        )
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gray-50">
                          <XCircle size={32} className="text-gray-300 mb-2" />
                          <span className="text-[10px] text-gray-400 mt-2 font-medium">No Preview</span>
                        </div>
                      )}
                      
                      <div className="absolute top-3 left-3 bg-red-500/90 text-white text-[10px] font-bold px-3 py-1.5 rounded-full">
                        GAGAL
                      </div>
                    </div>
                    
                    <div className="px-2 flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-bold text-xl text-gray-900 leading-none line-through decoration-red-500/50 mb-1">{c.cep}</h4>
                        {(c.namaKampanye || c.namaAdset) && (
                          <div className="flex gap-1 mt-1 flex-wrap">
                            {c.namaKampanye && <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-gray-200">{c.namaKampanye}</span>}
                            {c.namaAdset && <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-gray-200">{c.namaAdset}</span>}
                          </div>
                        )}
                        <div className="text-[10px] font-semibold text-gray-400">{formatDate(c.createdAt)}</div>
                      </div>
                      <span className="text-xs text-gray-500 font-medium bg-gray-100 px-2 py-1 rounded-full">{c.jenis}</span>
                    </div>

                    <div className="flex gap-2 mt-auto">
                      <button 
                        onClick={() => moveCreative(c.id, 'ongoing')}
                        className="flex-1 bg-[#F4F5F7] text-gray-600 py-3 rounded-[16px] font-semibold text-sm hover:bg-gray-200 transition-colors"
                      >
                        Reset & Ulangi
                      </button>
                      <button 
                        onClick={() => setDeleteModal({isOpen: true, creativeId: c.id})}
                        className="w-12 shrink-0 bg-red-50 text-red-500 rounded-[16px] flex items-center justify-center hover:bg-red-100 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* RIGHT PANEL (Stats) */}
        <div className="w-[320px] bg-white p-8 overflow-y-auto hidden lg:flex flex-col relative z-20 shrink-0">
           
           <div className="mb-10">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-sm font-semibold text-gray-500">Total Spend Hari Ini</h3>
                {activeTab === 'laporan' && (
                  <button 
                    onClick={() => setEditDailyTotalModal({isOpen: true, spend: manualTotalSpend, omset: manualTotalOmset})}
                    className="text-gray-400 hover:text-black transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                )}
              </div>
              <div className="text-4xl font-black tracking-tight mb-2 truncate text-red-500">
                 {formatCurrency(displayTotalSpend).replace(/,00$/, '')}
              </div>
              
              <div className="flex items-center justify-between mt-6 mb-2">
                <h3 className="text-sm font-semibold text-gray-500">Total Omset</h3>
                {activeTab === 'laporan' && (
                  <button 
                    onClick={() => setEditDailyTotalModal({isOpen: true, spend: manualTotalSpend, omset: manualTotalOmset})}
                    className="text-gray-400 hover:text-black transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                )}
              </div>
              <div className="text-4xl font-black tracking-tight mb-2 truncate text-green-500">
                 {formatCurrency(displayTotalOmset).replace(/,00$/, '')}
              </div>
              
              <h3 className="text-sm font-semibold text-gray-500 mt-6 mb-2">Profit Bersih</h3>
              <div className={`text-4xl font-black tracking-tight mb-2 truncate ${profit >= 0 ? 'text-[#cbfb45] bg-black' : 'text-white bg-red-500'} px-4 py-2 rounded-2xl w-fit`}>
                 {formatCurrency(profit).replace(/,00$/, '')}
              </div>

              <div className="flex items-center gap-2 text-sm font-bold text-[#6a8707] bg-[#cbfb45]/20 w-fit px-3 py-1 rounded-full mt-6">
                 {totalPurchase} Total Konversi
              </div>
           </div>

           <div className="mb-8">
              <h4 className="text-sm font-bold text-gray-800 mb-4 flex items-center justify-between">
                 <span>Statistik Harian</span>
                 <span className="text-[#cbfb45] bg-black text-xs px-2 py-1 rounded-lg">Realtime</span>
              </h4>
              <div className="space-y-4">
                 <div className="flex justify-between items-center bg-[#F4F5F7] p-4 rounded-2xl">
                    <div className="text-sm text-gray-600 font-medium">Cost per Result (CPR)</div>
                    <div className="font-bold">{cprHarian > 0 ? formatCurrency(cprHarian) : '-'}</div>
                 </div>
                 <div className="flex justify-between items-center bg-[#F4F5F7] p-4 rounded-2xl">
                    <div className="text-sm text-gray-600 font-medium">Total Kreatif Aktif</div>
                    <div className="font-bold">{currentReport.breakdown.length}</div>
                 </div>
              </div>
           </div>

           <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                 <h4 className="text-sm font-bold text-gray-800">Pipeline Aktif (Testing)</h4>
                 <div className="w-2 h-2 rounded-full bg-[#cbfb45] animate-pulse"></div>
              </div>
              <div className="space-y-3">
                 {filteredCreatives.filter(c => c.status === 'testing').slice(0, 5).map(c => (
                    <div key={c.id} className="flex items-center gap-3 p-3 rounded-2xl hover:bg-[#F4F5F7] transition-colors cursor-pointer border border-transparent hover:border-gray-100">
                       <div className="w-10 h-10 rounded-full bg-black text-[#cbfb45] flex items-center justify-center shrink-0">
                          <Activity size={16}/>
                       </div>
                       <div className="flex-1 min-w-0">
                          <div className="font-bold text-sm truncate">{c.cep}</div>
                          <div className="text-xs text-gray-500 truncate">{c.jenis}</div>
                       </div>
                    </div>
                 ))}
                 {filteredCreatives.filter(c => c.status === 'testing').length === 0 && (
                    <div className="text-xs text-gray-400 text-center py-6 bg-[#F4F5F7] rounded-2xl border border-dashed border-gray-200">
                       Belum ada kreatif di testing.
                    </div>
                 )}
              </div>
           </div>

        </div>

      </div>

      {/* MODAL SELECT CREATIVES */}
      {selectCreativeModal.isOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 sm:p-6">
            <div className="bg-white rounded-[2rem] p-6 sm:p-10 max-w-[95vw] sm:max-w-7xl w-full h-[95vh] shadow-2xl relative animate-in zoom-in-95 duration-200 flex flex-col">
               <div className="flex justify-between items-center mb-6">
                 <div>
                   <h2 className="text-2xl font-bold">Pilih Kreatif Tayang</h2>
                   <p className="text-sm text-gray-500 mt-1">Pilih beberapa kreatif yang sedang tayang (Testing / Winning / Ready) untuk direkam di Laporan Hari Ini.</p>
                 </div>
                 <button onClick={() => setSelectCreativeModal({isOpen: false, selectedCeps: []})} className="text-gray-400 hover:text-black shrink-0">
                    <X size={24}/>
                 </button>
               </div>
               
               <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                 {filteredCreatives.filter(c => ['testing', 'winning', 'ready'].includes(c.status)).map(c => {
                   const isSelected = selectCreativeModal.selectedCeps.includes(c.id);
                   return (
                     <div 
                       key={c.id} 
                       onClick={() => handleSelectCreativeToggle(c.id)}
                       className={`relative p-3 rounded-[1.5rem] border-2 cursor-pointer transition-all flex flex-col h-full ${isSelected ? 'border-[#cbfb45] bg-[#cbfb45]/5' : 'border-gray-100 bg-white hover:border-gray-200'}`}
                     >
                        <div className={`absolute top-5 left-5 z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center bg-white ${isSelected ? 'border-[#cbfb45] bg-[#cbfb45] text-black' : 'border-gray-300'}`}>
                          {isSelected && <CheckCircle2 size={16} />}
                        </div>
                        <div className={`relative w-full ${c.jenis === 'Video' ? 'aspect-[9/16]' : 'aspect-[4/5]'} rounded-xl bg-gray-100 overflow-hidden mb-3`}>
                          {c.imagePreview ? (
                            c.jenis === 'Video' ? (
                              <video src={c.imagePreview} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                            ) : (
                              <img src={c.imagePreview} alt={c.cep} className="w-full h-full object-cover" />
                            )
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-50">
                              <Activity size={32} className="opacity-50" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between px-1 mb-2">
                          <div className="font-bold text-lg leading-tight mb-2">{c.cep}</div>
                          <div className="flex flex-wrap gap-2 items-center">
                            <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-md uppercase">{c.status}</span>
                            <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-md uppercase">{c.jenis}</span>
                          </div>
                        </div>
                     </div>
                   );
                 })}
                 {filteredCreatives.filter(c => ['testing', 'winning', 'ready'].includes(c.status)).length === 0 && (
                   <div className="col-span-full py-12 text-center text-gray-500">
                     Tidak ada kreatif yang berstatus Testing, Winning, atau Ready.
                   </div>
                 )}
               </div>

               <div className="pt-6 mt-4 border-t flex justify-end gap-3">
                 <button onClick={() => setSelectCreativeModal({isOpen: false, selectedCeps: []})} className="px-6 py-3 rounded-xl font-bold text-gray-500 hover:bg-gray-100 transition-colors">
                   Batal
                 </button>
                 <button 
                   onClick={handleAddSelectedCreatives}
                   className="px-6 py-3 rounded-xl font-bold bg-black text-[#cbfb45] hover:bg-gray-800 transition-colors"
                 >
                   Tambahkan ({selectCreativeModal.selectedCeps.length}) Kreatif
                 </button>
               </div>
            </div>
         </div>
      )}

      {/* MODAL WINNING */}
      {winningModal.isOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
               <button onClick={() => setWinningModal({isOpen: false, creativeId: null})} className="absolute top-6 right-6 text-gray-400 hover:text-black">
                  <X size={24}/>
               </button>
               <div className="w-12 h-12 bg-[#cbfb45] rounded-full flex items-center justify-center mb-6">
                  <Trophy size={24} className="text-black"/>
               </div>
               <h2 className="text-2xl font-bold mb-2">
                 {filteredCreatives.find(c => c.id === winningModal.creativeId)?.status === 'winning' ? 'Edit Data Winning' : 'Tandai Sebagai Winning'}
               </h2>
               <p className="text-sm text-gray-600 mb-6">Masukkan data hasil akhir testing untuk merekam performa kreatif ini.</p>
               
               <form onSubmit={submitWinning} className="space-y-4">
                  <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Total Purchase</label>
                     <input required type="text" inputMode="numeric" value={winningForm.purchase} onChange={e => setWinningForm({...winningForm, purchase: e.target.value.replace(/\./g, '')})} className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"/>
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">CPR (Cost per Result)</label>
                     <input required type="text" inputMode="numeric" value={winningForm.cpr} onChange={e => setWinningForm({...winningForm, cpr: e.target.value.replace(/\./g, '')})} className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"/>
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Total Spend</label>
                     <input required type="text" inputMode="numeric" value={winningForm.spend} onChange={e => setWinningForm({...winningForm, spend: e.target.value.replace(/\./g, '')})} className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"/>
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Periode Testing (Contoh: 1-7 Agustus)</label>
                     <input required type="text" value={winningForm.periode} onChange={e => setWinningForm({...winningForm, periode: e.target.value})} className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"/>
                  </div>
                  <div>
                     <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Post ID (Wajib)</label>
                     <input required type="text" value={winningForm.postId} onChange={e => setWinningForm({...winningForm, postId: e.target.value})} className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]" placeholder="Masukkan Post ID Ads..."/>
                  </div>
                  
                  <div className="pt-4">
                     <button type="submit" disabled={isSubmitting} className={`w-full bg-black text-[#cbfb45] font-bold rounded-2xl py-4 transition-colors text-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800'}`}>
                        {isSubmitting ? 'Menyimpan...' : 'Simpan Data Winning'}
                     </button>
                  </div>
               </form>
            </div>
         </div>
      )}

      {/* MODAL DETAIL */}
      {detailModal.isOpen && detailModal.creative && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-2xl w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setDetailModal({isOpen: false, creative: null})} className="absolute top-6 right-6 text-gray-400 hover:text-black">
              <X size={24}/>
            </button>
            
            <div className="flex flex-col sm:flex-row gap-6 mb-6">
              <div className={`w-full sm:w-1/3 ${detailModal.creative.jenis === 'Video' ? 'aspect-[9/16]' : 'aspect-[4/5]'} rounded-2xl bg-[#F4F5F7] overflow-hidden shrink-0`}>
                {detailModal.creative.imagePreview ? (
                  detailModal.creative.jenis === 'Video' ? (
                    <video src={detailModal.creative.imagePreview} className="w-full h-full object-cover" autoPlay loop muted playsInline controls />
                  ) : (
                    <img src={detailModal.creative.imagePreview} className="w-full h-full object-cover" />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Activity size={32}/>
                  </div>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-center">
                 <h2 className="text-3xl font-bold">{detailModal.creative.cep}</h2>
                 <span className={`text-xs font-bold px-3 py-1 rounded-full w-fit mt-3 uppercase ${
                   detailModal.creative.status === 'winning' ? 'bg-[#cbfb45]/20 text-[#6a8707]' :
                   detailModal.creative.status === 'testing' ? 'bg-blue-100 text-blue-600' :
                   'bg-gray-100 text-gray-600'
                 }`}>
                   {detailModal.creative.status}
                 </span>
                 <div className="text-xs text-gray-500 mt-4">
                   Dibuat: {new Date(detailModal.creative.createdAt).toLocaleDateString('id-ID')}
                 </div>
              </div>
            </div>
            
            <div className="space-y-4 mb-8">
               <div className="bg-[#F4F5F7] p-4 rounded-2xl">
                  <div className="text-xs font-bold text-gray-500 mb-1">Copywriting</div>
                  <p className="text-sm text-gray-800">{detailModal.creative.copywriting}</p>
               </div>
               
               <div className="flex gap-4">
                  <div className="bg-[#F4F5F7] p-4 rounded-2xl flex-1 min-w-0">
                     <div className="text-xs font-bold text-gray-500 mb-1">Link GDrive</div>
                     {detailModal.creative.linkGdrive ? (
                       <a href={detailModal.creative.linkGdrive} target="_blank" rel="noreferrer" className="text-sm text-blue-600 hover:underline truncate block">
                         {detailModal.creative.linkGdrive}
                       </a>
                     ) : (
                       <span className="text-sm text-gray-500">-</span>
                     )}
                  </div>
                  <div className="bg-[#F4F5F7] p-4 rounded-2xl flex-1">
                     <div className="text-xs font-bold text-gray-500 mb-1">Total Spend Hari Ini</div>
                     <div className="text-lg font-bold text-black">
                       {formatCurrency(getCreativeSpendToday(detailModal.creative.cep))}
                     </div>
                  </div>
               </div>

               {detailModal.creative.status === 'winning' && detailModal.creative.dataWinning && (
                 <div className="bg-[#cbfb45]/10 border border-[#cbfb45]/30 p-4 rounded-2xl relative group">
                    <div className="flex justify-between items-center mb-3">
                       <div className="text-xs font-bold text-[#6a8707]">Data Winning</div>
                       <button 
                         onClick={() => {
                           setWinningModal({isOpen: true, creativeId: detailModal.creative!.id});
                           setWinningForm({
                             purchase: detailModal.creative!.dataWinning!.purchase.toString(),
                             cpr: detailModal.creative!.dataWinning!.cpr.toString(),
                             spend: detailModal.creative!.dataWinning!.spend.toString(),
                             periode: detailModal.creative!.dataWinning!.periode,
                             postId: detailModal.creative!.dataWinning!.postId || ''
                           });
                           setDetailModal({isOpen: false, creative: null});
                         }}
                         className="text-[#6a8707] hover:bg-[#cbfb45]/20 p-1.5 rounded-lg transition-colors"
                         title="Edit Data Winning"
                       >
                         <Pencil size={14} />
                       </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                       <div>
                          <div className="text-[10px] text-gray-500 uppercase tracking-wider">Purchase</div>
                          <div className="font-bold">{detailModal.creative.dataWinning.purchase}</div>
                       </div>
                       <div>
                          <div className="text-[10px] text-gray-500 uppercase tracking-wider">CPR</div>
                          <div className="font-bold text-[#6a8707]">{formatCurrency(detailModal.creative.dataWinning.cpr)}</div>
                       </div>
                       <div>
                          <div className="text-[10px] text-gray-500 uppercase tracking-wider">Total Spend</div>
                          <div className="font-bold">{formatCurrency(detailModal.creative.dataWinning.spend)}</div>
                       </div>
                       <div>
                          <div className="text-[10px] text-gray-500 uppercase tracking-wider">Post ID</div>
                          <div className="font-bold text-gray-800">{detailModal.creative.dataWinning.postId || '-'}</div>
                       </div>
                    </div>
                 </div>
               )}
            </div>
            
            {detailModal.creative.status === 'testing' && (
              <div className="flex gap-3">
                 <button 
                   onClick={() => {
                     setWinningModal({isOpen: true, creativeId: detailModal.creative!.id});
                     setDetailModal({isOpen: false, creative: null});
                   }} 
                   className="flex-1 bg-black text-[#cbfb45] py-4 rounded-2xl font-bold hover:bg-gray-800 transition-colors"
                 >
                   Tandai Winning
                 </button>
                 <button 
                   onClick={() => {
                     moveCreative(detailModal.creative!.id, 'gagal');
                     setDetailModal({isOpen: false, creative: null});
                   }} 
                   className="flex-1 bg-gray-200 text-gray-600 py-4 rounded-2xl font-bold hover:bg-gray-300 transition-colors"
                 >
                   Gagal / Off
                 </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL TAMBAH PRODUK */}
      {addProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setAddProductModalOpen(false)} className="absolute top-6 right-6 text-gray-400 hover:text-black">
              <X size={24}/>
            </button>
            <h2 className="text-2xl font-bold mb-6">Tambah Produk Baru</h2>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Nama Produk</label>
                <input 
                  required 
                  autoFocus
                  type="text" 
                  value={newProductName} 
                  onChange={e => setNewProductName(e.target.value)} 
                  className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                  placeholder="Masukkan nama produk..."
                />
              </div>
              <div className="pt-4">
                <button type="submit" disabled={isSubmitting} className={`w-full bg-black text-[#cbfb45] font-bold rounded-2xl py-4 transition-colors text-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800'}`}>
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH SPEND */}
      {addSpendModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setAddSpendModal({isOpen: false, breakdownId: null, additionalAmount: ''})} className="absolute top-6 right-6 text-gray-400 hover:text-black">
              <X size={24}/>
            </button>
            <h2 className="text-2xl font-bold mb-6">Tambah Jumlah Spend</h2>
            <form onSubmit={handleAddSpendSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Tambahan Spend Baru</label>
                <input 
                  required 
                  autoFocus
                  type="text" 
                  inputMode="numeric"
                  value={addSpendModal.additionalAmount} 
                  onChange={e => setAddSpendModal({...addSpendModal, additionalAmount: e.target.value.replace(/\./g, '')})} 
                  className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                  placeholder="Contoh: 50000"
                />
                <p className="text-xs text-gray-500 mt-2 ml-1">
                  Jumlah ini akan ditambahkan ke spend yang sudah ada.
                </p>
              </div>
              <div className="pt-4">
                <button type="submit" disabled={isSubmitting} className={`w-full bg-black text-[#cbfb45] font-bold rounded-2xl py-4 transition-colors text-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-gray-800'}`}>
                  {isSubmitting ? 'Menambahkan...' : 'Tambahkan Spend'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT DAILY TOTAL */}
      {editDailyTotalModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setEditDailyTotalModal({isOpen: false, spend: '', omset: ''})} className="absolute top-6 right-6 text-gray-400 hover:text-black">
              <X size={24}/>
            </button>
            <h2 className="text-2xl font-bold mb-6">Edit Total Harian</h2>
            <form onSubmit={handleEditDailyTotalSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Total Spend Hari Ini</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={editDailyTotalModal.spend} 
                  onChange={e => setEditDailyTotalModal({...editDailyTotalModal, spend: e.target.value.replace(/\./g, '')})} 
                  className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Total Omset</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={editDailyTotalModal.omset} 
                  onChange={e => setEditDailyTotalModal({...editDailyTotalModal, omset: e.target.value.replace(/\./g, '')})} 
                  className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                  placeholder="0"
                />
              </div>
              <div className="pt-4">
                <button type="submit" disabled={isSubmitting} className={`w-full bg-[#cbfb45] text-black font-bold rounded-2xl py-4 transition-colors text-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#b8e830]'}`}>
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL EDIT BREAKDOWN */}
      {editBreakdownModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setEditBreakdownModal({isOpen: false, breakdownId: null, spend: '', purchase: '', omset: ''})} className="absolute top-6 right-6 text-gray-400 hover:text-black">
              <X size={24}/>
            </button>
            <h2 className="text-2xl font-bold mb-6">Edit Data Kreatif</h2>
            <form onSubmit={handleEditBreakdownSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Total Spend</label>
                <input 
                  type="text" 
                  inputMode="numeric"
                  value={editBreakdownModal.spend} 
                  onChange={e => setEditBreakdownModal({...editBreakdownModal, spend: e.target.value.replace(/\./g, '')})} 
                  className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                  placeholder="0"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Purchase</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={editBreakdownModal.purchase} 
                    onChange={e => setEditBreakdownModal({...editBreakdownModal, purchase: e.target.value.replace(/\./g, '')})} 
                    className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Omset</label>
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={editBreakdownModal.omset} 
                    onChange={e => setEditBreakdownModal({...editBreakdownModal, omset: e.target.value.replace(/\./g, '')})} 
                    className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                    placeholder="0"
                  />
                </div>
              </div>
              <div className="pt-4">
                <button type="submit" disabled={isSubmitting} className={`w-full bg-[#cbfb45] text-black font-bold rounded-2xl py-4 transition-colors text-lg ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#b8e830]'}`}>
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TESTING (TAYANG IKLAN) */}
      {testingModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button onClick={() => setTestingModal({isOpen: false, creativeId: null, namaKampanye: '', namaAdset: ''})} className="absolute top-6 right-6 text-gray-400 hover:text-black">
              <X size={24}/>
            </button>
            <h2 className="text-2xl font-bold mb-6">Mulai Testing Iklan</h2>
            <form onSubmit={handleStartTesting} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Nama Kampanye</label>
                <input 
                  required 
                  autoFocus
                  type="text" 
                  value={testingModal.namaKampanye} 
                  onChange={e => setTestingModal({...testingModal, namaKampanye: e.target.value})} 
                  className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                  placeholder="Contoh: Promo Agustus 2026"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1 ml-1">Nama Adset (Opsional)</label>
                <input 
                  type="text" 
                  value={testingModal.namaAdset} 
                  onChange={e => setTestingModal({...testingModal, namaAdset: e.target.value})} 
                  className="w-full bg-[#F4F5F7] border-none rounded-2xl px-5 py-4 outline-none focus:ring-2 focus:ring-[#cbfb45]"
                  placeholder="Contoh: Audience 1 - Broad"
                />
              </div>
              <div className="pt-4">
                <button type="submit" disabled={!testingModal.namaKampanye} className={`w-full bg-[#cbfb45] text-black font-bold rounded-2xl py-4 transition-colors text-lg ${!testingModal.namaKampanye ? 'opacity-70 cursor-not-allowed' : 'hover:bg-[#b8e830]'}`}>
                  Tayangkan Iklan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2rem] p-8 max-w-sm w-full shadow-2xl relative animate-in zoom-in-95 duration-200 text-center">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Hapus Ide Kreatif?</h2>
            <p className="text-gray-600 mb-6">Tindakan ini tidak dapat dibatalkan. Ide kreatif akan dihapus secara permanen dari sistem.</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setDeleteModal({isOpen: false, creativeId: null})} 
                className="flex-1 bg-gray-100 text-gray-700 font-bold rounded-xl py-3 hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={deleteCreative} 
                className="flex-1 bg-red-500 text-white font-bold rounded-xl py-3 hover:bg-red-600 transition-colors"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
