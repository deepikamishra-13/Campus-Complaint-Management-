import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Send,
  Shield,
} from 'lucide-react';
import {
  AuditLogEntry,
  DepartmentUnit,
  Ticket,
  UrgencyLevel,
} from '../types/uniresolve';

interface StaffPortalViewProps {
  tickets: Ticket[];
  auditLogs: AuditLogEntry[];
  selectedTicketId: string;
  onSelectTicket: (ticketId: string) => void;
  onAddStaffNote: (ticketId: string, content: string) => void;
  onSendStudentDispatch: (ticketId: string, body: string, ccOmbuds: boolean) => void;
  onReassignDept: (ticketId: string, dept: DepartmentUnit) => void;
  onChangePriority: (ticketId: string, urgency: UrgencyLevel) => void;
  onMarkResolved: (ticketId: string) => void;
  onCreateManualTriage: (title: string, dept: DepartmentUnit, urgency: UrgencyLevel) => void;
}

export const StaffPortalView: React.FC<StaffPortalViewProps> = ({
  tickets,
  auditLogs,
  selectedTicketId,
  onSelectTicket,
  onAddStaffNote,
  onSendStudentDispatch,
  onReassignDept,
  onChangePriority,
  onMarkResolved,
  onCreateManualTriage,
}) => {
  const [tab, setTab] = useState<'queue' | 'audit'>('queue');
  const [statusFilter, setStatusFilter] = useState<'open' | 'resolved' | 'all'>('open');
  const [searchQuery, setSearchQuery] = useState('');
  const [staffNoteInput, setStaffNoteInput] = useState('');
  const [replyInput, setReplyInput] = useState('');
  const [newCaseOpen, setNewCaseOpen] = useState(false);
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [newCaseDept, setNewCaseDept] = useState<DepartmentUnit>('Estate Office');
  const [newCaseUrgency, setNewCaseUrgency] = useState<UrgencyLevel>('medium');

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (statusFilter === 'open' && (t.status === 'Resolved' || t.status === 'Archived')) {
        return false;
      }
      if (statusFilter === 'resolved' && t.status !== 'Resolved' && t.status !== 'Archived') {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${t.id} ${t.shortId} ${t.title} ${t.building} ${t.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, statusFilter, searchQuery]);

  const activeTicket = useMemo(
    () =>
      filteredTickets.find((t) => t.id === selectedTicketId) ||
      filteredTickets[0] ||
      tickets[0],
    [filteredTickets, tickets, selectedTicketId]
  );

  const openCount = tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Archived').length;
  const urgentCount = tickets.filter(
    (t) => t.urgency === 'high' && t.status !== 'Resolved' && t.status !== 'Archived'
  ).length;
  const fixedCount = tickets.filter((t) => t.status === 'Resolved' || t.status === 'Archived').length;

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            Staff Desk
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Review incoming campus tickets, reply to students, and mark issues fixed.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-surface-container-lowest border border-outline-variant rounded-xl">
            <button
              type="button"
              onClick={() => setTab('queue')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'queue'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Ticket Queue
            </button>
            <button
              type="button"
              onClick={() => setTab('audit')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === 'audit'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Activity Log
            </button>
          </div>

          <button
            type="button"
            onClick={() => setNewCaseOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Ticket</span>
          </button>
        </div>
      </div>

      {/* 3 Simple Summary Cards */}
      <section className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
          <span className="text-xs text-on-surface-variant">Open Issues</span>
          <p className="font-display text-2xl font-bold text-on-surface mt-1 tabular-nums">
            {openCount}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
          <span className="text-xs text-on-surface-variant">Urgent</span>
          <p className="font-display text-2xl font-bold text-error mt-1 tabular-nums">
            {urgentCount}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4">
          <span className="text-xs text-on-surface-variant">Fixed</span>
          <p className="font-display text-2xl font-bold text-secondary mt-1 tabular-nums">
            {fixedCount}
          </p>
        </div>
      </section>

      {tab === 'audit' ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant text-xs text-on-surface-variant bg-surface-container-low">
                <th className="py-3 px-4 font-semibold">Time</th>
                <th className="py-3 px-4 font-semibold">Ticket</th>
                <th className="py-3 px-4 font-semibold">By</th>
                <th className="py-3 px-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/60 text-xs sm:text-sm">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-container-low/50">
                  <td className="py-3 px-4 font-mono text-xs text-on-surface-variant tabular-nums whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-secondary whitespace-nowrap">
                    {log.ticketId}
                  </td>
                  <td className="py-3 px-4 font-medium">{log.actor}</td>
                  <td className="py-3 px-4 text-on-surface-variant">{log.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          {/* Filter + Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between mb-5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-2.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by ID, location, or problem..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-surface-container-lowest border border-outline-variant rounded-xl self-start">
              {(
                [
                  { id: 'open', label: 'Open' },
                  { id: 'resolved', label: 'Fixed' },
                  { id: 'all', label: 'All' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    statusFilter === f.id
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Master-Detail Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Ticket List */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              {filteredTickets.length === 0 ? (
                <div className="p-6 rounded-2xl bg-surface-container-lowest border border-outline-variant text-center text-sm text-on-surface-variant">
                  No tickets match your filter.
                </div>
              ) : (
                filteredTickets.map((t) => {
                  const selected = activeTicket?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onSelectTicket(t.id)}
                      className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-surface-container border-primary'
                          : 'bg-surface-container-lowest border-outline-variant hover:bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-mono font-bold text-secondary">{t.shortId}</span>
                        <span
                          className={`font-semibold ${
                            t.urgency === 'high' ? 'text-error' : 'text-on-surface-variant'
                          }`}
                        >
                          {t.urgencyLabel} · {t.status}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-on-surface">{t.shortTitle}</h3>
                      <p className="text-xs text-on-surface-variant mt-1 truncate">
                        {t.locationSummary} · {t.departmentDisplay}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {/* Selected Ticket Action Panel */}
            {activeTicket && (
              <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant rounded-2xl p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-2 pb-4 border-b border-outline-variant">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
                    <span className="font-mono font-bold text-secondary">
                      {activeTicket.id} · {activeTicket.categoryLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {activeTicket.reportedAt}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-on-surface">
                    {activeTicket.title}
                  </h2>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    {activeTicket.description}
                  </p>
                </div>

                {/* Quick Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-on-surface-variant">
                      Assigned Team
                    </label>
                    <select
                      value={activeTicket.department}
                      onChange={(e) =>
                        onReassignDept(activeTicket.id, e.target.value as DepartmentUnit)
                      }
                      className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-xs font-semibold text-on-surface"
                    >
                      <option value="Estate Office">Estate Office</option>
                      <option value="IT Services">IT Services</option>
                      <option value="Health & Hygiene">Health &amp; Hygiene</option>
                      <option value="Academic Affairs">Academic Affairs</option>
                      <option value="Student Welfare">Student Welfare</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-on-surface-variant">
                      Priority
                    </label>
                    <select
                      value={activeTicket.urgency}
                      onChange={(e) =>
                        onChangePriority(activeTicket.id, e.target.value as UrgencyLevel)
                      }
                      className="px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-xs font-semibold text-on-surface"
                    >
                      <option value="high">Urgent</option>
                      <option value="medium">Important</option>
                      <option value="low">Normal</option>
                    </select>
                  </div>

                  <div className="flex flex-col justify-end">
                    <button
                      type="button"
                      disabled={activeTicket.status === 'Resolved'}
                      onClick={() => onMarkResolved(activeTicket.id)}
                      className="w-full py-2 px-3 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {activeTicket.status === 'Resolved' ? 'Marked Fixed' : 'Mark as Fixed'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Reporter Summary */}
                <div className="p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/60 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-secondary shrink-0" />
                    <span className="font-semibold text-on-surface">
                      {activeTicket.reporterName}
                    </span>
                    <span className="text-on-surface-variant">({activeTicket.reporterReg})</span>
                  </div>
                  <span className="text-on-surface-variant">{activeTicket.locationSummary}</span>
                </div>

                {/* Reply to Student */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-on-surface">Reply to Student</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyInput}
                      onChange={(e) => setReplyInput(e.target.value)}
                      placeholder="Send a status update to the student..."
                      className="flex-1 px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-on-surface-variant/60"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!replyInput.trim()) return;
                        onSendStudentDispatch(activeTicket.id, replyInput.trim(), false);
                        setReplyInput('');
                      }}
                      className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send</span>
                    </button>
                  </div>
                </div>

                {/* Staff Notes */}
                <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
                  <span className="text-xs font-bold text-on-surface">
                    Staff Notes ({activeTicket.staffNotes.length})
                  </span>
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {activeTicket.staffNotes.map((n) => (
                      <div
                        key={n.id}
                        className="p-2.5 rounded-lg bg-surface-container-low text-xs"
                      >
                        <div className="flex justify-between text-on-surface-variant mb-0.5">
                          <span className="font-semibold text-on-surface">{n.author}</span>
                          <span>{n.timestamp}</span>
                        </div>
                        <p className="text-on-surface-variant">{n.content}</p>
                      </div>
                    ))}
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!staffNoteInput.trim()) return;
                      onAddStaffNote(activeTicket.id, staffNoteInput.trim());
                      setStaffNoteInput('');
                    }}
                    className="flex gap-2 mt-1"
                  >
                    <input
                      type="text"
                      value={staffNoteInput}
                      onChange={(e) => setStaffNoteInput(e.target.value)}
                      placeholder="Add internal note..."
                      className="flex-1 px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-xs text-on-surface"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant text-xs font-semibold text-on-surface cursor-pointer"
                    >
                      Save Note
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      {/* Add Manual Ticket Modal */}
      {newCaseOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCaseTitle.trim()) return;
              onCreateManualTriage(newCaseTitle.trim(), newCaseDept, newCaseUrgency);
              setNewCaseTitle('');
              setNewCaseOpen(false);
            }}
            className="bg-surface-container-lowest border border-outline-variant rounded-2xl max-w-md w-full p-6 flex flex-col gap-4"
          >
            <h3 className="font-display text-lg font-bold text-on-surface">
              Add Walk-In / Phone Ticket
            </h3>
            <input
              type="text"
              required
              value={newCaseTitle}
              onChange={(e) => setNewCaseTitle(e.target.value)}
              placeholder="Short summary of the issue..."
              className="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-sm text-on-surface"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={newCaseDept}
                onChange={(e) => setNewCaseDept(e.target.value as DepartmentUnit)}
                className="px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-xs font-semibold text-on-surface"
              >
                <option value="Estate Office">Estate Office</option>
                <option value="IT Services">IT Services</option>
                <option value="Health & Hygiene">Health &amp; Hygiene</option>
                <option value="Academic Affairs">Academic Affairs</option>
                <option value="Student Welfare">Student Welfare</option>
              </select>
              <select
                value={newCaseUrgency}
                onChange={(e) => setNewCaseUrgency(e.target.value as UrgencyLevel)}
                className="px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-xs font-semibold text-on-surface"
              >
                <option value="high">Urgent</option>
                <option value="medium">Important</option>
                <option value="low">Normal</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewCaseOpen(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-bold cursor-pointer"
              >
                Create Ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
