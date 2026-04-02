import { useState, useEffect } from 'react';
import { Card, Table, TableHeader, TableBody, TableHead, TableRow, TableCell, Input, Button } from '../../components/ui';
import { ShieldCheck, Search, Download, Filter, Calendar, ChevronDown, Check, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { adminAPI } from '../../lib/api';

const AuditLogs = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isRangeOpen, setIsRangeOpen] = useState(false);

    // Pagination State
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const pageSize = 10;

    // Advanced Filters
    const [filterRole, setFilterRole] = useState('ALL');
    const [filterAction, setFilterAction] = useState('ALL');
    const [dateRange, setDateRange] = useState({ start: '', end: '' });

    const fetchLogs = async (page = 0) => {
        setLoading(true);
        try {
            const data = await adminAPI.getAuditLogs({
                page,
                size: pageSize,
                sortBy: 'timestamp',
                search: searchTerm
            });
            setLogs(data.content || []);
            setTotalPages(data.totalPages || 0);
            setTotalElements(data.totalElements || 0);
            setCurrentPage(data.number || 0);
        } catch (error) {
            console.error('Error fetching audit logs:', error);
        } finally {
            setLoading(false);
        }
    };

    // Use effect for Initial Load and Pagination/Search
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchLogs(0);
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, filterRole, filterAction]);

    // Local filter is still kept for the current page content if needed, 
    // but the primary search is now backend-driven via fetchLogs.
    const filteredLogs = logs.filter(log => {
        // We still keep role/action filters client-side for now 
        // until we add them to the backend too.
        const matchesRole = filterRole === 'ALL' || log.role?.toUpperCase() === filterRole;
        const matchesAction = filterAction === 'ALL' || log.action?.toUpperCase().includes(filterAction);

        let matchesDate = true;
        if (dateRange.start || dateRange.end) {
            const logDate = new Date(log.timestamp).getTime();
            if (dateRange.start) {
                const start = new Date(dateRange.start).setHours(0, 0, 0, 0);
                if (logDate < start) matchesDate = false;
            }
            if (dateRange.end) {
                const end = new Date(dateRange.end).setHours(23, 59, 59, 999);
                if (logDate > end) matchesDate = false;
            }
        }

        return matchesRole && matchesAction && matchesDate;
    });

    const handleExportCSV = () => {
        const headers = ["Timestamp", "User", "Role", "Action", "Target", "Details", "IP"];
        const rows = filteredLogs.map(log => [
            new Date(log.timestamp).toLocaleString(),
            log.user || 'N/A',
            log.role || 'N/A',
            log.action || 'N/A',
            log.target || 'N/A',
            `"${(log.details || '').replace(/"/g, '""')}"`,
            log.ip || 'N/A'
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `ScholarVault_AuditLogs_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Audit Logs</h1>
                    <p className="text-slate-500 mt-1 font-medium">Compliance record of all system access and modifications.</p>
                </div>
                <div className="flex gap-3">
                    <Button
                        onClick={handleExportCSV}
                        variant="outline"
                        className="font-black tracking-widest text-[10px] h-11 border-slate-200 active:scale-95 transition-all bg-white hover:bg-slate-900 hover:text-white"
                    >
                        <Download size={16} className="mr-2" /> EXPORT SYSTEM LEDGER
                    </Button>
                </div>
            </header>

            <Card className="p-0 border-0 shadow-xl shadow-slate-200/40 bg-white overflow-hidden">
                <div className="p-6 border-b border-slate-50 bg-slate-50/20 flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <Input
                            placeholder="Search by user, action or target..."
                            className="pl-12 h-12 bg-white border-slate-200 rounded-xl focus:ring-primary-900/10 focus:border-primary-900 font-medium"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2 w-full md:w-auto relative">
                        {/* Scope Filter Dropdown */}
                        <div className="relative flex-1 md:flex-none">
                            <Button
                                onClick={() => {
                                    setIsFilterOpen(!isFilterOpen);
                                    setIsRangeOpen(false);
                                }}
                                variant="outline"
                                className={cn(
                                    "w-full md:flex-none h-12 rounded-xl font-black tracking-widest text-[10px] border-slate-200 justify-between gap-4 transition-all px-5",
                                    (filterRole !== 'ALL' || filterAction !== 'ALL') && "bg-slate-900 text-white border-slate-900"
                                )}
                            >
                                <div className="flex items-center">
                                    <Filter size={14} className="mr-2" />
                                    {filterRole === 'ALL' && filterAction === 'ALL' ? 'REFINE' : 'ACTIVE SCOPE'}
                                </div>
                                <ChevronDown size={14} className={cn("transition-transform duration-300", isFilterOpen && "rotate-180")} />
                            </Button>

                            {isFilterOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setIsFilterOpen(false)}></div>
                                    <div className="absolute right-0 top-14 w-64 bg-white border border-slate-200 rounded-3xl shadow-2xl z-50 p-4 animate-in fade-in zoom-in-95 duration-200">
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-[9px] font-black text-slate-400 tracking-[0.2em] mb-2 uppercase">Account Type</p>
                                                <div className="grid grid-cols-1 gap-1">
                                                    {['ALL', 'ADMIN', 'REGISTRAR', 'STUDENT', 'ALUMNI'].map(role => (
                                                        <button
                                                            key={role}
                                                            onClick={() => setFilterRole(role)}
                                                            className={cn(
                                                                "flex items-center justify-between px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all",
                                                                filterRole === role ? "bg-primary-900 text-white" : "hover:bg-slate-50 text-slate-600"
                                                            )}
                                                        >
                                                            {role}
                                                            {filterRole === role && <Check size={12} />}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="pt-2 border-t border-slate-50">
                                                <p className="text-[9px] font-black text-slate-400 tracking-[0.2em] mb-2 uppercase">Action Scope</p>
                                                <div className="grid grid-cols-1 gap-1">
                                                    {['ALL', 'LOGIN', 'CREATE', 'UPDATE', 'DELETE', 'VERIFIED'].map(act => (
                                                        <button
                                                            key={act}
                                                            onClick={() => setFilterAction(act)}
                                                            className={cn(
                                                                "flex items-center justify-between px-4 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all",
                                                                filterAction === act ? "bg-primary-900 text-white" : "hover:bg-slate-50 text-slate-600"
                                                            )}
                                                        >
                                                            {act}
                                                            {filterAction === act && <Check size={12} />}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            <Button
                                                onClick={() => {
                                                    setFilterRole('ALL');
                                                    setFilterAction('ALL');
                                                    setIsFilterOpen(false);
                                                }}
                                                variant="ghost"
                                                className="w-full h-10 text-[9px] font-black tracking-widest text-red-500 hover:text-red-600 hover:bg-red-50 mt-2"
                                            >
                                                RESET ALL
                                            </Button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Date Range Dropdown */}
                        <div className="relative flex-1 md:flex-none">
                            <Button
                                onClick={() => {
                                    setIsRangeOpen(!isRangeOpen);
                                    setIsFilterOpen(false);
                                }}
                                variant="outline"
                                className={cn(
                                    "w-full md:flex-none h-12 rounded-xl font-black tracking-widest text-[10px] border-slate-200 justify-between gap-4 transition-all px-5",
                                    (dateRange.start || dateRange.end) && "bg-slate-900 text-white border-slate-900"
                                )}
                            >
                                <div className="flex items-center">
                                    <Calendar size={14} className="mr-2" />
                                    {(dateRange.start || dateRange.end) ? 'TIME WINDOW ACTIVE' : 'RANGE'}
                                </div>
                                <ChevronDown size={14} className={cn("transition-transform duration-300", isRangeOpen && "rotate-180")} />
                            </Button>

                            {isRangeOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setIsRangeOpen(false)}></div>
                                    <div className="absolute right-0 top-14 w-72 bg-white border border-slate-200 rounded-3xl shadow-2xl z-50 p-5 animate-in fade-in zoom-in-95 duration-200">
                                        <p className="text-[9px] font-black text-slate-400 tracking-[0.2em] mb-4 uppercase">CHRONOLOGICAL WINDOW</p>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-[10px] font-black text-slate-500 mb-1.5 block">FROM</label>
                                                <input
                                                    type="date"
                                                    value={dateRange.start}
                                                    onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                                                    className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary-900/10"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[10px] font-black text-slate-500 mb-1.5 block">UNTIL</label>
                                                <input
                                                    type="date"
                                                    value={dateRange.end}
                                                    onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                                                    className="w-full h-11 px-4 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary-900/10"
                                                />
                                            </div>
                                            <div className="flex gap-2 pt-2">
                                                <Button
                                                    onClick={() => {
                                                        setDateRange({ start: '', end: '' });
                                                        setIsRangeOpen(false);
                                                    }}
                                                    variant="ghost"
                                                    className="flex-1 h-10 text-[9px] font-black tracking-widest text-slate-400"
                                                >
                                                    CLEAR
                                                </Button>
                                                <Button
                                                    onClick={() => setIsRangeOpen(false)}
                                                    className="flex-1 h-10 text-[9px] font-black tracking-widest bg-primary-900 text-white rounded-xl"
                                                >
                                                    APPLY
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader className="bg-slate-50/50 border-b border-slate-100">
                            <TableHead className="font-black text-slate-400 tracking-widest text-[10px] px-6 py-5 uppercase">Timestamp</TableHead>
                            <TableHead className="font-black text-slate-400 tracking-widest text-[10px] px-6 py-5 uppercase">System Identity</TableHead>
                            <TableHead className="font-black text-slate-400 tracking-widest text-[10px] px-6 py-5 uppercase">Action executed</TableHead>
                            <TableHead className="font-black text-slate-400 tracking-widest text-[10px] px-6 py-5 uppercase">Target Resource</TableHead>
                            <TableHead className="font-black text-slate-400 tracking-widest text-[10px] px-6 py-5 uppercase">Operational Details</TableHead>
                            <TableHead className="font-black text-slate-400 tracking-widest text-[10px] px-6 py-5 uppercase">Network IP</TableHead>
                        </TableHeader>
                        <TableBody>
                            {filteredLogs.map((log) => (
                                <TableRow key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="px-6 py-4 font-bold text-slate-600 text-xs text-nowrap">
                                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'N/A'}
                                    </TableCell>
                                    <TableCell className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-primary-900/10 flex items-center justify-center text-primary-900 font-black text-[10px]">
                                                {log.user
                                                    ? log.user.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
                                                    : 'U'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-900 text-sm whitespace-nowrap">{log.user || 'Unknown User'}</p>
                                                <p className="text-[10px] text-slate-400 font-bold tracking-tighter">{log.role ? log.role.replace('ROLE_', '') : 'N/A'}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="px-6 py-5">
                                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black tracking-widest border shadow-sm flex items-center w-fit gap-2 ${log.action?.includes('LOG') || log.action?.includes('Verified') ? 'bg-green-50 text-green-700 border-green-100' :
                                            log.action?.includes('UPLOAD') || log.action?.includes('Uploaded') ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                log.action?.includes('POLICY') || log.action?.includes('Policy') ? 'bg-purple-50 text-purple-700 border-purple-100' :
                                                    log.action?.includes('DELETE') ? 'bg-red-50 text-red-700 border-red-100' :
                                                        'bg-slate-50 text-slate-600 border-slate-100'
                                            }`}>
                                            <div className={`w-1.5 h-1.5 rounded-full ${log.action?.includes('LOG') || log.action?.includes('Verified') ? 'bg-green-500' : 'bg-slate-400'}`}></div>
                                            {log.action || 'Unknown Action'}
                                        </span>
                                    </TableCell>
                                    <TableCell className="px-6 py-5">
                                        <div className="flex flex-col">
                                            <span className="font-black text-slate-900 text-sm tracking-tight">{log.target || 'System'}</span>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Resource Node</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="px-6 py-5">
                                        <p className="text-xs text-slate-500 font-bold max-w-xs leading-relaxed" title={log.details}>
                                            {log.details || <span className="text-slate-300 italic">No extra telemetry</span>}
                                        </p>
                                    </TableCell>
                                    <TableCell className="px-6 py-5 font-mono text-xs text-slate-400 font-black tracking-tighter">
                                        {log.ip || '0.0.0.0'}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-50 flex justify-between items-center">
                    <p className="text-xs font-bold text-slate-400 tracking-widest">
                        Showing {logs.length} of {totalElements} entries
                    </p>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={currentPage === 0 || loading}
                            onClick={() => fetchLogs(currentPage - 1)}
                            className="text-[10px] font-black tracking-widest h-8 px-3"
                        >
                            Prev
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={currentPage >= totalPages - 1 || loading}
                            onClick={() => fetchLogs(currentPage + 1)}
                            className="text-[10px] font-black tracking-widest h-8 px-3"
                        >
                            Next
                        </Button>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default AuditLogs;
