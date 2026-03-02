'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { HiOutlineDocumentArrowDown, HiOutlineArrowPath, HiOutlinePencil, HiOutlineEye } from 'react-icons/hi2'
import { FiClock, FiFileText, FiChevronRight } from 'react-icons/fi'
import { LuLoader2, LuShield, LuServer, LuGitBranch, LuLayers, LuDatabase, LuArrowRight } from 'react-icons/lu'

interface ArtifactFile {
  file_url?: string
  name?: string
  format_type?: string
}

interface DesignDocument {
  requirements_specification?: {
    functional_requirements?: { id?: string; title?: string; description?: string; priority?: string }[]
    non_functional_requirements?: { id?: string; title?: string; description?: string; priority?: string; category?: string }[]
    constraints?: { id?: string; description?: string; type?: string }[]
    assumptions?: { id?: string; description?: string }[]
    dependencies?: { id?: string; description?: string; status?: string }[]
  }
  integration_analysis?: {
    technology_recommendations?: { category?: string; recommended_technology?: string; rationale?: string }[]
    vendor_comparisons?: { category?: string; winner?: string; rationale?: string }[]
    api_evaluations?: { api_name?: string; provider?: string; recommendation?: string }[]
  }
  architecture_design?: {
    executive_summary?: string
    system_overview?: string
    component_specifications?: { component_name?: string; purpose?: string; technology_stack?: string }[]
    data_flow_narratives?: { flow_name?: string; description?: string }[]
    security_considerations?: string
    scalability_analysis?: string
    deployment_architecture?: string
  }
  version_info?: {
    version_number?: string
    timestamp?: string
    change_summary?: string
    author?: string
  }
  document_summary?: string
}

interface VersionSnapshot {
  version: string
  timestamp: string
  changeSummary: string
  document: DesignDocument
}

interface DocumentReviewSectionProps {
  document: DesignDocument | null
  artifactFiles: ArtifactFile[]
  versions: VersionSnapshot[]
  onGenerateProposal: () => void
  onRegenerate: () => void
  loadingProposal: boolean
  loadingRegenerate: boolean
  onBack: () => void
  projectName: string
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => (i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part))
}

const priorityBadge: Record<string, string> = {
  Critical: 'bg-red-100 text-red-700',
  High: 'bg-orange-100 text-orange-700',
  Medium: 'bg-blue-100 text-blue-700',
  Low: 'bg-gray-100 text-gray-600',
}

