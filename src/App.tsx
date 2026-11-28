/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Check, Phone, ShieldAlert, X } from 'lucide-react';
import { AppFooter } from './components/AppFooter';
import { AppHeader } from './components/AppHeader';
import { FileComplaintView } from './components/FileComplaintView';
import { LoginView } from './components/LoginView';
import { StaffPortalView } from './components/StaffPortalView';
import { TrackReportView } from './components/TrackReportView';
import { TransparencyView } from './components/TransparencyView';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_DUPLICATE_RADAR,
  INITIAL_TICKETS,
} from './data/initialData';
import {
  AuditLogEntry,
  DepartmentUnit,
  DuplicateRadarItem,
  PageView,
  StudentSession,
  Ticket,
  UrgencyLevel,
} from './types/uniresolve';

const STORAGE_KEY = 'uniresolve_state_v1';
const SESSION_KEY = 'uniresolve_student_session_v1';

interface ToastState {
  title: string;
  message: string;
  visible: boolean;
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.tickets) && parsed.tickets.length > 0) {
        return parsed as {
          tickets: Ticket[];
          duplicateRadar: DuplicateRadarItem[];
          auditLogs: AuditLogEntry[];
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    tickets: INITIAL_TICKETS,
    duplicateRadar: INITIAL_DUPLICATE_RADAR,
    auditLogs: INITIAL_AUDIT_LOGS,
  };
}

