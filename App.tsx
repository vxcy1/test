
import React, { useState, useEffect } from 'react';
import { ViewState, ItemReport, ItemType, AppTheme, ItemCategory, ItemStatus, Language, ItemCategoryEn, AdminConfig } from './types';
import Button from './components/Button';
import ReportForm from './components/ReportForm';
import { syncReportsToGoogleSheet, fetchReportsFromSheet, GOOGLE_APPS_SCRIPT_CODE } from './services/sheetService';

const ADMIN_PASSWORD = "1";

const THEMES: Record<AppTheme, { primary: string; secondary: string; accent: string; bg: string; name: string }> = {
  indigo: { primary: '#6366f1', secondary: '#10b981', accent: '#f43f5e', bg: '#fcfcfd', name: 'Royal Indigo' },
  emerald: { primary: '#059669', secondary: '#3b82f6', accent: '#f59e0b', bg: '#fcfcfd', name: 'Forest Emerald' },
  rose: { primary: '#e11d48', secondary: '#7c3aed', accent: '#0891b2', bg: '#fcfcfd', name: 'Velvet Rose' },
  amber: { primary: '#d97706', secondary: '#dc2626', accent: '#059669', bg: '#fcfcfd', name: 'Golden Amber' },
  violet: { primary: '#7c3aed', secondary: '#db2777', accent: '#0284c7', bg: '#fcfcfd', name: 'Mystic Violet' },
};

