'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { HiOutlineSquares2X2, HiOutlineDocumentPlus, HiOutlineDocumentText, HiOutlinePaperAirplane } from 'react-icons/hi2'
import { FiUser } from 'react-icons/fi'
import { LuLoader2 } from 'react-icons/lu'

import DashboardSection, { type Project } from './sections/DashboardSection'
import RequirementsSection, { type RequirementsFormData } from './sections/RequirementsSection'
import DocumentReviewSection from './sections/DocumentReviewSection'
import ProposalPreviewSection from './sections/ProposalPreviewSection'

// --- Agent IDs ---
const DOC_ORCHESTRATOR_ID = '69a4dd9974945f59deb42678'
const PROPOSAL_GENERATOR_ID = '69a4dd991a2be4c2656037de'

// --- Types ---
type Screen = 'dashboard' | 'requirements' | 'document-review' | 'proposal-preview'

interface DesignDocument {
  requirements_specification?: any
  integration_analysis?: any
  architecture_design?: any
  version_info?: any
  document_summary?: string
}

interface ClientProposal {
  executive_summary?: any
  scope_definition?: any
  architecture_overview?: any
  implementation_timeline?: any
  cost_framework?: any
  risk_assessment?: any[]
  next_steps?: any[]
}

interface ArtifactFile {
  file_url?: string
  name?: string
  format_type?: string
}

interface VersionSnapshot {
  version: string
  timestamp: string
  changeSummary: string
  document: DesignDocument
}

// --- Parse agent response robustly ---
function parseAgentResponse(result: any): any {
  if (!result) return null
  let data = result?.response?.result
  if (typeof result?.response === 'string') {
    try { data = JSON.parse(result.response)?.result } catch (e) { /* ignore */ }
  }
  if (typeof data === 'string') {
    try { data = JSON.parse(data) } catch (e) { /* ignore */ }
  }
  if (!data && result?.raw_response) {
    try {
      const parsed = JSON.parse(typeof result.raw_response === 'string' ? result.raw_response : JSON.stringify(result.raw_response))
      data = parsed?.result || parsed
    } catch (e) { /* ignore */ }
  }
  return data
}

// --- Default form data ---
function defaultFormData(): RequirementsFormData {
  return {
    projectName: '',
    clientName: '',
    systemContext: '',
    functionalRequirements: [],
    nfrPerformance: '',
    nfrSecurity: '',
    nfrScalability: '',
    constraints: '',
    techStack: '',
    vendorPreferences: '',
    budgetRange: '',
    timeline: '',
    teamSize: '',
    existingSystems: '',
  }
}

// --- Sample data ---
function sampleProjects(): Project[] {
  return [
    { id: '1', name: 'Enterprise Data Platform', client: 'Acme Corp', lastModified: '2026-02-28', versionCount: 3, status: 'Complete' },
    { id: '2', name: 'Customer Portal Redesign', client: 'TechStart Inc', lastModified: '2026-03-01', versionCount: 1, status: 'In Review' },
    { id: '3', name: 'IoT Fleet Management System', client: 'LogiTrack LLC', lastModified: '2026-02-25', versionCount: 2, status: 'Draft' },
  ]
}

function sampleFormData(): RequirementsFormData {
  return {
    projectName: 'Enterprise Data Platform',
    clientName: 'Acme Corporation',
    systemContext: 'A cloud-native data platform that ingests, transforms, and serves analytical data from multiple business systems. Key users include data engineers, business analysts, and executive stakeholders.',
    functionalRequirements: [
      { id: '1', text: 'Ingest data from 15+ source systems via REST APIs and event streams', priority: 'Critical' },
      { id: '2', text: 'Provide self-service SQL query interface for business analysts', priority: 'High' },
      { id: '3', text: 'Support real-time dashboard updates with sub-second latency', priority: 'High' },
      { id: '4', text: 'Automated data quality checks and anomaly detection', priority: 'Medium' },
    ],
    nfrPerformance: 'Sub-200ms query response for cached datasets. Support 500 concurrent analytical queries.',
    nfrSecurity: 'SOC 2 Type II compliance required. All data encrypted at rest and in transit.',
    nfrScalability: 'Scale to 10TB daily ingestion within 18 months. Multi-region active-active deployment.',
    constraints: 'Must integrate with existing Salesforce and SAP systems',
    techStack: 'Kubernetes, Apache Kafka, Apache Spark, PostgreSQL, React, TypeScript',
    vendorPreferences: 'AWS preferred cloud provider, open-source where possible',
    budgetRange: '$500K - $800K',
    timeline: '9 months',
    teamSize: '8-12 engineers',
    existingSystems: 'SAP ERP, Salesforce CRM, Legacy Oracle DB',
  }
}

