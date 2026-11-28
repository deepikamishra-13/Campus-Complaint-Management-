import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Droplets,
  Home,
  ImagePlus,
  MoreHorizontal,
  Send,
  ShieldAlert,
  Sparkles,
  Wifi,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { IMAGES } from '../data/initialData';
import {
  AttachmentItem,
  DuplicateRadarItem,
  IssueCategory,
  StudentSession,
  Ticket,
  UrgencyLevel,
} from '../types/uniresolve';
import { SafeImage } from './SafeImage';

interface FileComplaintViewProps {
  studentSession: StudentSession | null;
  duplicateRadar: DuplicateRadarItem[];
  onUpvoteDuplicate: (id: string) => void;
  onSubmitComplaint: (ticket: Ticket) => void;
  onTrackTicket: (ticketId: string) => void;
  onNotify: (title: string, message: string) => void;
}

interface ProblemOption {
  id: string;
  label: string;
  hint: string;
  category: IssueCategory;
  icon: React.ComponentType<{ className?: string }>;
}

const PROBLEM_OPTIONS: ProblemOption[] = [
  { id: 'maintenance', label: 'Maintenance', hint: 'Desks, doors, locks', category: 'facilities', icon: Wrench },
  { id: 'cleanliness', label: 'Cleanliness', hint: 'Restrooms, trash, spills', category: 'hygiene', icon: Sparkles },
  { id: 'wifi', label: 'Wi-Fi & IT', hint: 'Internet, projectors, PCs', category: 'technology', icon: Wifi },
  { id: 'safety', label: 'Safety', hint: 'Hazards, lighting, security', category: 'safety', icon: ShieldAlert },
  { id: 'electricity', label: 'Electricity & AC', hint: 'Fans, outlets, cooling', category: 'facilities', icon: Zap },
  { id: 'water', label: 'Water & Plumbing', hint: 'Coolers, leaks, drains', category: 'hygiene', icon: Droplets },
  { id: 'hostel', label: 'Hostel & Dining', hint: 'Rooms, laundry, mess', category: 'facilities', icon: Home },
  { id: 'other', label: 'Other Problem', hint: 'Academic or general issue', category: 'academic', icon: MoreHorizontal },
];

const QUICK_LOCATIONS = [
  'Science Block Hall 302',
  'Central Library Floor 2',
  'Student Center Dining',
  'East Residence Hall',
];