export default function DocumentReviewSection({
  document: doc,
  artifactFiles,
  versions,
  onGenerateProposal,
  onRegenerate,
  loadingProposal,
  loadingRegenerate,
  onBack,
  projectName,
}: DocumentReviewSectionProps) {
  const [editMode, setEditMode] = React.useState(false)
  const [showVersions, setShowVersions] = React.useState(false)

  if (!doc) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">No document generated yet.</p>
      </div>
    )
  }

  const arch = doc?.architecture_design
  const reqs = doc?.requirements_specification
  const integration = doc?.integration_analysis
  const versionInfo = doc?.version_info
  const safeArtifacts = Array.isArray(artifactFiles) ? artifactFiles : []

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header & Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Design Document</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {projectName} {versionInfo?.version_number ? `-- v${versionInfo.version_number}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => setEditMode(!editMode)} className="gap-1.5 text-xs">
            {editMode ? <HiOutlineEye className="w-3.5 h-3.5" /> : <HiOutlinePencil className="w-3.5 h-3.5" />}
            {editMode ? 'View Mode' : 'Edit Mode'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowVersions(!showVersions)} className="gap-1.5 text-xs">
            <FiClock className="w-3.5 h-3.5" />
            Versions ({Array.isArray(versions) ? versions.length : 0})
          </Button>
          {safeArtifacts.map((file, i) => (
            <Button key={i} variant="outline" size="sm" asChild className="gap-1.5 text-xs">
              <a href={file?.file_url ?? '#'} target="_blank" rel="noopener noreferrer">
                <HiOutlineDocumentArrowDown className="w-3.5 h-3.5" />
                Download {file?.name ?? file?.format_type ?? `File ${i + 1}`}
              </a>
            </Button>
          ))}
          <Button variant="outline" size="sm" onClick={onRegenerate} disabled={loadingRegenerate} className="gap-1.5 text-xs">
            {loadingRegenerate ? <LuLoader2 className="w-3.5 h-3.5 animate-spin" /> : <HiOutlineArrowPath className="w-3.5 h-3.5" />}
            Regenerate
          </Button>
          <Button size="sm" onClick={onGenerateProposal} disabled={loadingProposal} className="gap-1.5 text-xs">
            {loadingProposal ? <LuLoader2 className="w-3.5 h-3.5 animate-spin" /> : <FiFileText className="w-3.5 h-3.5" />}
            Generate Proposal
          </Button>
        </div>
      </div>

      <div className="flex gap-4">
        {/* Version Sidebar */}
        {showVersions && Array.isArray(versions) && versions.length > 0 && (
          <Card className="glass-card w-64 flex-shrink-0">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-semibold">Version History</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-0">
              <ScrollArea className="h-[500px]">
                <div className="space-y-3">
                  {versions.map((v, i) => (
                    <div key={i} className="relative pl-4 border-l-2 border-border pb-3">
                      <div className="absolute -left-1.5 top-0 w-3 h-3 rounded-full bg-primary" />
                      <p className="text-xs font-semibold">v{v?.version ?? i + 1}</p>
                      <p className="text-xs text-muted-foreground">{v?.timestamp ?? ''}</p>
                      <p className="text-xs text-muted-foreground mt-1">{v?.changeSummary ?? 'No changes noted'}</p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        )}

        {/* Main Document */}
        <div className="flex-1 min-w-0">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="mb-4 flex-wrap h-auto gap-1">
              <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
              <TabsTrigger value="requirements" className="text-xs">Requirements</TabsTrigger>
              <TabsTrigger value="architecture" className="text-xs">Architecture</TabsTrigger>
              <TabsTrigger value="integration" className="text-xs">Integration</TabsTrigger>
              <TabsTrigger value="security" className="text-xs">Security & Ops</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview">
              <div className="space-y-4">
                {(doc?.document_summary ?? '').length > 0 && (
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Document Summary</CardTitle></CardHeader>
                    <CardContent>{renderMarkdown(doc?.document_summary ?? '')}</CardContent>
                  </Card>
                )}
                {(arch?.executive_summary ?? '').length > 0 && (
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Executive Summary</CardTitle></CardHeader>
                    <CardContent>{renderMarkdown(arch?.executive_summary ?? '')}</CardContent>
                  </Card>
                )}
                {(arch?.system_overview ?? '').length > 0 && (
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">System Overview</CardTitle></CardHeader>
                    <CardContent>{renderMarkdown(arch?.system_overview ?? '')}</CardContent>
                  </Card>
                )}
                {versionInfo && (
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Version Info</CardTitle></CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div><p className="text-xs text-muted-foreground">Version</p><p className="font-medium">{versionInfo?.version_number ?? 'N/A'}</p></div>
                        <div><p className="text-xs text-muted-foreground">Timestamp</p><p className="font-medium">{versionInfo?.timestamp ?? 'N/A'}</p></div>
                        <div><p className="text-xs text-muted-foreground">Author</p><p className="font-medium">{versionInfo?.author ?? 'N/A'}</p></div>
                        <div><p className="text-xs text-muted-foreground">Changes</p><p className="font-medium">{versionInfo?.change_summary ?? 'N/A'}</p></div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Requirements Tab */}
            <TabsContent value="requirements">
              <div className="space-y-4">
                <Card className="glass-card">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Functional Requirements</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Array.isArray(reqs?.functional_requirements) && reqs.functional_requirements.length > 0 ? (
                        reqs.functional_requirements.map((req, i) => (
                          <div key={req?.id ?? i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                            <Badge variant="outline" className="text-[10px] mt-0.5 shrink-0">{req?.id ?? ''}</Badge>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{req?.title ?? ''}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{req?.description ?? ''}</p>
                            </div>
                            <Badge className={`text-[10px] shrink-0 ${priorityBadge[req?.priority ?? ''] ?? priorityBadge.Medium}`}>{req?.priority ?? 'Medium'}</Badge>
                          </div>
                        ))
                      ) : <p className="text-sm text-muted-foreground">No functional requirements listed.</p>}
                    </div>
                  </CardContent>
                </Card>
                <Card className="glass-card">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Non-Functional Requirements</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Array.isArray(reqs?.non_functional_requirements) && reqs.non_functional_requirements.length > 0 ? (
                        reqs.non_functional_requirements.map((nfr, i) => (
                          <div key={nfr?.id ?? i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                            <Badge variant="outline" className="text-[10px] mt-0.5 shrink-0">{nfr?.category ?? ''}</Badge>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{nfr?.title ?? ''}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{nfr?.description ?? ''}</p>
                            </div>
                            <Badge className={`text-[10px] shrink-0 ${priorityBadge[nfr?.priority ?? ''] ?? priorityBadge.Medium}`}>{nfr?.priority ?? 'Medium'}</Badge>
                          </div>
                        ))
                      ) : <p className="text-sm text-muted-foreground">No non-functional requirements listed.</p>}
                    </div>
                  </CardContent>
                </Card>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Constraints</CardTitle></CardHeader>
                    <CardContent>
                      {Array.isArray(reqs?.constraints) && reqs.constraints.length > 0 ? reqs.constraints.map((c, i) => (
                        <div key={c?.id ?? i} className="mb-2 last:mb-0">
                          <Badge variant="outline" className="text-[10px] mb-1">{c?.type ?? ''}</Badge>
                          <p className="text-xs text-muted-foreground">{c?.description ?? ''}</p>
                        </div>
                      )) : <p className="text-xs text-muted-foreground">None listed.</p>}
                    </CardContent>
                  </Card>
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Assumptions</CardTitle></CardHeader>
                    <CardContent>
                      {Array.isArray(reqs?.assumptions) && reqs.assumptions.length > 0 ? reqs.assumptions.map((a, i) => (
                        <div key={a?.id ?? i} className="mb-2 last:mb-0">
                          <p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">{a?.id ?? ''}: </span>{a?.description ?? ''}</p>
                        </div>
                      )) : <p className="text-xs text-muted-foreground">None listed.</p>}
                    </CardContent>
                  </Card>
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm">Dependencies</CardTitle></CardHeader>
                    <CardContent>
                      {Array.isArray(reqs?.dependencies) && reqs.dependencies.length > 0 ? reqs.dependencies.map((d, i) => (
                        <div key={d?.id ?? i} className="mb-2 last:mb-0">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-[10px]">{d?.status ?? ''}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">{d?.description ?? ''}</p>
                        </div>
                      )) : <p className="text-xs text-muted-foreground">None listed.</p>}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Architecture Tab */}
            <TabsContent value="architecture">
              <div className="space-y-4">
                <Card className="glass-card">
                  <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><LuLayers className="w-4 h-4" /> Component Specifications</CardTitle></CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {Array.isArray(arch?.component_specifications) && arch.component_specifications.length > 0 ? (
                        arch.component_specifications.map((comp, i) => (
                          <div key={i} className="p-3 rounded-lg bg-muted/50 border border-border/50">
                            <p className="text-sm font-semibold">{comp?.component_name ?? ''}</p>
                            <p className="text-xs text-muted-foreground mt-1">{comp?.purpose ?? ''}</p>
                            <Badge variant="outline" className="text-[10px] mt-2">{comp?.technology_stack ?? ''}</Badge>
                          </div>
                        ))
                      ) : <p className="text-sm text-muted-foreground col-span-2">No components listed.</p>}
                    </div>
                  </CardContent>
                </Card>
                <Card className="glass-card">
                  <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><LuDatabase className="w-4 h-4" /> Data Flow Narratives</CardTitle></CardHeader>
                  <CardContent>
                    {Array.isArray(arch?.data_flow_narratives) && arch.data_flow_narratives.length > 0 ? (
                      arch.data_flow_narratives.map((flow, i) => (
                        <div key={i} className="mb-3 last:mb-0">
                          <div className="flex items-center gap-2 mb-1">
                            <LuArrowRight className="w-3.5 h-3.5 text-primary" />
                            <p className="text-sm font-medium">{flow?.flow_name ?? ''}</p>
                          </div>
                          <div className="ml-5.5">{renderMarkdown(flow?.description ?? '')}</div>
                        </div>
                      ))
                    ) : <p className="text-sm text-muted-foreground">No data flows documented.</p>}
                  </CardContent>
                </Card>
                {(arch?.deployment_architecture ?? '').length > 0 && (
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><LuServer className="w-4 h-4" /> Deployment Architecture</CardTitle></CardHeader>
                    <CardContent>{renderMarkdown(arch?.deployment_architecture ?? '')}</CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Integration Tab */}
            <TabsContent value="integration">
              <div className="space-y-4">
                <Card className="glass-card">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Technology Recommendations</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Array.isArray(integration?.technology_recommendations) && integration.technology_recommendations.length > 0 ? (
                        integration.technology_recommendations.map((rec, i) => (
                          <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                            <Badge variant="outline" className="text-[10px] mt-0.5 shrink-0">{rec?.category ?? ''}</Badge>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{rec?.recommended_technology ?? ''}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{rec?.rationale ?? ''}</p>
                            </div>
                          </div>
                        ))
                      ) : <p className="text-sm text-muted-foreground">No recommendations available.</p>}
                    </div>
                  </CardContent>
                </Card>
                <Card className="glass-card">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">Vendor Comparisons</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Array.isArray(integration?.vendor_comparisons) && integration.vendor_comparisons.length > 0 ? (
                        integration.vendor_comparisons.map((vc, i) => (
                          <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                            <Badge variant="outline" className="text-[10px] mt-0.5 shrink-0">{vc?.category ?? ''}</Badge>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">Winner: {vc?.winner ?? ''}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{vc?.rationale ?? ''}</p>
                            </div>
                          </div>
                        ))
                      ) : <p className="text-sm text-muted-foreground">No comparisons available.</p>}
                    </div>
                  </CardContent>
                </Card>
                <Card className="glass-card">
                  <CardHeader className="pb-2"><CardTitle className="text-sm">API Evaluations</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {Array.isArray(integration?.api_evaluations) && integration.api_evaluations.length > 0 ? (
                        integration.api_evaluations.map((api, i) => (
                          <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium">{api?.api_name ?? ''} <span className="text-muted-foreground font-normal">by {api?.provider ?? ''}</span></p>
                              <p className="text-xs text-muted-foreground mt-0.5">{api?.recommendation ?? ''}</p>
                            </div>
                          </div>
                        ))
                      ) : <p className="text-sm text-muted-foreground">No API evaluations available.</p>}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Security & Ops Tab */}
            <TabsContent value="security">
              <div className="space-y-4">
                {(arch?.security_considerations ?? '').length > 0 && (
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><LuShield className="w-4 h-4" /> Security Considerations</CardTitle></CardHeader>
                    <CardContent>{renderMarkdown(arch?.security_considerations ?? '')}</CardContent>
                  </Card>
                )}
                {(arch?.scalability_analysis ?? '').length > 0 && (
                  <Card className="glass-card">
                    <CardHeader className="pb-2"><CardTitle className="text-sm flex items-center gap-2"><LuGitBranch className="w-4 h-4" /> Scalability Analysis</CardTitle></CardHeader>
                    <CardContent>{renderMarkdown(arch?.scalability_analysis ?? '')}</CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Back */}
      <div className="flex justify-start">
        <Button variant="outline" size="sm" onClick={onBack}>Back to Requirements</Button>
      </div>
    </div>
  )
}