function loadStudentSession(): StudentSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name && parsed.registrationNumber) {
        return parsed as StudentSession;
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function App() {
  const initial = loadInitialState();
  const initialSession = loadStudentSession();
  const [studentSession, setStudentSession] = useState<StudentSession | null>(initialSession);
  const [currentPage, setCurrentPage] = useState<PageView>(
    initialSession ? 'new-report' : 'login'
  );
  const [tickets, setTickets] = useState<Ticket[]>(initial.tickets);
  const [duplicateRadar, setDuplicateRadar] = useState<DuplicateRadarItem[]>(
    initial.duplicateRadar
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initial.auditLogs);
  const [selectedTicketId, setSelectedTicketId] = useState<string>(
    initial.tickets[0]?.id || 'TKT-2024-8842'
  );
  const [securityModalOpen, setSecurityModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>({ title: '', message: '', visible: false });

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tickets, duplicateRadar, auditLogs })
      );
    } catch {
      // ignore storage errors
    }
  }, [tickets, duplicateRadar, auditLogs]);

  const showToast = (title: string, message: string) => {
    setToast({ title, message, visible: true });
    window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 4000);
  };

  const appendAuditLog = (
    ticketId: string,
    actor: string,
    action: string,
    classification: AuditLogEntry['classification'] = 'SYSTEM'
  ) => {
    const now = new Date();
    const ts = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 8)}`;
    const hash = `sha256:${Math.random().toString(16).slice(2, 6)}...${Math.random()
      .toString(16)
      .slice(2, 6)}`;
    setAuditLogs((prev) => [
      { id: `aud-${Date.now()}`, timestamp: ts, ticketId, actor, action, hash, classification },
      ...prev,
    ]);
  };

  const handleNavigate = (page: PageView, ticketId?: string) => {
    if (ticketId) {
      setSelectedTicketId(ticketId);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogin = (session: StudentSession, remember: boolean) => {
    setStudentSession(session);
    if (remember) {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      } catch {
        // ignore storage errors
      }
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    setCurrentPage('new-report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      `Welcome, ${session.name}`,
      `UMS session active for Reg #${session.registrationNumber}.`
    );
  };

  const handleSignOut = () => {
    localStorage.removeItem(SESSION_KEY);
    setStudentSession(null);
    setCurrentPage('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Signed Out', 'Your student UMS session has been closed.');
  };

  const handleUpvoteDuplicate = (id: string) => {
    setDuplicateRadar((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const already = Boolean(item.upvotedByMe);
        showToast(
          already ? 'Endorsement Removed' : 'Support Registered',
          `${item.code} ${already ? 'un-upvoted' : 'upvoted to prioritize dispatch'}.`
        );
        return {
          ...item,
          upvotes: already ? item.upvotes - 1 : item.upvotes + 1,
          upvotedByMe: !already,
        };
      })
    );
  };

  const handleSubmitComplaint = (newTicket: Ticket) => {
    setTickets((prev) => [newTicket, ...prev]);
    setSelectedTicketId(newTicket.id);
    appendAuditLog(
      newTicket.id,
      newTicket.identityMode === 'anonymous' ? 'Zero-Knowledge Gateway' : 'Student #0841',
      `Created new ${newTicket.categoryLabel} ticket (${newTicket.urgencyLabel})`,
      newTicket.confidential ? 'FERPA-L4' : 'SYSTEM'
    );
    showToast(
      'Submission Logged',
      `Reference ${newTicket.trackingPin} generated and queued for triage.`
    );
  };

  const handleAddDialogueMessage = (
    ticketId: string,
    body: string,
    attachmentName?: string
  ) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              dialogue: [
                ...t.dialogue,
                {
                  id: `msg-${Date.now()}`,
                  senderType: 'student',
                  senderName: `You (${t.reporterAlias})`,
                  initials: 'ME',
                  timestamp: `Today ${nowTime}`,
                  body,
                  statusNote: 'Delivered to Assigned Resolver',
                  attachment: attachmentName ? { name: attachmentName, size: '1.2 MB' } : undefined,
                },
              ],
            }
          : t
      )
    );
    appendAuditLog(ticketId, 'Reporter Session', 'Posted encrypted dialogue reply', 'SYSTEM');
  };

  const handleSignOffResolution = (ticketId: string, rating: number) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'Resolved',
              stage: 4,
              slaPercent: 100,
              slaRemainingLabel: 'Verified & Closed',
              rating,
              signedOff: true,
              stageTimestamps: {
                ...t.stageTimestamps,
                resolved: `Today, ${nowTime} • Signed Off`,
              },
            }
          : t
      )
    );
    appendAuditLog(
      ticketId,
      'Reporter Sign-Off',
      `Confirmed resolution with ${rating}.0 / 5.0 rating`,
      'SYSTEM'
    );
    showToast('Resolution Confirmed', `Case ${ticketId} marked Verified & Closed.`);
  };

  const handleRequestReinspection = (ticketId: string, reason: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'In Progress',
              stage: 3,
              signedOff: false,
              dialogue: [
                ...t.dialogue,
                {
                  id: `msg-${Date.now()}`,
                  senderType: 'student',
                  senderName: `You (${t.reporterAlias})`,
                  initials: 'ME',
                  timestamp: `Today ${nowTime}`,
                  body: reason,
                  statusNote: 'Re-inspection Flagged',
                },
              ],
            }
          : t
      )
    );
    appendAuditLog(ticketId, 'Reporter Session', reason, 'FACILITIES');
    showToast('Follow-Up Logged', 'Assigned crew notified for re-inspection.');
  };

  const handleEscalateToOmbuds = (ticketId: string, reason: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              escalatedToOmbuds: true,
              urgency: 'high',
              urgencyLabel: 'High Urgency',
              staffNotes: [
                ...t.staffNotes,
                {
                  id: `note-${Date.now()}`,
                  author: 'Ombuds Escalation Trigger',
                  role: 'System Watchdog',
                  initials: 'OM',
                  timestamp: `Today ${nowTime}`,
                  content: `Student escalated case to Ombudsman Council: ${reason}`,
                },
              ],
            }
          : t
      )
    );
    appendAuditLog(ticketId, 'Ombuds Escalation', reason, 'OMBUDS');
    showToast('Escalated to Ombuds', `Dr. Eleanor Vance notified regarding ${ticketId}.`);
  };

  const handleAddStaffNote = (ticketId: string, content: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              staffNotes: [
                ...t.staffNotes,
                {
                  id: `note-${Date.now()}`,
                  author: 'Dr. Eleanor Vance',
                  role: 'Duty Ombudsperson',
                  initials: 'EV',
                  timestamp: `Today ${nowTime}`,
                  content,
                },
              ],
            }
          : t
      )
    );
    appendAuditLog(ticketId, 'Dr. Eleanor Vance', 'Appended signed staff audit note', 'FERPA-L4');
    showToast('Staff Note Signed', 'Internal log entry recorded in case ledger.');
  };

  const handleSendStudentDispatch = (ticketId: string, body: string, ccOmbuds: boolean) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              stage: t.stage < 3 ? 3 : t.stage,
              status: t.status === 'New / Unassigned' ? 'In Progress' : t.status,
              dialogue: [
                ...t.dialogue,
                {
                  id: `msg-${Date.now()}`,
                  senderType: 'staff',
                  senderName: 'Marcus Vance',
                  senderRole: t.departmentDisplay,
                  initials: 'MV',
                  timestamp: `Today ${nowTime}`,
                  body,
                  statusNote: ccOmbuds ? 'Sent · CC Ombudsman' : 'Sent via Official Relay',
                },
              ],
            }
          : t
      )
    );
    appendAuditLog(
      ticketId,
      'Staff Resolver Dispatch',
      'Transmitted official update to complainant',
      'FACILITIES'
    );
    showToast('Official Dispatch Sent', `Message delivered to ${ticketId} student dialogue.`);
  };

  const handleReassignDept = (ticketId: string, dept: DepartmentUnit) => {
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              department: dept,
              departmentDisplay: dept,
              stage: t.stage < 2 ? 2 : t.stage,
              status: t.status === 'New / Unassigned' ? 'In Review' : t.status,
            }
          : t
      )
    );
    appendAuditLog(ticketId, 'Dr. Eleanor Vance', `Reassigned ticket to ${dept}`, 'OMBUDS');
    showToast('Department Reassigned', `${ticketId} transferred to ${dept}.`);
  };

  const handleChangePriority = (ticketId: string, urgency: UrgencyLevel) => {
    const map: Record<UrgencyLevel, string> = {
      high: 'High Urgency',
      medium: 'Medium Priority',
      low: 'Low Priority',
    };
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId ? { ...t, urgency, urgencyLabel: map[urgency] } : t
      )
    );
    appendAuditLog(ticketId, 'Dr. Eleanor Vance', `Updated priority to ${map[urgency]}`, 'OMBUDS');
    showToast('Priority Updated', `${ticketId} set to ${map[urgency]}.`);
  };

  const handleMarkResolved = (ticketId: string) => {
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              status: 'Resolved',
              stage: 4,
              slaPercent: 100,
              slaRemainingLabel: 'Resolved by Staff',
              stageTimestamps: {
                ...t.stageTimestamps,
                resolved: `Today, ${nowTime}`,
              },
            }
          : t
      )
    );
    appendAuditLog(ticketId, 'Staff Resolver', 'Marked work order resolved', 'FACILITIES');
    showToast('Case Marked Resolved', `${ticketId} updated to Stage 04 Resolved.`);
  };

  const handleCreateManualTriage = (
    title: string,
    dept: DepartmentUnit,
    urgency: UrgencyLevel
  ) => {
    const num = Math.floor(8900 + Math.random() * 999);
    const id = `TKT-2024-${num}`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const urgencyLabel =
      urgency === 'high' ? 'High Urgency' : urgency === 'medium' ? 'Medium Priority' : 'Low Priority';
    const manualTicket: Ticket = {
      id,
      shortId: `TKT-${num}`,
      trackingPin: `UNR-${num}-TEL`,
      title,
      shortTitle: title.slice(0, 48),
      description: `${title} (Logged via Student Desk Telephone / Walk-in Triage Ext. 3100).`,
      category: dept === 'IT Services' ? 'technology' : dept === 'Academic Affairs' ? 'academic' : 'facilities',
      categoryLabel: dept,
      urgency,
      urgencyLabel,
      status: 'In Review',
      stage: 2,
      confidential: dept === 'Academic Affairs' || dept === 'Student Welfare',
      identityMode: 'official',
      reporterName: 'Walk-in / Phone Intake',
      reporterReg: 'Logged by Duty Desk',
      reporterChannel: 'Telephone Ext. 3100',
      reporterEmail: 'desk-intake@uni.edu',
      reporterAlias: 'Caller #3100',
      zone: 'central',
      building: 'Campus Operations',
      floor: 'Ground Floor',
      room: 'Sector Triage',
      locationSummary: 'Campus Desk Intake',
      gridRef: 'Manual Dispatch',
      department: dept,
      departmentDisplay: dept,
      assignedSpecialist: 'Dr. Eleanor Vance',
      dispatchedTrade: 'Duty Desk Assignment',
      officePhone: 'Ext. 3100',
      reportedAt: `Today • ${nowTime}`,
      loggedAgo: 'Logged just now',
      slaRemainingLabel: urgency === 'high' ? '6 Hours Remaining' : '24 Hours Remaining',
      slaPercent: 25,
      slaTargetCycle: 'Target resolution cycle: 24h',
      mergedReports: [],
      tags: ['Manual Triage', dept],
      attachments: [],
      dialogue: [],
      staffNotes: [
        {
          id: `note-${Date.now()}`,
          author: 'Dr. Eleanor Vance',
          role: 'Duty Ombudsperson',
          initials: 'EV',
          timestamp: `Today ${nowTime}`,
          content: `Manual intake logged and routed to ${dept}.`,
        },
      ],
      stageTimestamps: {
        submitted: `Today, ${nowTime}`,
        triage: `Today, ${nowTime}`,
        inProgress: 'Pending dispatch',
        resolved: 'Pending completion',
      },
    };
    setTickets((prev) => [manualTicket, ...prev]);
    setSelectedTicketId(manualTicket.id);
    appendAuditLog(manualTicket.id, 'Dr. Eleanor Vance', `Created manual triage entry`, 'OMBUDS');
    showToast('Manual Case Logged', `${manualTicket.shortId} added to active triage stream.`);
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setTickets(INITIAL_TICKETS);
    setDuplicateRadar(INITIAL_DUPLICATE_RADAR);
    setAuditLogs(INITIAL_AUDIT_LOGS);
    setSelectedTicketId(INITIAL_TICKETS[0].id);
    showToast('Sample Data Restored', 'All tickets, dialogues, and metrics reset to defaults.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      {currentPage === 'login' ? (
        <LoginView
          onLogin={handleLogin}
          onNavigatePublic={(page) => handleNavigate(page)}
        />
      ) : (
        <>
          <AppHeader
            currentPage={currentPage}
            onNavigate={handleNavigate}
            onOpenSecurityModal={() => setSecurityModalOpen(true)}
            onResetDemo={handleResetDemo}
            studentSession={studentSession}
            onSignOut={handleSignOut}
          />
          <main className="w-full pt-16 flex-1 bg-surface">
            {currentPage === 'new-report' && (
              <FileComplaintView
                studentSession={studentSession}
                duplicateRadar={duplicateRadar}
                onUpvoteDuplicate={handleUpvoteDuplicate}
                onSubmitComplaint={handleSubmitComplaint}
                onTrackTicket={(id) => handleNavigate('track-my-reports', id)}
                onNotify={showToast}
              />
            )}
            {currentPage === 'track-my-reports' && (
              <TrackReportView
                tickets={tickets}
                selectedTicketId={selectedTicketId}
                onSelectTicket={setSelectedTicketId}
                onAddDialogueMessage={handleAddDialogueMessage}
                onSignOffResolution={handleSignOffResolution}
                onRequestReinspection={handleRequestReinspection}
                onEscalateToOmbuds={handleEscalateToOmbuds}
                onNotify={showToast}
              />
            )}
            {currentPage === 'staff-resolver-portal' && (
              <StaffPortalView
                tickets={tickets}
                auditLogs={auditLogs}
                selectedTicketId={selectedTicketId}
                onSelectTicket={setSelectedTicketId}
                onAddStaffNote={handleAddStaffNote}
                onSendStudentDispatch={handleSendStudentDispatch}
                onReassignDept={handleReassignDept}
                onChangePriority={handleChangePriority}
                onMarkResolved={handleMarkResolved}
                onCreateManualTriage={handleCreateManualTriage}
              />
            )}
            {currentPage === 'campus-transparency' && (
              <TransparencyView
                tickets={tickets}
                onNavigateNewReport={() => handleNavigate('new-report')}
                onNotify={showToast}
              />
            )}
          </main>
          <AppFooter />
        </>
      )}

      {/* Campus Security Emergency Info Modal */}
      {securityModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-md w-full p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-error">
                <ShieldAlert className="w-5 h-5" />
                <h3 className="font-display text-lg font-bold text-on-surface">
                  Campus Emergency Dispatch
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSecurityModalOpen(false)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
              For urgent safety threats, fire, or medical emergencies, contact 24/7 Campus Dispatch immediately instead of submitting an online report.
            </p>
            <div className="space-y-2 text-xs sm:text-sm">
              <div className="p-3 rounded-lg bg-error-container border border-error/25 flex items-center justify-between">
                <span className="font-bold text-on-error-container">Campus Security Dispatch</span>
                <a
                  href="tel:4444"
                  className="font-mono font-bold text-error inline-flex items-center gap-1 hover:underline"
                >
                  <Phone className="w-3.5 h-3.5" /> Ext. 4444
                </a>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/60 flex items-center justify-between">
                <span className="font-semibold text-on-surface">Campus Police Direct Line</span>
                <a href="tel:5550199" className="font-mono font-bold text-secondary hover:underline">
                  (555) 0199
                </a>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low border border-outline-variant/60 flex items-center justify-between">
                <span className="font-semibold text-on-surface">Student Care Desk</span>
                <span className="font-mono font-semibold text-on-surface-variant">Ext. 3100</span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSecurityModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-bold cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast Notification */}
      <div
        aria-live="polite"
        className={`fixed bottom-5 right-5 z-50 transition-all duration-200 ${
          toast.visible
            ? 'translate-y-0 opacity-100'
            : 'translate-y-12 opacity-0 pointer-events-none'
        }`}
      >
        <div className="bg-surface-container-lowest border border-outline-variant text-on-surface px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 max-w-sm">
          <div className="w-7 h-7 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs sm:text-sm font-bold text-on-surface">{toast.title}</span>
            <span className="text-xs text-on-surface-variant truncate">{toast.message}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
