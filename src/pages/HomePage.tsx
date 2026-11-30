import { ArrowRight, Boxes, BriefcaseBusiness, Building2, ClipboardCheck, Clock3, FileArchive, ReceiptText, Scale, Sparkles, Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../state/AuthContext'

const modules = [
  { name: 'Clients', description: 'A clean, shared record of every client and engagement status.', icon: Building2, tone: 'mint', path: '/clients', available: true },
  { name: 'Purchasing & receipts', description: 'Move quotes through purchasing and receipt of goods.', icon: ReceiptText, tone: 'blue' },
  { name: 'Work orders', description: 'Capture purchase orders and coordinate work requests.', icon: Wrench, tone: 'amber' },
  { name: 'Timesheets', description: 'Record time against jobs, phases and delivery milestones.', icon: Clock3, tone: 'violet' },
  { name: 'Job pricing', description: 'Build transparent cost plans and commercial scenarios.', icon: Scale, tone: 'rose' },
  { name: 'Deliverables', description: 'Track commitments, due dates, owners and acceptance.', icon: ClipboardCheck, tone: 'teal' },
  { name: 'Document packages', description: 'Assemble complete, controlled customer handover packs.', icon: FileArchive, tone: 'indigo' },
  { name: 'Technical queries', description: 'Trace questions, decisions and technical responses.', icon: Boxes, tone: 'orange' },
]

export function HomePage() {
  const { user } = useAuth()
  const firstName = (user?.user_metadata.full_name || user?.email || 'there').split(/[ .@]/)[0]

  return (
    <div className="home-page">
      <section className="welcome-band">
        <div>
          <p className="eyebrow"><Sparkles size={14} /> Friday, 27 November</p>
          <h2>Good afternoon, {firstName}.</h2>
          <span>Here’s your operations workspace. Start with clients, then expand as the pilot proves value.</span>
        </div>
        <div className="pilot-status"><span className="status-pulse" /><div><strong>Pilot is active</strong><small>1 of 8 modules live</small></div></div>
      </section>

      <section className="section-heading">
        <div><p>YOUR WORKSPACE</p><h3>Modules</h3></div>
        <span>Purpose-built tools for the full work lifecycle.</span>
      </section>

      <div className="module-grid">
        {modules.map((module, index) => {
          const Icon = module.icon
          const content = (
            <>
              <div className={`module-icon module-icon--${module.tone}`}><Icon size={21} strokeWidth={1.8} /></div>
              <div className="module-card-copy"><span className="module-meta">{String(index + 1).padStart(2, '0')} / MODULE</span><h4>{module.name}</h4><p>{module.description}</p></div>
              <div className="module-card-footer">
                {module.available ? <span className="available-label">Available now</span> : <span className="planned-label">Planned</span>}
                <span className="module-arrow"><ArrowRight size={17} /></span>
              </div>
            </>
          )
          return module.available ? <Link to={module.path!} className="module-card module-card--active" key={module.name}>{content}</Link> : <article className="module-card" key={module.name}>{content}</article>
        })}
      </div>

      <section className="foundation-callout">
        <span className="foundation-icon"><BriefcaseBusiness size={20} /></span>
        <div><strong>Start with a trusted client register</strong><p>The client module creates the shared identity that future quotes, work orders, timesheets and deliverables will connect to.</p></div>
        <Link to="/clients">Open client register <ArrowRight size={16} /></Link>
      </section>
    </div>
  )
}