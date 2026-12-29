'use client';

import Image from 'next/image';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Checkbox,
  DataTable,
  DisclosurePopover,
  EmptyState,
  FieldGroup,
  FormErrorSummary,
  FourDotLoader,
  Input,
  Listbox,
  ListItem,
  Modal,
  NavBar,
  Pagination,
  ProgressBar,
  RadioOption,
  Reveal,
  Select,
  SelectableCard,
  SkeletonCard,
  Tabs,
  Textarea,
  Toast,
  ToastRegion,
  ToggleRow,
  UserChip,
  usePopoverClose,
} from '@/components/ds';

/* ---------------------------------------------
   Design Lab Templates
   Thin demos that consume the reusable tokenized
   primitives in components/ds/*. To add a screen,
   place those primitives — no redesign needed.
---------------------------------------------- */

function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-6 rounded-section border border-line bg-surface p-5 sm:p-6">
      <div className="mb-5 max-w-3xl">
        <h2 className="font-display text-lg font-semibold tracking-tight text-ink">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-ink-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

function PopoverDoneButton() {
  const close = usePopoverClose();
  return (
    <Button variant="secondary" className="min-h-[38px] px-3 py-2" onClick={close}>
      Done
    </Button>
  );
}

function StatusDemo() {
  const [toastOpen, setToastOpen] = useState(false);
  const [dangerOpen, setDangerOpen] = useState(true);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Badge tone="primary">Verified</Badge>
        <Badge tone="accent">Priority</Badge>
        <Badge tone="success">Hired</Badge>
        <Badge tone="warning">Pending</Badge>
        <Badge tone="danger">Overdue</Badge>
        <Badge tone="neutral">Draft</Badge>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        <Alert tone="info" title="Invitation sent">Your teammate will receive an email shortly.</Alert>
        <Alert tone="success" title="Profile saved">Your changes are live.</Alert>
        <Alert tone="warning" title="Action needed">Complete your compliance details before posting.</Alert>
        {dangerOpen ? (
          <Alert tone="danger" title="Could not upload" onDismiss={() => setDangerOpen(false)}>Check the file size and try again.</Alert>
        ) : (
          <div className="flex items-center justify-between rounded-control border border-line bg-surface-subtle px-4 py-3 text-xs text-ink-subtle">
            <span>Danger alert dismissed.</span>
            <Button variant="ghost" className="min-h-[32px] px-2 py-1 text-xs" onClick={() => setDangerOpen(true)}>Restore</Button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" className="min-h-[40px] px-3" onClick={() => setToastOpen(true)}>Show toast</Button>
        <span className="text-xs text-ink-subtle">Toasts render in a fixed polite live region, auto-dismiss after 4 seconds, and pause on hover or focus.</span>
      </div>
      {toastOpen && (
        <ToastRegion>
          <Toast tone="success" title="Changes saved" onDismiss={() => setToastOpen(false)}>
            Your preferences are up to date.
          </Toast>
        </ToastRegion>
      )}
    </div>
  );
}

function ScrollRevealDemo() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Reveal delay={0}>
        <article className="overflow-hidden rounded-surface border border-line bg-surface">
          <div className="relative aspect-[16/10] bg-surface-subtle">
            <Image src="/TaapHire-Logo-Light-BG.png" alt="TaapHire brand visual" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-contain p-6" loading="lazy" />
          </div>
          <div className="p-4">
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">Image</p>
            <p className="mt-2 text-sm leading-6 text-ink-muted">Images can reveal when they enter the viewport.</p>
          </div>
        </article>
      </Reveal>

      <Reveal delay={90}>
        <article className="rounded-surface border border-line bg-surface p-5">
          <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">Text</p>
          <h3 className="mt-2 text-base font-semibold text-ink">Content loads once</h3>
          <p className="mt-2 text-sm leading-6 text-ink-muted">
            This block fades in on scroll. Scrolling up and down won&apos;t replay it, but reloading the page will.
          </p>
          <div className="mt-4 flex gap-2">
            <Badge tone="primary">Once</Badge>
            <Badge tone="neutral">On scroll</Badge>
          </div>
        </article>
      </Reveal>

      <Reveal delay={180}>
        <article className="overflow-hidden rounded-surface border border-line bg-surface">
          <div className="bg-surface-inverse p-3">
            <video
              className="aspect-video w-full rounded-control bg-surface"
              controls
              preload="metadata"
              muted
              playsInline
            >
              <source src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4" type="video/mp4" />
            </video>
          </div>
          <div className="p-4">
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-ink-subtle">Video</p>
            <p className="mt-2 text-sm leading-6 text-ink-muted">Video/media blocks can use the same reveal pattern.</p>
          </div>
        </article>
      </Reveal>
    </div>
  );
}