export const FileComplaintView: React.FC<FileComplaintViewProps> = ({
  studentSession,
  onSubmitComplaint,
  onTrackTicket,
  onNotify,
}) => {
  const [selectedProblem, setSelectedProblem] = useState<ProblemOption>(PROBLEM_OPTIONS[0]);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('medium');
  const [anonymous, setAnonymous] = useState(!studentSession);
  const [photo, setPhoto] = useState<AttachmentItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<Ticket | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoSelect = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setPhoto({
      id: `upload-${Date.now()}`,
      name: file.name,
      size: `${Math.max(0.1, file.size / (1024 * 1024)).toFixed(1)} MB`,
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : IMAGES.deskHinge,
      caption: file.name,
      exifScrubbed: true,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!location.trim()) {
      onNotify('Location Needed', 'Please enter where the problem is located.');
      return;
    }
    if (!description.trim()) {
      onNotify('Description Needed', 'Please write a short description of the problem.');
      return;
    }

    setIsSubmitting(true);

    const num = Math.floor(8900 + Math.random() * 999);
    const ticketId = `TKT-2024-${num}`;
    const shortId = `TKT-${num}`;
    const pin = `UNR-${num}-SEC`;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const cleanDesc = description.trim();
    const firstLine = cleanDesc.split(/[.!?\n]/)[0]?.trim() || cleanDesc;
    const title = firstLine.length > 72 ? `${firstLine.slice(0, 69)}...` : firstLine;

    const deptMap: Record<
      IssueCategory,
      { unit: Ticket['department']; display: string; specialist: string; trade: string; phone: string }
    > = {
      facilities: {
        unit: 'Estate Office',
        display: 'Facilities Team',
        specialist: 'Marcus Vance',
        trade: 'Maintenance & Electrical',
        phone: 'Ext. 2190',
      },
      technology: {
        unit: 'IT Services',
        display: 'IT & Wi-Fi Support',
        specialist: 'Elena Rostova',
        trade: 'Network & AV Support',
        phone: 'Ext. 2400',
      },
      hygiene: {
        unit: 'Health & Hygiene',
        display: 'Cleaning & Sanitation',
        specialist: 'Javier Perez',
        trade: 'Housekeeping & Water Care',
        phone: 'Ext. 2245',
      },
      academic: {
        unit: 'Academic Affairs',
        display: 'Academic Desk',
        specialist: 'Dr. Eleanor Vance',
        trade: 'Student Support',
        phone: 'Ext. 3010',
      },
      safety: {
        unit: 'Student Welfare',
        display: 'Campus Safety Team',
        specialist: 'Dr. Eleanor Vance',
        trade: 'Priority Safety Response',
        phone: 'Ext. 4444',
      },
    };

    const urgencyMap: Record<UrgencyLevel, string> = {
      low: 'Normal',
      medium: 'Important',
      high: 'Urgent',
    };

    const dept = deptMap[selectedProblem.category];
    const isAnon = anonymous || !studentSession;

    const newTicket: Ticket = {
      id: ticketId,
      shortId,
      trackingPin: pin,
      title: `${selectedProblem.label}: ${title}`,
      shortTitle: `${selectedProblem.label} — ${location.trim().slice(0, 28)}`,
      description: cleanDesc,
      category: selectedProblem.category,
      categoryLabel: selectedProblem.label,
      urgency,
      urgencyLabel: urgencyMap[urgency],
      status: selectedProblem.category === 'safety' ? 'In Review' : 'New / Unassigned',
      stage: selectedProblem.category === 'safety' ? 2 : 1,
      confidential: selectedProblem.category === 'safety' || isAnon,
      identityMode: isAnon ? 'anonymous' : 'official',
      reporterName: isAnon ? 'Anonymous Student' : studentSession?.name || 'Student',
      reporterReg: isAnon
        ? 'Identity Hidden'
        : `Reg #${studentSession?.registrationNumber || '2023-CS-0841'}`,
      reporterChannel: 'Web Form',
      reporterEmail: isAnon
        ? 'Anonymous'
        : `${(studentSession?.registrationNumber || 'student').toLowerCase()}@uni.edu`,
      reporterAlias: isAnon
        ? 'Anonymous Reporter'
        : `${studentSession?.name || 'Student'} (#${(studentSession?.registrationNumber || '0841').slice(-4)})`,
      zone: 'central',
      building: location.trim(),
      floor: 'Campus',
      room: location.trim(),
      locationSummary: location.trim(),
      gridRef: location.trim(),
      department: dept.unit,
      departmentDisplay: dept.display,
      assignedSpecialist: dept.specialist,
      dispatchedTrade: dept.trade,
      officePhone: dept.phone,
      reportedAt: `Today · ${nowTime}`,
      loggedAgo: 'Just now',
      slaRemainingLabel: urgency === 'high' ? '12 hrs target' : '24 hrs target',
      slaPercent: 20,
      slaTargetCycle: urgency === 'high' ? '12h target' : '24h target',
      mergedReports: [],
      tags: [selectedProblem.label],
      attachments: photo ? [photo] : [],
      dialogue: [
        {
          id: `msg-${Date.now()}`,
          senderType: 'staff',
          senderName: 'UniResolve',
          senderRole: dept.display,
          initials: 'UR',
          timestamp: `Today ${nowTime}`,
          body: `Your ${selectedProblem.label.toLowerCase()} report at "${location.trim()}" was received and sent to ${dept.display}.`,
          statusNote: 'Received',
        },
      ],
      staffNotes: [
        {
          id: `note-${Date.now()}`,
          author: 'Intake System',
          role: 'UniResolve',
          initials: 'UR',
          timestamp: `Today ${nowTime}`,
          content: `Logged ${selectedProblem.label} issue at ${location.trim()} (${urgencyMap[urgency]}).`,
        },
      ],
      stageTimestamps: {
        submitted: `Today, ${nowTime}`,
        triage: selectedProblem.category === 'safety' ? `Today, ${nowTime}` : 'Waiting',
        inProgress: 'Waiting',
        resolved: 'Waiting',
      },
    };

    window.setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedTicket(newTicket);
      onSubmitComplaint(newTicket);
      setLocation('');
      setDescription('');
      setPhoto(null);
    }, 300);
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-on-surface tracking-tight text-balance">
            Report a Campus Problem
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Choose a category, add where it happened, and describe the issue.
          </p>
        </div>

        <a
          href="tel:4444"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-error hover:underline whitespace-nowrap shrink-0"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Emergency? Call Ext. 4444</span>
        </a>
      </div>

      {submittedTicket && (
        <div className="mb-6 p-5 rounded-2xl bg-surface-container-low border border-primary/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-secondary shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-on-surface">
                Complaint Sent — {submittedTicket.shortId}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                Tracking Pin:{' '}
                <code className="font-mono font-bold text-secondary bg-surface-container px-2 py-0.5 rounded">
                  {submittedTicket.trackingPin}
                </code>{' '}
                · Sent to {submittedTicket.departmentDisplay}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSubmittedTicket(null)}
              className="px-3 py-2 rounded-lg bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onTrackTicket(submittedTicket.id)}
              className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-bold cursor-pointer"
            >
              View Progress
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 border border-outline-variant shadow-lg flex flex-col gap-6"
      >
        {/* 1. Category */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-on-surface">1. Category</label>
            <span className="text-xs text-secondary font-semibold">{selectedProblem.label}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {PROBLEM_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = selectedProblem.id === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedProblem(opt)}
                  className={`p-3 rounded-xl text-left border transition-all flex flex-col gap-1.5 cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface border-outline-variant/60 hover:bg-surface-container'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 ${active ? 'text-white' : 'text-secondary'}`}
                  />
                  <span className="text-xs sm:text-sm font-bold leading-tight">
                    {opt.label}
                  </span>
                  <span
                    className={`text-[11px] leading-snug ${
                      active ? 'text-primary-fixed' : 'text-on-surface-variant'
                    }`}
                  >
                    {opt.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Location */}
        <div className="flex flex-col gap-2">
          <label htmlFor="simple-location" className="text-sm font-bold text-on-surface">
            2. Location
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-3" />
            <input
              id="simple-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Where is it? (e.g. Science Block, Room 302)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] text-on-surface-variant mr-1">Quick pick:</span>
            {QUICK_LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocation(loc)}
                className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container border border-outline-variant/50 text-xs text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Description */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="simple-description" className="text-sm font-bold text-on-surface">
              3. Description
            </label>
            <div
              className="flex items-center gap-1 p-0.5 bg-surface-container-low rounded-lg border border-outline-variant/50"
              role="group"
              aria-label="Urgency"
            >
              {(
                [
                  { id: 'low', label: 'Normal' },
                  { id: 'medium', label: 'Important' },
                  { id: 'high', label: 'Urgent' },
                ] as { id: UrgencyLevel; label: string }[]
              ).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setUrgency(u.id)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    urgency === u.id
                      ? u.id === 'high'
                        ? 'bg-error text-on-error'
                        : 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="simple-description"
            rows={4}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what is broken, dirty, unsafe, or not working..."
            className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant text-sm text-on-surface placeholder:text-on-surface-variant/60 leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* 4. Optional Photo */}
        <div className="flex flex-col gap-2">
          <span className="text-sm font-bold text-on-surface">
            4. Photo <span className="font-normal text-on-surface-variant">(optional)</span>
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handlePhotoSelect(e.target.files)}
          />

          {photo ? (
            <div className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low border border-outline-variant gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <SafeImage
                  src={photo.url}
                  alt={photo.name}
                  className="w-14 h-14 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-on-surface truncate">
                    {photo.name}
                  </p>
                  <p className="text-xs text-on-surface-variant tabular-nums">{photo.size}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPhoto(null)}
                aria-label="Remove photo"
                className="p-2 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handlePhotoSelect(e.dataTransfer.files);
              }}
              className="p-4 rounded-xl bg-surface-container-low hover:bg-surface-container border border-dashed border-outline-variant transition-colors flex items-center justify-center gap-2.5 text-center cursor-pointer"
            >
              <ImagePlus className="w-5 h-5 text-secondary shrink-0" />
              <span className="text-xs sm:text-sm text-on-surface-variant">
                <strong className="text-on-surface">Add a photo</strong> or drag it here
              </span>
            </button>
          )}
        </div>

        {/* Submit */}
        <div className="pt-4 border-t border-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-on-surface-variant cursor-pointer select-none">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="w-4 h-4 rounded accent-primary"
            />
            <span>
              Submit anonymously
              {studentSession && !anonymous ? ` (as ${studentSession.name})` : ''}
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-sm font-bold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-70"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Submitting...' : 'Submit Complaint'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
