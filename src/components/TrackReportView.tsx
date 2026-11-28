import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flag,
  ImagePlus,
  MessageSquare,
  Paperclip,
  Search,
  Send,
  Star,
  ThumbsUp,
  X,
} from 'lucide-react';
import { Ticket } from '../types/uniresolve';
import { SafeImage } from './SafeImage';

interface TrackReportViewProps {
  tickets: Ticket[];
  selectedTicketId: string;
  onSelectTicket: (ticketId: string) => void;
  onAddDialogueMessage: (ticketId: string, body: string, attachmentName?: string) => void;
  onSignOffResolution: (ticketId: string, rating: number) => void;
  onRequestReinspection: (ticketId: string, reason: string) => void;
  onEscalateToOmbuds: (ticketId: string, reason: string) => void;
  onNotify: (title: string, message: string) => void;
}

export const TrackReportView: React.FC<TrackReportViewProps> = ({
  tickets,
  selectedTicketId,
  onSelectTicket,
  onAddDialogueMessage,
  onSignOffResolution,
  onRequestReinspection,
  onEscalateToOmbuds,
  onNotify,
}) => {
  const [pinLookup, setPinLookup] = useState('');
  const [replyText, setReplyText] = useState('');
  const [pendingAttachmentName, setPendingAttachmentName] = useState<string | undefined>(undefined);
  const [copiedPin, setCopiedPin] = useState(false);
  const [rating, setRating] = useState<number>(4);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(null);
  const [escalateOpen, setEscalateOpen] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const ticket = useMemo(
    () => tickets.find((t) => t.id === selectedTicketId) || tickets[0],
    [tickets, selectedTicketId]
  );

  const handlePinSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = pinLookup.trim().toLowerCase();
    if (!q) return;
    const match = tickets.find(
      (t) =>
        t.id.toLowerCase().includes(q) ||
        t.shortId.toLowerCase().includes(q) ||
        t.trackingPin.toLowerCase().includes(q)
    );
    if (match) {
      onSelectTicket(match.id);
      setPinLookup('');
    } else {
      onNotify('Not Found', 'No report matched that Ticket ID or Tracking Pin.');
    }
  };

  const handleCopyPin = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(ticket.trackingPin).catch(() => {});
    }
    setCopiedPin(true);
    onNotify('Pin Copied', `${ticket.trackingPin} copied to clipboard.`);
    setTimeout(() => setCopiedPin(false), 1800);
  };

  const handleSendReply = () => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onAddDialogueMessage(ticket.id, trimmed, pendingAttachmentName);
    setReplyText('');
    setPendingAttachmentName(undefined);
    onNotify('Message Sent', 'Your reply was added to this report.');
  };

  const steps = [
    { num: 1, label: 'Sent', ts: ticket.stageTimestamps.submitted },
    { num: 2, label: 'Reviewing', ts: ticket.stageTimestamps.triage },
    { num: 3, label: 'Fixing', ts: ticket.stageTimestamps.inProgress },
    { num: 4, label: 'Fixed', ts: ticket.stageTimestamps.resolved },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface">
            My Reports
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Check the status of your complaints and message the team handling them.
          </p>
        </div>

        <form onSubmit={handlePinSearch} className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-2.5" />
          <input
            type="search"
            value={pinLookup}
            onChange={(e) => setPinLookup(e.target.value)}
            placeholder="Find by ID or Pin..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant text-xs sm:text-sm text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </form>
      </div>

      {/* Simple Horizontal Ticket Switcher */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6">
        {tickets.map((t) => {
          const active = t.id === ticket.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTicket(t.id)}
              className={`px-3.5 py-2 rounded-xl border text-left transition-colors shrink-0 cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary border-primary'
                  : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:bg-surface-container'
              }`}
            >
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-bold">{t.shortId}</span>
                <span className={active ? 'text-primary-fixed' : 'text-on-surface-variant'}>
                  · {t.status}
                </span>
              </div>
              <div
                className={`text-xs font-medium truncate max-w-[180px] mt-0.5 ${
                  active ? 'text-white' : 'text-on-surface-variant'
                }`}
              >
                {t.shortTitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Ticket Overview + 4-Step Progress */}
      <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant mb-1.5">
              <span className="font-mono font-bold text-secondary">{ticket.id}</span>
              <span>·</span>
              <span>{ticket.categoryLabel}</span>
              <span>·</span>
              <span>{ticket.locationSummary}</span>
              <span>·</span>
              <span className={ticket.urgency === 'high' ? 'text-error font-semibold' : ''}>
                {ticket.urgencyLabel}
              </span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-on-surface text-balance">
              {ticket.title}
            </h2>
            <p className="text-sm text-on-surface-variant mt-2 max-w-3xl leading-relaxed">
              {ticket.description}
            </p>
          </div>

          <div className="flex flex-col gap-2 bg-surface-container-low p-4 rounded-xl border border-outline-variant/60 shrink-0 min-w-[210px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-on-surface-variant font-semibold">
                Tracking Pin
              </span>
              <button
                type="button"
                onClick={handleCopyPin}
                className="text-secondary hover:text-on-surface p-1 cursor-pointer"
                title="Copy Pin"
              >
                {copiedPin ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <code className="font-mono text-sm font-bold text-on-surface">
              {ticket.trackingPin}
            </code>
            <span className="text-xs text-on-surface-variant">{ticket.reportedAt}</span>
          </div>
        </div>

        {/* Simple 4-Step Progress Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {steps.map((s) => {
            const done = ticket.stage > s.num || (ticket.stage === 4 && s.num === 4);
            const current = ticket.stage === s.num && ticket.stage < 4;
            return (
              <div
                key={s.num}
                className={`p-3.5 rounded-xl border ${
                  current
                    ? 'bg-primary text-on-primary border-primary'
                    : done
                      ? 'bg-surface-container-low text-on-surface border-outline-variant'
                      : 'bg-surface-container-low/40 text-on-surface-variant border-outline-variant/40'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="tabular-nums">
                    {s.num}. {s.label}
                  </span>
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-secondary" />
                  ) : current ? (
                    <Clock className="w-4 h-4 text-white" />
                  ) : null}
                </div>
                <p
                  className={`text-[11px] mt-1 truncate ${
                    current ? 'text-primary-fixed' : 'text-on-surface-variant'
                  }`}
                >
                  {s.ts}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Updates & Messages (7 cols) */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-2xl border border-outline-variant p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-secondary" />
              <h3 className="font-display text-base font-bold text-on-surface">
                Updates &amp; Messages
              </h3>
            </div>
            <span className="text-xs text-on-surface-variant">{ticket.dialogue.length} messages</span>
          </div>

          <div className="flex flex-col gap-3 max-h-[380px] overflow-y-auto pr-1">
            {ticket.dialogue.map((msg) => {
              const isStudent = msg.senderType === 'student';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isStudent ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 text-[11px] text-on-surface-variant mb-1">
                    <span className="font-semibold text-on-surface">{msg.senderName}</span>
                    <span>·</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <div
                    className={`max-w-[88%] p-3.5 rounded-xl text-sm leading-relaxed ${
                      isStudent
                        ? 'bg-primary text-on-primary rounded-tr-none'
                        : 'bg-surface-container-low text-on-surface border border-outline-variant/60 rounded-tl-none'
                    }`}
                  >
                    {msg.body}
                  </div>
                  {msg.attachment && (
                    <span className="mt-1 inline-flex items-center gap-1 text-xs text-secondary">
                      <Paperclip className="w-3 h-3" />
                      {msg.attachment.name}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Reply Composer */}
          <div className="pt-3 border-t border-outline-variant">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPendingAttachmentName(f.name);
              }}
            />
            <div className="bg-surface-container-low border border-outline-variant rounded-xl p-3">
              <textarea
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply or add extra details..."
                className="w-full bg-transparent resize-none outline-none text-sm text-on-surface placeholder:text-on-surface-variant/70"
              />
              {pendingAttachmentName && (
                <div className="flex items-center justify-between text-xs text-secondary py-1">
                  <span>Attached: {pendingAttachmentName}</span>
                  <button
                    type="button"
                    onClick={() => setPendingAttachmentName(undefined)}
                    className="text-on-surface-variant hover:text-error cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Attach file</span>
                </button>
                <button
                  type="button"
                  onClick={handleSendReply}
                  className="px-4 py-1.5 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Details, Photos & Confirm Fixed (5 cols) */}
        <aside className="lg:col-span-5 flex flex-col gap-5">
          {/* Assigned Team */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-5 space-y-2.5 text-sm">
            <h3 className="font-display text-base font-bold text-on-surface mb-1">
              Assigned Team
            </h3>
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-on-surface-variant">Department</span>
              <span className="font-semibold text-on-surface">{ticket.departmentDisplay}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-on-surface-variant">Contact Person</span>
              <span className="font-semibold text-on-surface">{ticket.assignedSpecialist}</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-on-surface-variant">Target Time</span>
              <span className="font-semibold text-secondary tabular-nums">
                {ticket.slaRemainingLabel}
              </span>
            </div>
          </div>

          {/* Attached Photos (if any) */}
          {ticket.attachments.length > 0 && (
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-5">
              <h3 className="font-display text-base font-bold text-on-surface mb-3">
                Photos ({ticket.attachments.length})
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                {ticket.attachments.map((att) => (
                  <button
                    key={att.id}
                    type="button"
                    onClick={() => setLightboxImage({ url: att.url, caption: att.caption })}
                    className="rounded-lg overflow-hidden h-20 bg-surface-container border border-outline-variant/60 cursor-pointer"
                  >
                    <SafeImage
                      src={att.url}
                      alt={att.caption}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Simple Resolution Feedback */}
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-5">
            <h3 className="font-display text-base font-bold text-on-surface">
              {ticket.signedOff ? 'Marked as Fixed' : 'Was this problem fixed?'}
            </h3>
            <p className="text-xs text-on-surface-variant mt-1 mb-3">
              {ticket.signedOff
                ? `You rated this resolution ${ticket.rating || rating} out of 5.`
                : 'Rate the fix and confirm once everything works properly.'}
            </p>

            <div className="flex items-center gap-1.5 mb-4">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (ticket.signedOff ? ticket.rating || rating : rating);
                return (
                  <button
                    key={star}
                    type="button"
                    disabled={ticket.signedOff}
                    onClick={() => setRating(star)}
                    aria-label={`${star} stars`}
                    className="cursor-pointer disabled:cursor-default"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        active ? 'text-secondary fill-secondary' : 'text-outline'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {!ticket.signedOff && (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onSignOffResolution(ticket.id, rating)}
                  className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span>Confirm Fixed</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onRequestReinspection(ticket.id, 'Student reported that the issue is not fixed yet.')
                  }
                  className="w-full py-2 rounded-xl bg-surface-container-low hover:bg-surface-container border border-outline-variant text-xs font-semibold text-on-surface cursor-pointer"
                >
                  Still Not Fixed — Reopen
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setEscalateOpen(true)}
            className="text-xs text-error hover:underline font-semibold inline-flex items-center gap-1.5 self-start cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
            <span>
              {ticket.escalatedToOmbuds
                ? 'Escalated to Campus Ombuds'
                : 'Taking too long? Escalate issue'}
            </span>
          </button>
        </aside>
      </div>

      {/* Photo Lightbox */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-2xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant">
              <span className="text-sm font-bold text-on-surface">{lightboxImage.caption}</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1 rounded-lg hover:bg-surface-container cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <SafeImage
              src={lightboxImage.url}
              alt={lightboxImage.caption}
              className="w-full max-h-[70vh] object-contain bg-black"
            />
          </div>
        </div>
      )}

      {/* Escalate Modal */}
      {escalateOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl max-w-md w-full p-6 shadow-xl flex flex-col gap-4">
            <h3 className="font-display text-lg font-bold text-error">
              Escalate {ticket.shortId}
            </h3>
            <p className="text-xs sm:text-sm text-on-surface-variant">
              Let the Campus Ombudsman know why this issue needs urgent attention.
            </p>
            <textarea
              rows={3}
              value={escalateReason}
              onChange={(e) => setEscalateReason(e.target.value)}
              placeholder="Write a brief reason..."
              className="w-full p-3 rounded-xl bg-surface-container-low border border-outline-variant text-sm text-on-surface"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEscalateOpen(false)}
                className="px-4 py-2 rounded-lg bg-surface-container text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onEscalateToOmbuds(ticket.id, escalateReason.trim() || 'Requested urgent review.');
                  setEscalateReason('');
                  setEscalateOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-error text-on-error text-xs font-bold cursor-pointer"
              >
                Send Escalation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