export function DesignLabTemplates() {
  const [btnState, setBtnState] = useState<'idle' | 'loading' | 'success'>('idle');
  const [progress, setProgress] = useState(72);
  const [selectedCard, setSelectedCard] = useState(1);
  const [activeNav, setActiveNav] = useState('Overview');
  const [role, setRole] = useState('All roles');
  const [emailNotif, setEmailNotif] = useState(true);
  const [publicProfile, setPublicProfile] = useState(false);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [plan, setPlan] = useState('standard');
  const [modal, setModal] = useState<'center' | 'sheet' | null>(null);
  const [tab, setTab] = useState('Overview');
  const [page, setPage] = useState(1);
  const [selectedRow, setSelectedRow] = useState(0);

  useEffect(() => {
    if (btnState !== 'loading') return;
    const t = setTimeout(() => setBtnState('success'), 1200);
    return () => clearTimeout(t);
  }, [btnState]);

  useEffect(() => {
    if (btnState !== 'success') return;
    const t = setTimeout(() => setBtnState('idle'), 1800);
    return () => clearTimeout(t);
  }, [btnState]);

  return (
    <div className="space-y-6">
      <Section
        id="rules"
        title="Design rules (use for every component)"
        description="These rules are enforced as semantic tokens in app/globals.css and consumed by components/ds/*, so new screens are assembled by placement, not redesign. No emoji."
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Color', 'Primary: teal brand tokens. Accent: orange (sparingly). Neutral: surface/ink/line. Semantic: success/danger for status only.'],
            ['Shape & spacing', 'Radius 10px (controls), 14px (surfaces), 12px (panels), pill (badges). Spacing scale 4/8/12/16/24/32.'],
            ['Interaction', 'States: default/hover/focus/active/disabled/loading/success. Motion tokens 150/200/300ms. Min touch target 44px.'],
            ['Responsive & a11y', 'Mobile-first, wrap/collapse at small widths. Surface-safe focus outline, labels, keyboard support, respects reduced motion.'],
          ].map(([k, v]) => (
            <div key={k} className="rounded-panel border border-line bg-surface-subtle p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-subtle">{k}</p>
              <p className="mt-2 text-sm leading-6 text-ink">{v}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section
        id="buttons"
        title="Buttons (with loading and success feedback)"
        description="Same size, radius, and focus treatment across variants. The primary action demo shows click -> loading spinner -> checkmark with ripple -> reset."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" onClick={() => setBtnState('loading')} loading={btnState === 'loading'} success={btnState === 'success'}>
            Save changes
          </Button>
          <Button variant="secondary">Secondary action</Button>
          <Button variant="ghost">Ghost action</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
        <p className="mt-3 text-xs text-ink-subtle">Tip: click “Save changes” to see the loading and success motion.</p>
      </Section>

      <Section
        id="inputs"
        title="Form fields"
        description="Labeled, accessible inputs with consistent height, border, focus, and helper/error states. Works on mobile (full width) and desktop."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Input id="full-name-demo" label="Full name" placeholder="Jane Doe" hint="Use your legal name." required />
          <Input label="Email address" type="email" placeholder="jane@company.com" defaultValue="jane@company.com" success="Email looks good." />
          <Input label="Company website" placeholder="https://example.com" error="Enter a valid URL." defaultValue="example" />
          <Select label="Role" options={['Hiring manager', 'Recruiter', 'Founder', 'Talent']} />
          <Input label="Referral code" placeholder="TAP2026" optional hint="Only if a partner shared one with you." />
          <Input label="Account ID" defaultValue="acc_8f2c91" readOnly hint="Read-only identifier." />
          <Input label="Invited by" defaultValue="Invite pending" disabled />
          <Textarea label="Short bio" placeholder="Tell us about your work..." optional hint="Validate on blur, not on every keystroke." />
        </div>
      </Section>

      <Section
        id="forms-advanced"
        title="Grouped choices and form errors"
        description="Field groups, checkboxes, radios, and a linked error summary for longer forms. Built on native inputs with accessible labels and tokenized focus states."
      >
        <div className="grid gap-4 lg:grid-cols-2">
          <FieldGroup legend="Workspace access" description="Choose how teammates can join this account.">
            <Checkbox label="Allow email invitations" description="Admins can invite people by email address." defaultChecked />
            <Checkbox label="Require SSO" description="Enforce single sign-on for every member." />
            <Checkbox label="Send weekly summary" description="Include workspace activity every Monday." checked={termsAccepted} onChange={(e) => setTermsAccepted(e.target.checked)} />
          </FieldGroup>
          <FieldGroup legend="Hiring plan" description="You can change this later in billing.">
            <RadioOption name="plan" label="Standard" description="Up to 5 active roles." checked={plan === 'standard'} onChange={() => setPlan('standard')} />
            <RadioOption name="plan" label="Growth" description="Unlimited roles and team seats." checked={plan === 'growth'} onChange={() => setPlan('growth')} />
          </FieldGroup>
        </div>
        <div className="mt-4">
          <FormErrorSummary errors={[{ id: 'full-name-demo', message: 'Full name is required.' }]} />
        </div>
      </Section>

      <Section
        id="navigation"
        title="Navigation bar (responsive)"
        description="Desktop shows inline links and actions. Mobile collapses into a menu toggle with full-width actions. Same spacing and focus rules."
      >
        <NavBar
          activeLabel={activeNav}
          onNavigate={setActiveNav}
          links={[
            { label: 'Overview', href: '#nav-demo' },
            { label: 'Jobs', href: '#nav-demo' },
            { label: 'Talent', href: '#nav-demo' },
            { label: 'Messages', href: '#nav-demo' },
          ]}
          actions={
            <>
              <Button variant="ghost" className="min-h-[40px] px-3">Sign in</Button>
              <Button variant="primary" className="min-h-[40px] px-4">Get started</Button>
            </>
          }
        />
      </Section>

      <Section
        id="menu"
        title="Menu / dropdown"
        description="Simple selectable listbox for filters and actions. Clear selected state, keyboard navigation, and closes on selection. The clicked item animates out before the menu closes."
      >
        <div className="flex flex-wrap items-center gap-4">
          <Listbox
            label="Role filter"
            options={['All roles', 'Product Design', 'Engineering', 'Marketing']}
            value={role}
            onChange={setRole}
          />
        </div>
      </Section>

      <Section
        id="status"
        title="Status indicators (badges, alerts, toasts)"
        description="Semantic tones use success/danger/warning only for status. Alerts announce via role=status or role=alert; toasts appear in a polite live region."
      >
        <StatusDemo />
      </Section>

      <Section
        id="disclosure"
        title="Progressive disclosure (more options)"
        description="Show common options first and reveal advanced options on demand. The overlay appears in front without pushing the layout, and closes on outside click or Escape."
      >
        <div className="w-full max-w-xl rounded-surface border border-line bg-surface p-4 sm:p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-ink">Notification preferences</p>
              <p className="mt-1 text-sm text-ink-muted">Common options stay visible. Advanced options open as an overlay panel (no layout push).</p>
            </div>
            <Badge tone="neutral">Options</Badge>
          </div>

          <div className="mt-4 space-y-3">
            <ToggleRow label="Email notifications" description="Receive updates about account activity." checked={emailNotif} onChange={setEmailNotif} />
          </div>

          <DisclosurePopover label="Show advanced options" panelLabel="Advanced options" badge={2} className="mt-4">
            <div className="space-y-4">
              <ToggleRow label="Public profile" description="Allow your profile to be discoverable." checked={publicProfile} onChange={setPublicProfile} />
              <ToggleRow label="Weekly digest" description="Get a weekly summary of new matches." checked={weeklyDigest} onChange={setWeeklyDigest} />
              <Select label="Digest frequency" options={['Daily', 'Weekly', 'Monthly']} />
              <div className="flex justify-end">
                <PopoverDoneButton />
              </div>
            </div>
          </DisclosurePopover>

          <p className="mt-4 text-xs text-ink-subtle">The panel opens over content instead of pushing the layout. Click outside to close.</p>
        </div>
      </Section>

      <Section
        id="cards"
        title="Cards and selection"
        description="Surface containers for content. Click to select — real button semantics with aria-pressed, visible focus, and selected state using the primary color only on border/indicator."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <SelectableCard meta="Template A" title="Clean neutral card" body="Default surface for lists and dashboards. Uses border, soft shadow, and clear type hierarchy." selected={selectedCard === 0} onSelect={() => setSelectedCard(0)} />
          <SelectableCard meta="Template B" title="Selected card state" body="Same structure with a visible selected indicator. Good for plan or option selection." selected={selectedCard === 1} onSelect={() => setSelectedCard(1)} />
        </div>
      </Section>

      <Section
        id="data"
        title="Lists, tables, tabs, pagination, and identity"
        description="Reusable patterns for dashboards and directories. Rows and tabs keep keyboard and ARIA semantics; tables scroll horizontally on narrow screens."
      >
        <div className="space-y-5">
          <div className="grid gap-3 md:grid-cols-2">
            <UserChip name="Amara Okafor" subtitle="Product Designer · Lagos" trailing={<Badge tone="success">Verified</Badge>} />
            <div className="flex items-center gap-3 rounded-control border border-line bg-surface px-3 py-2">
              <Avatar name="Kwame Mensah" tone="accent" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">Kwame Mensah</p>
                <p className="truncate text-xs text-ink-subtle">Engineering lead · Accra</p>
              </div>
            </div>
          </div>

          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { label: 'Overview', content: 'Summary of open roles, candidates, and compliance status.' },
              { label: 'Activity', content: 'Recent invitations, interviews, and profile updates.' },
              { label: 'Settings', content: 'Workspace preferences, notifications, and billing.' },
            ]}
          />

          <div className="space-y-2">
            {[
              { name: 'Senior Product Designer', meta: 'Remote · Full-time' },
              { name: 'Backend Engineer', meta: 'Hybrid · Contract' },
            ].map((item, i) => (
              <ListItem
                key={item.name}
                leading={<Avatar name={item.name} size="sm" tone={i === 0 ? 'brand' : 'neutral'} />}
                title={item.name}
                description="Review applications and manage interview stages."
                meta={item.meta}
                trailing={<Badge tone={selectedRow === i ? 'primary' : 'neutral'}>{selectedRow === i ? 'Selected' : 'Open'}</Badge>}
                selected={selectedRow === i}
                onClick={() => setSelectedRow(i)}
              />
            ))}
          </div>

          <DataTable
            caption="Recent hires"
            columns={['Candidate', 'Role', 'Status']}
            rows={[
              ['Amara Okafor', 'Product Designer', <Badge key="a" tone="success">Hired</Badge>],
              ['Kwame Mensah', 'Backend Engineer', <Badge key="k" tone="warning">Pending</Badge>],
            ]}
          />

          <EmptyState
            title="No messages yet"
            description="When you start a conversation with a candidate, it will appear here."
            action={<Button variant="primary" className="min-h-[40px] px-4">Browse talent</Button>}
          />

          <Pagination page={page} pageCount={4} onChange={setPage} />
        </div>
      </Section>

      <Section
        id="overlay"
        title="Modal dialog and side sheet"
        description="Focus-trapped overlays with Escape, outside-click dismissal, scroll lock, and focus return. Use for confirmations, forms, and detail views."
      >
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" className="min-h-[40px] px-4" onClick={() => setModal('center')}>Open dialog</Button>
          <Button variant="secondary" className="min-h-[40px] px-4" onClick={() => setModal('sheet')}>Open side sheet</Button>
        </div>
        <Modal
          open={modal === 'center'}
          onClose={() => setModal(null)}
          title="Confirm publication"
          description="This makes the role visible to candidates."
          footer={
            <>
              <Button variant="secondary" className="min-h-[40px] px-4" onClick={() => setModal(null)}>Cancel</Button>
              <Button variant="primary" className="min-h-[40px] px-4" onClick={() => setModal(null)}>Publish role</Button>
            </>
          }
        >
          You can pause or close the role at any time from the jobs dashboard.
        </Modal>
        <Modal
          open={modal === 'sheet'}
          onClose={() => setModal(null)}
          placement="sheet"
          title="Candidate details"
          description="Review profile and compliance status."
          footer={
            <Button variant="secondary" className="min-h-[40px] px-4" onClick={() => setModal(null)}>Close</Button>
          }
        >
          <div className="space-y-4">
            <UserChip name="Amara Okafor" subtitle="Product Designer · Lagos" />
            <p>Verified identity, right-to-work documentation, and skills assessment are complete.</p>
          </div>
        </Modal>
      </Section>

      <Section
        id="loading"
        title="Loading and progress"
        description="Includes the requested 4-dot stepping loader for page/loading moments, plus skeleton and progress patterns for content loading."
      >
        <div className="grid gap-6 lg:grid-cols-[180px_1fr] lg:items-start">
          <div className="flex items-center justify-center rounded-surface border border-line bg-surface-subtle p-6">
            <FourDotLoader label="Loading content" />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <SkeletonCard />
            <div className="rounded-surface border border-line bg-surface p-5">
              <p className="text-sm font-medium text-ink">Progress feedback</p>
              <p className="mt-1 text-sm text-ink-muted">Use for determinate steps (uploads, profile completion).</p>
              <div className="mt-5">
                <ProgressBar value={progress} />
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" className="min-h-[40px] px-3" onClick={() => setProgress((p) => Math.max(0, p - 10))}>-10%</Button>
                <Button variant="secondary" className="min-h-[40px] px-3" onClick={() => setProgress((p) => Math.min(100, p + 10))}>+10%</Button>
              </div>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="reveal"
        title="Scroll reveal (load once)"
        description="Content (text/images/video) reveals as it enters the viewport. It animates once per page load; scrolling up and down does not replay it. Reloading the page replays it."
      >
        <ScrollRevealDemo />
        <p className="mt-4 text-xs text-ink-subtle">Tip: scroll this section out of view and back to confirm it does not replay. Refresh the page to see it animate again.</p>
      </Section>
    </div>
  );
}