const UI_TEXT = {
  th: {
    dashboard: 'หน้าแรก',
    explore: 'ฐานข้อมูลกลาง',
    help: 'ช่วยเหลือ',
    settings: 'ศูนย์การตั้งค่าและ Deploy',
    staffLogin: 'เจ้าหน้าที่',
    staffAccess: 'เจ้าหน้าที่เข้าสู่ระบบ',
    logout: 'ออกจากระบบ',
    heroTitle: 'ตามหาของที่หาย. คืนสิ่งที่พบ.',
    reportLost: 'แจ้งของหาย',
    reportFound: 'แจ้งพบของ',
    lostItems: 'รายการของหาย',
    foundItems: 'รายการพบของ',
    returned: 'ส่งคืนสำเร็จ',
    totalReports: 'รายการทั้งหมด',
    quickSearch: 'ค้นหาด่วน',
    quickSearchPlaceholder: 'ค้นหากุญแจ, กระเป๋า, มือถือ...',
    search: 'ค้นหา',
    recentUpdates: 'รายการล่าสุด',
    exploreAll: 'ดูฐานข้อมูลทั้งหมด',
    noImage: 'ไม่มีรูปภาพ',
    exploreDatabase: 'ระบบจัดการฐานข้อมูล',
    exploreDesc: 'ตรวจสอบและจัดการข้อมูลสิ่งของทั้งหมดในระบบ (Official Database)',
    searchAll: 'ค้นหาตามชื่อ หรือรายละเอียด...',
    allCategories: 'ทุกหมวดหมู่',
    allStatus: 'ทุกสถานะ',
    statusActive: 'ยังไม่ส่งคืน',
    statusRecovered: 'ส่งคืนแล้ว',
    location: 'สถานที่',
    contact: 'ติดต่อ',
    markRecovered: 'ทำเครื่องหมายว่าส่งคืนแล้ว',
    deleteBtn: 'ลบข้อมูลถาวร',
    staffLoginTitle: 'เข้าสู่ระบบเจ้าหน้าที่',
    accessKey: 'รหัสเข้าถึงระบบ',
    invalidPass: 'รหัสผ่านไม่ถูกต้อง',
    uiPalette: 'โทนสีของแอป',
    language: 'ภาษา (Language)',
    savedReport: 'บันทึกข้อมูลเรียบร้อยแล้ว',
    updatedStatus: 'อัปเดตสถานะฐานข้อมูลเรียบร้อย',
    deletedReport: 'ลบข้อมูลออกจากระบบแล้ว',
    confirmDelete: 'ยืนยันการลบรายการนี้ใช่หรือไม่? ข้อมูลจะหายไปจากฐานข้อมูลถาวร',
    trusted: '✨ Official Retrieval Database',
    subtitle: 'Internal System of Record',
    locationPrefix: 'พิกัด',
    myPosts: 'รายการของฉัน',
    exportCsv: 'ดาวน์โหลดรายงาน (CSV)',
    dbStatus: 'สถานะฐานข้อมูล',
    dbConnected: 'เชื่อมต่อฐานข้อมูลภายในแล้ว',
    dbTotal: 'จำนวนข้อมูลปัจจุบัน',
    sheetTitle: 'Deployment Center (Google Sheets)',
    sheetSyncLabel: 'ซิงค์ข้อมูลอัตโนมัติ (Auto-Sync)',
    sheetSaveBtn: 'บันทึก URL',
    sheetSyncNowBtn: 'ส่งข้อมูลขึ้น Cloud',
    sheetPullBtn: 'ดึงข้อมูลเก่าจาก Cloud',
    sheetSyncingBtn: 'กำลังประมวลผล...',
    sheetSyncSuccess: 'ซิงค์ข้อมูลสำเร็จ!',
    sheetSyncError: 'เชื่อมต่อล้มเหลว ตรวจสอบ URL และสิทธิ์ "Anyone"',
    sheetConfigSaved: 'บันทึก URL เรียบร้อยแล้ว',
    sheetGuideTitle: 'คู่มือการ Deploy ฐานข้อมูล',
    sheetScriptLabel: 'Web App URL (ลงท้ายด้วย /exec)',
    copyCodeBtn: 'คัดลอก Code สำหรับ Apps Script',
    testLinkBtn: 'ตรวจสอบการเชื่อมต่อ',
    codeCopied: 'คัดลอกลง Clipboard แล้ว!',
    cloudLoaded: 'กู้คืนข้อมูลจาก Cloud สำเร็จ',
    deployStep1: '1. สร้าง Google Sheets ใหม่และไปที่ Extensions > Apps Script',
    deployStep2: '2. วางโค้ดที่คัดลอกจากปุ่มด้านล่าง และกด Save',
    deployStep3: '3. กด Deploy > New Deployment > เลือก Web App',
    deployStep4: '4. ตั้งค่า Who has access เป็น "Anyone" (สำคัญมาก)',
    deployStep5: '5. คัดลอก Web App URL มาใส่ในช่องด้านล่างนี้',
  },
  en: {
    dashboard: 'Dashboard',
    explore: 'Central Database',
    help: 'Help',
    settings: 'Deployment Center',
    staffLogin: 'Staff',
    staffAccess: 'Staff Login',
    logout: 'Logout',
    heroTitle: 'Find what you Lost. Return what you Found.',
    reportLost: 'Report Lost',
    reportFound: 'Report Found',
    lostItems: 'Lost Items',
    foundItems: 'Found Items',
    returned: 'Returned',
    totalReports: 'Total Records',
    quickSearch: 'Quick Search',
    quickSearchPlaceholder: 'Search for keys, bags, phones...',
    search: 'Search',
    recentUpdates: 'Recent Records',
    exploreAll: 'Explore Database',
    noImage: 'No Image',
    exploreDatabase: 'Database Management',
    exploreDesc: 'Manage all system records in the official database',
    searchAll: 'Search items...',
    allCategories: 'All Categories',
    allStatus: 'All Status',
    statusActive: 'Active',
    statusRecovered: 'Recovered',
    location: 'Location',
    contact: 'Contact',
    markRecovered: 'Mark as Recovered',
    deleteBtn: 'Permanent Delete',
    staffLoginTitle: 'Staff Access',
    accessKey: 'System Access Key',
    invalidPass: 'Invalid Key',
    uiPalette: 'UI Palette',
    language: 'Language',
    savedReport: 'Data saved to database',
    updatedStatus: 'Database status updated',
    deletedReport: 'Data removed from system',
    confirmDelete: 'Are you sure you want to permanently delete this record?',
    trusted: '✨ Official Retrieval Database',
    subtitle: 'Internal System of Record',
    locationPrefix: 'Coords',
    myPosts: 'My Records',
    exportCsv: 'Export Database (CSV)',
    dbStatus: 'Database Status',
    dbConnected: 'Connected to Local Database',
    dbTotal: 'Total System Records',
    sheetTitle: 'Deployment Center (Google Sheets)',
    sheetSyncLabel: 'Auto-Sync to Cloud',
    sheetSaveBtn: 'Save URL',
    sheetSyncNowBtn: 'Push to Cloud',
    sheetPullBtn: 'Pull from Cloud',
    sheetSyncingBtn: 'Processing...',
    sheetSyncSuccess: 'Sync Success!',
    sheetSyncError: 'Sync failed. Check URL and access',
    sheetConfigSaved: 'URL saved successfully',
    sheetGuideTitle: 'Database Deployment Guide',
    sheetScriptLabel: 'Web App URL (/exec)',
    copyCodeBtn: 'Copy Apps Script Code',
    testLinkBtn: 'Verify Connection',
    codeCopied: 'Copied to clipboard!',
    cloudLoaded: 'Data restored from Cloud',
    deployStep1: '1. Create Google Sheets > Extensions > Apps Script',
    deployStep2: '2. Paste the copied code and save',
    deployStep3: '3. Click Deploy > New Deployment > Web App',
    deployStep4: '4. Set Who has access to "Anyone" (Crucial)',
    deployStep5: '5. Copy Web App URL and paste below',
  }
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('home');
  const [reports, setReports] = useState<ItemReport[]>([]);
  const [showToast, setShowToast] = useState<{show: boolean, msg: string}>({show: false, msg: ''});
  const [theme, setTheme] = useState<AppTheme>('indigo');
  const [language, setLanguage] = useState<Language>('th');
  const [isAdmin, setIsAdmin] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [deviceId, setDeviceId] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  
  const [adminConfig, setAdminConfig] = useState<AdminConfig>({
    scriptUrl: '',
    tabName: 'Reports All',
    autoSync: false,
  });

  useEffect(() => {
    const initApp = async () => {
      let dId = localStorage.getItem('deviceId');
      if (!dId) {
        dId = 'dev_' + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('deviceId', dId);
      }
      setDeviceId(dId);

      const savedReports = localStorage.getItem('reports');
      let initialReports: ItemReport[] = savedReports ? JSON.parse(savedReports) : [];
      setReports(initialReports);
      
      const savedTheme = localStorage.getItem('appTheme') as AppTheme;
      applyTheme(savedTheme && THEMES[savedTheme] ? savedTheme : 'indigo');

      const savedLang = localStorage.getItem('appLang') as Language;
      if (savedLang === 'th' || savedLang === 'en') setLanguage(savedLang);

      const authAdmin = localStorage.getItem('isAdmin');
      if (authAdmin === 'true') setIsAdmin(true);

      const savedAdminConfig = localStorage.getItem('adminConfig');
      if (savedAdminConfig) {
        const parsedConfig = JSON.parse(savedAdminConfig);
        setAdminConfig(parsedConfig);
        
        if (parsedConfig.scriptUrl) {
          try {
            const cloudReports = await fetchReportsFromSheet(parsedConfig.scriptUrl);
            if (cloudReports && cloudReports.length > 0) {
              setReports(cloudReports);
              localStorage.setItem('reports', JSON.stringify(cloudReports));
            }
          } catch(e) { console.error("Auto-pull failed", e); }
        }
      }
      setIsInitialized(true);
    };
    initApp();
  }, []);

  const applyTheme = (newTheme: AppTheme) => {
    setTheme(newTheme);
    localStorage.setItem('appTheme', newTheme);
    const root = document.documentElement;
    const config = THEMES[newTheme];
    root.style.setProperty('--primary', config.primary);
    root.style.setProperty('--primary-soft', config.primary + '15');
    root.style.setProperty('--secondary', config.secondary);
    root.style.setProperty('--accent', config.accent);
    root.style.setProperty('--bg-base', config.bg);
  };

  const changeLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('appLang', lang);
  };

  const saveAdminConfig = () => {
    localStorage.setItem('adminConfig', JSON.stringify(adminConfig));
    triggerToast(t.sheetConfigSaved);
  };

  const pullFromCloud = async () => {
    if (!adminConfig.scriptUrl) return;
    setIsSyncing(true);
    try {
      const cloudReports = await fetchReportsFromSheet(adminConfig.scriptUrl);
      if (cloudReports) {
        setReports(cloudReports);
        localStorage.setItem('reports', JSON.stringify(cloudReports));
        triggerToast(t.cloudLoaded);
      }
    } catch (e) {
      triggerToast(t.sheetSyncError);
    } finally {
      setIsSyncing(false);
    }
  };

  const syncToSheet = async (dataToSync = reports) => {
    if (!adminConfig.scriptUrl) return;
    setIsSyncing(true);
    try {
      await syncReportsToGoogleSheet(adminConfig.scriptUrl, dataToSync);
      triggerToast(t.sheetSyncSuccess);
    } catch (error) {
      triggerToast(t.sheetSyncError);
    } finally {
      setIsSyncing(false);
    }
  };

  const triggerToast = (msg: string) => {
    setShowToast({show: true, msg});
    setTimeout(() => setShowToast({show: false, msg: ''}), 3000);
  };

  const saveReport = (newReportData: Omit<ItemReport, 'id' | 'timestamp' | 'status'>) => {
    const newReport: ItemReport = {
      ...newReportData,
      id: Math.random().toString(36).substring(2, 9),
      status: 'active',
      timestamp: Date.now(),
      reportedBy: deviceId,
    };
    const updated = [newReport, ...reports];
    setReports(updated);
    localStorage.setItem('reports', JSON.stringify(updated));
    triggerToast(t.savedReport);
    if (adminConfig.autoSync && adminConfig.scriptUrl) syncToSheet(updated);
    setView('home');
  };

  const updateStatus = (id: string, status: ItemStatus) => {
    const updated = reports.map(r => r.id === id ? { ...r, status } : r);
    setReports(updated);
    localStorage.setItem('reports', JSON.stringify(updated));
    triggerToast(t.updatedStatus);
    if (adminConfig.autoSync && adminConfig.scriptUrl) syncToSheet(updated);
  };

  const handleDelete = (id: string) => {
    if (confirm(t.confirmDelete)) {
      const updated = reports.filter(r => r.id !== id);
      setReports(updated);
      localStorage.setItem('reports', JSON.stringify(updated));
      triggerToast(t.deletedReport);
      if (adminConfig.autoSync && adminConfig.scriptUrl) syncToSheet(updated);
    }
  };

  const exportToCSV = () => {
    if (reports.length === 0) return;
    const headers = ["ID", "Type", "Status", "Category", "Title", "Location", "Date", "ContactName", "ContactInfo", "Created"];
    const rows = reports.map(r => [r.id, r.type, r.status, r.category, r.title, r.location, r.date, r.contactName, r.contactInfo, new Date(r.timestamp).toISOString()]);
    const csvContent = [headers.join(","), ...rows.map(row => row.map(cell => `"${cell}"`).join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `foundit_db_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast('Database Exported');
  };

  const navigateTo = (newView: ViewState) => {
    setView(newView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const t = UI_TEXT[language];
  const stats = {
    lost: reports.filter(r => r.type === 'lost' && r.status === 'active').length,
    found: reports.filter(r => r.type === 'found' && r.status === 'active').length,
    recovered: reports.filter(r => r.status === 'recovered').length,
  };

  if (!isInitialized) return null;

  return (
    <div className="min-h-screen flex flex-col">
      {/* HEADER */}
      <header className="fixed top-0 left-0 right-0 z-[100] glass-header px-4">
        <div className="max-w-[1200px] mx-auto h-20 flex items-center justify-between">
          <div className="flex items-center gap-3.5 cursor-pointer group" onClick={() => navigateTo('home')}>
            <div className="w-11 h-11 bg-gradient-to-tr from-[var(--primary)] to-indigo-400 flex items-center justify-center text-white rounded-[1.25rem] shadow-lg shadow-indigo-200/50 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500">
               <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"/>
               </svg>
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-[900] tracking-tight text-slate-900 leading-none">FoundIt<span className="text-[var(--primary)]">.</span></h1>
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{t.subtitle}</span>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-1.5 bg-slate-200/40 p-1 rounded-2xl border border-slate-200/30">
            {[
              { id: 'home', label: t.dashboard },
              { id: 'history', label: t.explore },
            ].map(item => (
              <button 
                key={item.id}
                onClick={() => navigateTo(item.id as ViewState)} 
                className={`px-6 py-2.5 rounded-xl text-[13px] font-bold transition-all duration-300 ${view === item.id ? 'bg-white text-[var(--primary)] shadow-sm scale-[1.02]' : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'}`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
             <button onClick={() => navigateTo('settings')} className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-[var(--primary)] hover:bg-white rounded-xl transition-all duration-300">
                <svg xmlns="http://www.w3.org/2000/svg" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
             </button>
             <div className="w-[1px] h-6 bg-slate-200/60 mx-1"></div>
             {isAdmin ? (
               <button onClick={() => { localStorage.removeItem('isAdmin'); setIsAdmin(false); navigateTo('home'); }} className="px-5 py-2.5 bg-rose-50 text-rose-600 text-[11px] font-black uppercase tracking-wider rounded-xl border border-rose-100 hover:bg-rose-100 transition-all duration-300">
                 {t.logout}
               </button>
             ) : (
               <button onClick={() => navigateTo('login')} className="px-6 py-2.5 bg-slate-900 text-white text-[11px] font-black uppercase tracking-wider rounded-xl shadow-lg shadow-slate-200 hover:bg-slate-800 transition-all duration-300">
                 {t.staffAccess}
               </button>
             )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-grow pt-32 pb-24 px-6 max-w-[1200px] mx-auto w-full fade-in">
        {view === 'home' && (
          <div className="space-y-24">
            {/* HERO */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--primary-soft)] text-[var(--primary)] rounded-full text-xs font-black tracking-wide uppercase">{t.trusted}</div>
                <h2 className="text-5xl md:text-7xl font-[900] text-slate-900 tracking-tight leading-[1.1]">
                  {language === 'th' ? (<>ตามหาของที่ <span className="text-gradient">หาย</span>. คืนสิ่งที่ <span className="text-gradient">พบ</span>.</>) : (<>Find what you <span className="text-gradient">Lost</span>. Return what you <span className="text-gradient">Found</span>.</>)}
                </h2>
                <div className="flex flex-wrap gap-8 py-4">
                  <button onClick={() => navigateTo('report-lost')} className="animate-float group relative flex items-center gap-5 px-10 py-7 bg-gradient-to-br from-rose-500 to-pink-700 text-white rounded-[2.5rem] font-black text-[14px] uppercase tracking-[0.2em] shadow-xl hover:scale-105 transition-all shimmer-effect">
                    <span className="relative z-10">{t.reportLost}</span>
                  </button>
                  <button onClick={() => navigateTo('report-found')} className="animate-float group relative flex items-center gap-5 px-10 py-7 bg-gradient-to-br from-emerald-500 to-teal-700 text-white rounded-[2.5rem] font-black text-[14px] uppercase tracking-[0.2em] shadow-xl hover:scale-105 transition-all shimmer-effect">
                    <span className="relative z-10">{t.reportFound}</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                 {[
                   { label: t.lostItems, value: stats.lost, color: 'text-rose-500' },
                   { label: t.foundItems, value: stats.found, color: 'text-emerald-500' },
                   { label: t.returned, value: stats.recovered, color: 'text-[var(--primary)]' },
                   { label: t.totalReports, value: reports.length, color: 'text-slate-900' }
                 ].map((stat, idx) => (
                   <div key={idx} className="premium-card p-8 flex flex-col justify-between">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</span>
                      <span className={`text-4xl font-black ${stat.color}`}>{stat.value}</span>
                   </div>
                 ))}
              </div>
            </section>

            {/* QUICK SEARCH (Re-added) */}
            <section className="premium-card p-10 bg-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-8">
               <div className="space-y-2 text-center md:text-left">
                  <h3 className="text-2xl font-bold">{t.quickSearch}</h3>
                  <p className="text-slate-400 text-sm">{language === 'th' ? 'ค้นหาสิ่งของของคุณจากฐานข้อมูลกลางได้ทันที' : 'Search items from our internal database instantly'}</p>
               </div>
               <div className="flex-grow max-w-xl w-full flex gap-3">
                  <input 
                    type="text" placeholder={t.quickSearchPlaceholder} 
                    className="flex-grow px-6 py-4 bg-white/10 border border-white/20 rounded-2xl text-white outline-none focus:bg-white/20 transition-all font-semibold"
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && navigateTo('history')}
                  />
                  <Button onClick={() => navigateTo('history')} className="!py-4">{t.search}</Button>
               </div>
            </section>
          </div>
        )}

        {view === 'history' && (
          <div className="space-y-12">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-slate-100">
              <div className="space-y-1">
                <h2 className="text-4xl font-black text-slate-900 tracking-tight">{t.exploreDatabase}</h2>
                <p className="text-slate-400 font-medium">{t.exploreDesc}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                 <input type="text" placeholder={t.searchAll} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="px-6 py-3.5 bg-white border border-slate-200 text-sm font-bold rounded-2xl outline-none focus:border-[var(--primary)] w-full sm:w-64" />
                 <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="px-5 py-3.5 bg-white border border-slate-200 text-xs font-bold text-slate-600 rounded-2xl outline-none">
                   <option value="">{t.allCategories}</option>
                   {Object.values(ItemCategory).map(cat => <option key={cat} value={cat}>{language === 'th' ? cat : ItemCategoryEn[cat]}</option>)}
                 </select>
                 {isAdmin && (<button onClick={exportToCSV} className="px-5 py-3.5 bg-slate-900 text-white text-xs font-black uppercase rounded-2xl hover:bg-slate-800 transition-all flex items-center gap-2">{t.exportCsv}</button>)}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {reports.filter(r => (r.title.toLowerCase().includes(searchQuery.toLowerCase()) || r.description.toLowerCase().includes(searchQuery.toLowerCase())) && (filterCategory === '' || r.category === filterCategory) && (filterStatus === '' || r.status === filterStatus)).map((report) => {
                const isOwner = report.reportedBy === deviceId;
                const canManage = isAdmin || isOwner;
                return (
                  <div key={report.id} className="premium-card flex flex-col overflow-hidden border-t-8" style={{ borderTopColor: report.status === 'recovered' ? '#10b981' : (report.type === 'lost' ? '#f43f5e' : '#10b981') }}>
                    <div className="aspect-[16/10] relative bg-slate-100">
                      {report.imageUrl ? <img src={report.imageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-slate-300 text-[10px]">{t.noImage}</div>}
                    </div>
                    <div className="p-8 space-y-4">
                      <h4 className="text-xl font-bold text-slate-900">{report.title}</h4>
                      <p className="text-slate-500 text-sm italic">"{report.description}"</p>
                      {canManage && (
                        <div className="pt-4 flex flex-col gap-2">
                          {report.status !== 'recovered' && (<button onClick={() => updateStatus(report.id, 'recovered')} className="w-full py-3 bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase rounded-xl">{t.markRecovered}</button>)}
                          <button onClick={() => handleDelete(report.id)} className="w-full py-3 bg-rose-50 text-rose-500 text-[10px] font-black uppercase rounded-xl">{t.deleteBtn}</button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {(view === 'report-lost' || view === 'report-found') && (
          <ReportForm type={view === 'report-lost' ? 'lost' : 'found'} language={language} onBack={() => navigateTo('home')} onSubmit={saveReport} />
        )}

        {view === 'settings' && (
          <div className="max-w-4xl mx-auto space-y-12">
            <h2 className="text-3xl font-black text-slate-900 text-center">{t.settings}</h2>
            
            <div className="grid grid-cols-1 gap-12">
               {/* Language & Theme */}
               <div className="premium-card p-10 space-y-12">
                  <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-4">{t.language}</h3>
                    <div className="flex gap-4">
                       <button onClick={() => changeLanguage('th')} className={`flex-grow py-4 rounded-2xl font-bold transition-all border-2 ${language === 'th' ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]' : 'bg-slate-50 border-transparent text-slate-400'}`}>🇹🇭 ภาษาไทย</button>
                       <button onClick={() => changeLanguage('en')} className={`flex-grow py-4 rounded-2xl font-bold transition-all border-2 ${language === 'en' ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]' : 'bg-slate-50 border-transparent text-slate-400'}`}>🇺🇸 English</button>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b pb-4">{t.uiPalette}</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                       {(Object.keys(THEMES) as AppTheme[]).map(tName => (
                         <div key={tName} onClick={() => applyTheme(tName)} className={`p-4 border-2 transition-all cursor-pointer rounded-2xl ${theme === tName ? 'border-[var(--primary)] bg-[var(--primary-soft)]' : 'border-transparent bg-slate-50'}`}>
                            <div className="w-full aspect-square rounded-xl" style={{ background: THEMES[tName].primary }}></div>
                         </div>
                       ))}
                    </div>
                  </div>
               </div>

               {/* Deployment Center */}
               {isAdmin && (
                 <div className="premium-card p-10 border-2 border-indigo-100 bg-indigo-50/20">
                    <h3 className="text-xl font-black text-[var(--primary)] mb-8 flex items-center gap-3">
                       <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                       {t.sheetTitle}
                    </h3>

                    <div className="space-y-8">
                       {/* Guide Stepper */}
                       <div className="space-y-4">
                          <button onClick={() => setShowGuide(!showGuide)} className="text-[11px] font-black uppercase text-indigo-600 underline">
                             {showGuide ? 'ซ่อนคู่มือ' : t.sheetGuideTitle}
                          </button>
                          
                          {showGuide && (
                            <div className="p-8 bg-white rounded-3xl border border-indigo-100 space-y-6 shadow-sm">
                               <div className="space-y-3 text-[12px] font-bold text-slate-600">
                                  <p>{t.deployStep1}</p>
                                  <p>{t.deployStep2}</p>
                                  <p>{t.deployStep3}</p>
                                  <p className="text-rose-500 font-black">{t.deployStep4}</p>
                                  <p>{t.deployStep5}</p>
                               </div>
                               <button onClick={() => { navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_CODE); triggerToast(t.codeCopied); }} className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800">
                                  {t.copyCodeBtn}
                               </button>
                            </div>
                          )}
                       </div>

                       <div className="space-y-6 pt-6 border-t border-indigo-100">
                          <div className="space-y-3">
                             <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest">{t.sheetScriptLabel}</label>
                             <div className="flex gap-3">
                                <input type="text" value={adminConfig.scriptUrl} onChange={(e) => setAdminConfig({...adminConfig, scriptUrl: e.target.value})} placeholder="https://script.google.com/macros/s/.../exec" className="flex-grow px-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-sm focus:border-[var(--primary)] outline-none" />
                                <button onClick={pullFromCloud} disabled={isSyncing || !adminConfig.scriptUrl} className="px-6 bg-white border-2 border-indigo-100 text-indigo-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-50">
                                   {t.testLinkBtn}
                                </button>
                             </div>
                          </div>

                          <div className="flex items-center justify-between p-6 bg-white border border-indigo-50 rounded-3xl">
                             <span className="text-xs font-bold text-slate-700">{t.sheetSyncLabel}</span>
                             <button onClick={() => setAdminConfig({...adminConfig, autoSync: !adminConfig.autoSync})} className={`w-14 h-7 rounded-full transition-all relative ${adminConfig.autoSync ? 'bg-emerald-500' : 'bg-slate-300'}`}>
                                <div className={`absolute top-1.5 w-4 h-4 bg-white rounded-full transition-all ${adminConfig.autoSync ? 'left-8' : 'left-2'}`}></div>
                             </button>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                             <Button onClick={saveAdminConfig} variant="outline" className="!py-5">{t.sheetSaveBtn}</Button>
                             <button onClick={() => syncToSheet()} disabled={isSyncing || !adminConfig.scriptUrl} className="bg-[var(--primary)] text-white font-black text-[11px] uppercase tracking-widest rounded-2xl hover:brightness-110 shadow-lg shadow-indigo-100 disabled:opacity-50 transition-all">
                                {isSyncing ? t.sheetSyncingBtn : t.sheetSyncNowBtn}
                             </button>
                          </div>
                       </div>
                    </div>
                 </div>
               )}
            </div>
          </div>
        )}

        {view === 'login' && (
          <div className="max-w-md mx-auto py-16">
            <div className="premium-card p-12 text-center space-y-10">
              <h2 className="text-3xl font-black text-slate-900">{t.staffLoginTitle}</h2>
              <form onSubmit={(e) => { e.preventDefault(); if (passInput === ADMIN_PASSWORD) { setIsAdmin(true); localStorage.setItem('isAdmin', 'true'); triggerToast('Authenticated'); navigateTo('home'); } else { setLoginError(t.invalidPass); } }} className="space-y-6">
                <input type="password" value={passInput} onChange={(e) => setPassInput(e.target.value)} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 outline-none rounded-2xl text-center font-bold tracking-[0.5em] text-xl" placeholder="••••" required />
                {loginError && <p className="text-rose-500 text-xs font-bold">{loginError}</p>}
                <Button type="submit" fullWidth className="!py-5">LOGIN</Button>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* TOAST */}
      <div className={`fixed bottom-12 left-1/2 -translate-x-1/2 z-[200] transition-all duration-700 ${showToast.show ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
        <div className="px-8 py-4 bg-slate-900 text-white font-black text-[10px] rounded-2xl shadow-2xl flex items-center gap-4 uppercase tracking-widest">
           <div className="w-2.5 h-2.5 bg-[var(--primary)] rounded-full animate-pulse"></div>
           {showToast.msg}
        </div>
      </div>
    </div>
  );
};

export default App;