// --- ErrorBoundary ---
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// --- Navigation Items ---
const NAV_ITEMS = [
  { id: 'dashboard' as Screen, label: 'Dashboard', icon: HiOutlineSquares2X2 },
  { id: 'requirements' as Screen, label: 'New Project', icon: HiOutlineDocumentPlus },
  { id: 'document-review' as Screen, label: 'Documents', icon: HiOutlineDocumentText },
  { id: 'proposal-preview' as Screen, label: 'Proposals', icon: HiOutlinePaperAirplane },
]

const AGENTS = [
  { id: DOC_ORCHESTRATOR_ID, name: 'Documentation Orchestrator', role: 'Manager - coordinates sub-agents' },
  { id: PROPOSAL_GENERATOR_ID, name: 'Proposal Generator', role: 'Creates client-ready proposals' },
]

// --- Main Page ---
export default function Page() {
  const [activeScreen, setActiveScreen] = useState<Screen>('dashboard')
  const [useSampleData, setUseSampleData] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [formData, setFormData] = useState<RequirementsFormData>(defaultFormData())
  const [currentDocument, setCurrentDocument] = useState<DesignDocument | null>(null)
  const [currentProposal, setCurrentProposal] = useState<ClientProposal | null>(null)
  const [docArtifacts, setDocArtifacts] = useState<ArtifactFile[]>([])
  const [proposalArtifacts, setProposalArtifacts] = useState<ArtifactFile[]>([])
  const [versions, setVersions] = useState<VersionSnapshot[]>([])
  const [loadingDoc, setLoadingDoc] = useState(false)
  const [loadingProposal, setLoadingProposal] = useState(false)
  const [loadingRegenerate, setLoadingRegenerate] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Load projects from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('archdocs_projects')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setProjects(parsed)
      }
    } catch (e) { /* ignore */ }
  }, [])

  // Persist projects
  useEffect(() => {
    try {
      localStorage.setItem('archdocs_projects', JSON.stringify(projects))
    } catch (e) { /* ignore */ }
  }, [projects])

  // Sample data toggle
  useEffect(() => {
    if (useSampleData) {
      setProjects(sampleProjects())
      setFormData(sampleFormData())
    } else {
      setProjects([])
      setFormData(defaultFormData())
      setCurrentDocument(null)
      setCurrentProposal(null)
    }
  }, [useSampleData])

  // Compose message from form data
  const composeMessage = useCallback((fd: RequirementsFormData): string => {
    const reqs = Array.isArray(fd?.functionalRequirements)
      ? fd.functionalRequirements.filter((r) => (r?.text ?? '').trim()).map((r) => `- [${r.priority}] ${r.text}`).join('\n')
      : ''
    return `Project: ${fd?.projectName ?? ''}
Client: ${fd?.clientName ?? ''}

System Context:
${fd?.systemContext ?? ''}

Functional Requirements:
${reqs || 'None specified'}

Non-Functional Requirements:
- Performance: ${fd?.nfrPerformance ?? 'Not specified'}
- Security: ${fd?.nfrSecurity ?? 'Not specified'}
- Scalability: ${fd?.nfrScalability ?? 'Not specified'}

Technology Preferences: ${fd?.techStack ?? 'Not specified'}
Vendor Preferences: ${fd?.vendorPreferences ?? 'Not specified'}

Constraints:
- Budget: ${fd?.budgetRange ?? 'Not specified'}
- Timeline: ${fd?.timeline ?? 'Not specified'}
- Team Size: ${fd?.teamSize ?? 'Not specified'}
- Existing Systems: ${fd?.existingSystems ?? 'Not specified'}
- Other: ${fd?.constraints ?? 'None'}`
  }, [])

  // Generate Design Document
  const handleGenerateDoc = useCallback(async () => {
    setLoadingDoc(true)
    setErrorMsg(null)
    setActiveAgentId(DOC_ORCHESTRATOR_ID)
    try {
      const message = composeMessage(formData)
      const result = await callAIAgent(message, DOC_ORCHESTRATOR_ID)
      if (result?.success) {
        const data = parseAgentResponse(result)
        const designDoc = data?.design_document ?? data
        if (designDoc) {
          setCurrentDocument(designDoc)
          const artifacts = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs.artifact_files : []
          setDocArtifacts(artifacts)
          const vNumber = designDoc?.version_info?.version_number ?? `${versions.length + 1}`
          const vTimestamp = designDoc?.version_info?.timestamp ?? new Date().toISOString()
          setVersions((prev) => [...prev, { version: vNumber, timestamp: vTimestamp, changeSummary: designDoc?.version_info?.change_summary ?? 'Initial generation', document: designDoc }])
          const projName = formData?.projectName ?? 'Untitled'
          setProjects((prev) => {
            const existing = prev.find((p) => p?.name === projName)
            if (existing) {
              return prev.map((p) => p?.name === projName ? { ...p, status: 'In Review' as const, versionCount: (p?.versionCount ?? 0) + 1, lastModified: new Date().toISOString().split('T')[0] } : p)
            }
            return [...prev, { id: Date.now().toString(), name: projName, client: formData?.clientName ?? '', lastModified: new Date().toISOString().split('T')[0], versionCount: 1, status: 'In Review' as const }]
          })
          setActiveScreen('document-review')
        } else {
          setErrorMsg('Could not parse the design document from the agent response.')
        }
      } else {
        setErrorMsg(result?.error ?? 'Failed to generate design document.')
      }
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'An unexpected error occurred.')
    } finally {
      setLoadingDoc(false)
      setActiveAgentId(null)
    }
  }, [formData, composeMessage, versions])

  // Regenerate
  const handleRegenerate = useCallback(async () => {
    setLoadingRegenerate(true)
    setErrorMsg(null)
    setActiveAgentId(DOC_ORCHESTRATOR_ID)
    try {
      const message = composeMessage(formData)
      const result = await callAIAgent(message, DOC_ORCHESTRATOR_ID)
      if (result?.success) {
        const data = parseAgentResponse(result)
        const designDoc = data?.design_document ?? data
        if (designDoc) {
          setCurrentDocument(designDoc)
          const artifacts = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs.artifact_files : []
          setDocArtifacts(artifacts)
          const vNumber = designDoc?.version_info?.version_number ?? `${versions.length + 1}`
          const vTimestamp = designDoc?.version_info?.timestamp ?? new Date().toISOString()
          setVersions((prev) => [...prev, { version: vNumber, timestamp: vTimestamp, changeSummary: designDoc?.version_info?.change_summary ?? 'Regenerated', document: designDoc }])
        }
      } else {
        setErrorMsg(result?.error ?? 'Regeneration failed.')
      }
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'An unexpected error occurred.')
    } finally {
      setLoadingRegenerate(false)
      setActiveAgentId(null)
    }
  }, [formData, composeMessage, versions])

  // Generate Proposal
  const handleGenerateProposal = useCallback(async () => {
    if (!currentDocument) return
    setLoadingProposal(true)
    setErrorMsg(null)
    setActiveAgentId(PROPOSAL_GENERATOR_ID)
    try {
      const message = JSON.stringify(currentDocument)
      const result = await callAIAgent(message, PROPOSAL_GENERATOR_ID)
      if (result?.success) {
        const data = parseAgentResponse(result)
        const proposal = data?.client_proposal ?? data
        if (proposal) {
          setCurrentProposal(proposal)
          const artifacts = Array.isArray(result?.module_outputs?.artifact_files) ? result.module_outputs.artifact_files : []
          setProposalArtifacts(artifacts)
          setActiveScreen('proposal-preview')
        } else {
          setErrorMsg('Could not parse proposal from agent response.')
        }
      } else {
        setErrorMsg(result?.error ?? 'Failed to generate proposal.')
      }
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'An unexpected error occurred.')
    } finally {
      setLoadingProposal(false)
      setActiveAgentId(null)
    }
  }, [currentDocument])

  // New project
  const handleNewProject = useCallback(() => {
    setFormData(useSampleData ? sampleFormData() : defaultFormData())
    setCurrentDocument(null)
    setCurrentProposal(null)
    setVersions([])
    setDocArtifacts([])
    setProposalArtifacts([])
    setErrorMsg(null)
    setActiveScreen('requirements')
  }, [useSampleData])

  // Select project
  const handleSelectProject = useCallback((project: Project) => {
    setFormData((prev) => ({ ...prev, projectName: project?.name ?? '', clientName: project?.client ?? '' }))
    if (currentDocument) {
      setActiveScreen('document-review')
    } else {
      setActiveScreen('requirements')
    }
  }, [currentDocument])

  // Delete project
  const handleDeleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p?.id !== id))
  }, [])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* Sidebar */}
        <aside className={`${sidebarCollapsed ? 'w-16' : 'w-56'} border-r border-border bg-card flex flex-col transition-all duration-200 shrink-0`}>
          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
                <HiOutlineDocumentText className="w-4 h-4 text-primary-foreground" />
              </div>
              {!sidebarCollapsed && (
                <div>
                  <h1 className="text-sm font-semibold leading-tight">ArchDocs AI</h1>
                  <p className="text-[10px] text-muted-foreground">Solutions Architect Suite</p>
                </div>
              )}
            </div>
          </div>

          <nav className="flex-1 p-2 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const isActive = activeScreen === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveScreen(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span>{item.label}</span>}
                </button>
              )
            })}
          </nav>

          {!sidebarCollapsed && (
            <div className="p-3 border-t border-border">
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Agents</p>
              <div className="space-y-1.5">
                {AGENTS.map((agent) => (
                  <div key={agent.id} className="flex items-center gap-2">
                    <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeAgentId === agent.id ? 'bg-emerald-500 animate-pulse' : 'bg-muted-foreground/30'}`} />
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium truncate">{agent.name}</p>
                      <p className="text-[9px] text-muted-foreground truncate">{agent.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0">
          <header className="h-12 border-b border-border flex items-center justify-between px-4 bg-card shrink-0">
            <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="text-muted-foreground hover:text-foreground text-xs">
              {sidebarCollapsed ? 'Expand' : 'Collapse'}
            </button>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch id="sample-toggle" checked={useSampleData} onCheckedChange={setUseSampleData} />
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
              </div>
              <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
                <FiUser className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
            </div>
          </header>

          {errorMsg && (
            <div className="mx-4 mt-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive flex items-center justify-between">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="text-xs underline ml-4">Dismiss</button>
            </div>
          )}

          {activeAgentId && (
            <div className="mx-4 mt-3 p-3 rounded-lg bg-primary/5 border border-primary/10 flex items-center gap-3 text-sm">
              <LuLoader2 className="w-4 h-4 animate-spin text-primary" />
              <span className="text-foreground">
                {activeAgentId === DOC_ORCHESTRATOR_ID
                  ? 'Documentation Orchestrator is coordinating sub-agents...'
                  : 'Proposal Generator is crafting your proposal...'}
              </span>
            </div>
          )}

          <ScrollArea className="flex-1">
            <div className="p-6 max-w-7xl mx-auto w-full">
              {activeScreen === 'dashboard' && (
                <DashboardSection
                  projects={projects}
                  onNewProject={handleNewProject}
                  onSelectProject={handleSelectProject}
                  onDeleteProject={handleDeleteProject}
                  useSampleData={useSampleData}
                />
              )}
              {activeScreen === 'requirements' && (
                <RequirementsSection
                  formData={formData}
                  setFormData={setFormData}
                  onGenerate={handleGenerateDoc}
                  loading={loadingDoc}
                  onBack={() => setActiveScreen('dashboard')}
                />
              )}
              {activeScreen === 'document-review' && (
                <DocumentReviewSection
                  document={currentDocument}
                  artifactFiles={docArtifacts}
                  versions={versions}
                  onGenerateProposal={handleGenerateProposal}
                  onRegenerate={handleRegenerate}
                  loadingProposal={loadingProposal}
                  loadingRegenerate={loadingRegenerate}
                  onBack={() => setActiveScreen('requirements')}
                  projectName={formData?.projectName ?? ''}
                />
              )}
              {activeScreen === 'proposal-preview' && (
                <ProposalPreviewSection
                  proposal={currentProposal}
                  artifactFiles={proposalArtifacts}
                  onBackToDocument={() => setActiveScreen('document-review')}
                  projectName={formData?.projectName ?? ''}
                  versionNumber={currentDocument?.version_info?.version_number ?? ''}
                  timestamp={currentDocument?.version_info?.timestamp ?? ''}
                />
              )}
            </div>
          </ScrollArea>
        </main>
      </div>
    </ErrorBoundary>
  )
}
