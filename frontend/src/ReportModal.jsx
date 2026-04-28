import React, { useState } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { X, CheckCircle2, Circle, FileText, Download } from 'lucide-react';

const ReportModal = ({ transactions, onClose }) => {
    const [reportType, setReportType] = useState('Last Month');
    const [includeCharts, setIncludeCharts] = useState(false);
    const [detailedReport, setDetailedReport] = useState(true);
    const [includeIncome, setIncludeIncome] = useState(false);
    const [emailReport, setEmailReport] = useState(false);
    
    const allCategories = ['Other', 'Bills', 'Food', 'Entertainment', 'Transportation', 'EMI', 'Healthcare', 'Education', 'Investment', 'Shopping', 'Fuel', 'Groceries'];
    const [selectedCategories, setSelectedCategories] = useState(allCategories);

    const toggleCategory = (cat) => {
        if (selectedCategories.includes(cat)) {
            setSelectedCategories(selectedCategories.filter(c => c !== cat));
        } else {
            setSelectedCategories([...selectedCategories, cat]);
        }
    };

    const handleGenerate = () => {
      try {
        const now = new Date();
        let startDate = new Date(0);
        if (reportType === 'Last Month') {
            startDate = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        } else if (reportType === 'Last 3 Months') {
            startDate = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
        } else if (reportType === 'Last 6 Months') {
            startDate = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
        }
        
        let filtered = transactions.filter(t => {
            const tDate = new Date(t.date);
            if (tDate < startDate) return false;
            if (!includeIncome && t.type === 'income') return false;
            
            // Map SpendWise categories to our pills for filtering
            const catMap = {
                'Rent': 'Bills',
                'Travel': 'Transportation',
                'Mutual Fund': 'Investment',
                'SIP': 'Investment',
                'Stock': 'Investment',
                'Gold': 'Investment',
                'Crypto': 'Investment',
                'Salary': 'Other',
                'Freelance': 'Other',
                'Gift': 'Other',
            };
            const mappedCat = catMap[t.category] || t.category;
            const isKnown = allCategories.includes(mappedCat) || allCategories.includes(t.category);
            const finalCat = isKnown ? mappedCat : 'Other';
            return selectedCategories.includes(finalCat) || selectedCategories.includes(t.category);
        });

        const doc = new jsPDF();
        
        doc.setFontSize(22);
        doc.setTextColor(15, 23, 42); // slate-900
        doc.text("SpendWise Report", 14, 20);
        
        doc.setFontSize(11);
        doc.setTextColor(100, 116, 139); // slate-500
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);
        doc.text(`Report Type: ${reportType}`, 14, 34);

        if (detailedReport) {
            const tableData = filtered.map(t => [
                new Date(t.date).toLocaleDateString(),
                t.title || 'Untitled',
                (t.type || 'expense').toUpperCase(),
                t.category || 'Other',
                `Rs. ${Number(t.amount || 0).toLocaleString()}`
            ]);
            
            autoTable(doc, {
                startY: 40,
                head: [['Date', 'Description', 'Type', 'Category', 'Amount']],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
                styles: { fontSize: 10 }
            });
        } else {
            const summary = {};
            filtered.forEach(t => {
                const typeLabel = (t.type || 'expense').toUpperCase();
                const catLabel = t.category || 'Other';
                const key = `${typeLabel}: ${catLabel}`;
                if (!summary[key]) summary[key] = 0;
                summary[key] += Number(t.amount || 0);
            });
            const tableData = Object.keys(summary).map(key => [
                key,
                `Rs. ${summary[key].toLocaleString()}`
            ]);
            
            autoTable(doc, {
                startY: 40,
                head: [['Type & Category', 'Total Amount']],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [79, 70, 229] },
            });
        }

        doc.save('SpendWise_Report.pdf');
        onClose();
      } catch (err) {
          alert("Error generating report: " + err.message);
      }
    };

    // Modern iOS style switch component
    const Switch = ({ checked, onChange }) => (
        <button 
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={onChange}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 ${checked ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
        >
            <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
    );

    // Custom Checkbox
    const Checkbox = ({ checked, onChange, label }) => (
        <label className="flex items-center gap-3 cursor-pointer group">
            <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${checked ? 'bg-indigo-600 border-indigo-600' : 'border-slate-300 dark:border-slate-600 group-hover:border-indigo-400'}`}>
                {checked && <CheckCircle2 size={14} className="text-white" />}
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>
        </label>
    );

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-[200]" style={{ fontFamily: "'Inter', sans-serif" }}>
            <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                
                {/* Header */}
                <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center shrink-0">
                    <div>
                        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                            <FileText className="text-indigo-600" /> Generate Expense Report
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="p-8 overflow-y-auto flex-1 space-y-8">
                    
                    {/* Report Type */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-widest">Report Type</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {['Last Month', 'Last 3 Months', 'Last 6 Months', 'Custom Range'].map(type => (
                                <button 
                                    key={type}
                                    onClick={() => setReportType(type)}
                                    className={`flex items-center gap-2 p-3 rounded-2xl border transition-all ${reportType === type ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300'}`}
                                >
                                    {reportType === type ? <CheckCircle2 size={18} className="text-indigo-600" /> : <Circle size={18} className="text-slate-300" />}
                                    <span className="text-sm font-bold">{type}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Report Format */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-widest">Report Format</h3>
                            <select className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold text-slate-700 dark:text-slate-200 outline-none focus:ring-2 focus:ring-indigo-500/50 appearance-none">
                                <option value="pdf">PDF Document (.pdf)</option>
                                <option value="csv" disabled>CSV Spreadsheet (.csv)</option>
                            </select>
                        </div>

                        {/* Settings */}
                        <div className="space-y-4">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-widest">Settings</h3>
                            <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Detailed Report</span>
                                    <Switch checked={detailedReport} onChange={() => setDetailedReport(!detailedReport)} />
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Report to Me</span>
                                    <Switch checked={emailReport} onChange={() => setEmailReport(!emailReport)} />
                                </div>
                                <div className="pt-2">
                                    <Checkbox checked={includeCharts} onChange={() => setIncludeCharts(!includeCharts)} label="Include Visual Charts" />
                                </div>
                                <div className="pt-1">
                                    <Checkbox checked={includeIncome} onChange={() => setIncludeIncome(!includeIncome)} label="Include Income Data" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Categories */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-widest">Select Categories</h3>
                            <button 
                                onClick={() => setSelectedCategories(selectedCategories.length === allCategories.length ? [] : allCategories)}
                                className="text-xs font-bold text-indigo-600 hover:text-indigo-700"
                            >
                                {selectedCategories.length === allCategories.length ? 'Deselect All' : 'Select All'}
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {allCategories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => toggleCategory(cat)}
                                    className={`px-4 py-2 rounded-full text-sm font-bold border transition-all ${
                                        selectedCategories.includes(cat) 
                                            ? 'bg-slate-800 border-slate-800 text-white dark:bg-slate-200 dark:border-slate-200 dark:text-slate-900' 
                                            : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-400'
                                    }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>

                </div>

                {/* Footer Action */}
                <div className="p-6 border-t border-slate-100 dark:border-slate-800 shrink-0">
                    <button 
                        onClick={handleGenerate}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white p-4 rounded-2xl font-black uppercase tracking-[0.1em] transition-all flex items-center justify-center gap-2 transform active:scale-95 shadow-lg shadow-emerald-600/20"
                    >
                        <Download size={20} /> Generate Report
                    </button>
                </div>

            </div>
        </div>
    );
};

export default ReportModal;
