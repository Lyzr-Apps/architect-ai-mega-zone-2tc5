'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { HiOutlineDocumentArrowDown } from 'react-icons/hi2'
import { FiArrowLeft, FiCheckCircle, FiAlertTriangle, FiTarget, FiCalendar, FiDollarSign } from 'react-icons/fi'
import { LuLayers, LuArrowRight } from 'react-icons/lu'

interface ArtifactFile {
  file_url?: string
  name?: string
  format_type?: string
}

interface ClientProposal {
  executive_summary?: {
    project_overview?: string
    value_proposition?: string
    key_highlights?: string[]
  }
  scope_definition?: {
    included?: string[]
    excluded?: string[]
    deliverables?: string[]
  }
  architecture_overview?: {
    summary?: string
    key_components?: { name?: string; description?: string }[]
    technology_stack_summary?: string
  }
  implementation_timeline?: {
    total_duration?: string
    phases?: {
      phase_name?: string
      duration?: string
      milestones?: string[]
      deliverables?: string[]
    }[]
  }
  cost_framework?: {
    cost_categories?: { category?: string; description?: string; considerations?: string }[]
    pricing_notes?: string
  }
  risk_assessment?: {
    risk?: string
    likelihood?: string
    impact?: string
    mitigation_strategy?: string
  }[]
  next_steps?: {
    action?: string
    owner?: string
    timeline?: string
  }[]
}

interface ProposalPreviewSectionProps {
  proposal: ClientProposal | null
  artifactFiles: ArtifactFile[]
  onBackToDocument: () => void
  projectName: string
  versionNumber: string
  timestamp: string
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

const likelihoodColor: Record<string, string> = {
  High: 'bg-red-100 text-red-700',
  Medium: 'bg-amber-100 text-amber-700',
  Low: 'bg-emerald-100 text-emerald-700',
}

export default function ProposalPreviewSection({
  proposal,
  artifactFiles,
  onBackToDocument,
  projectName,
  versionNumber,
  timestamp,
}: ProposalPreviewSectionProps) {
  if (!proposal) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">No proposal generated yet.</p>
      </div>
    )
  }

  const exec = proposal?.executive_summary
  const scope = proposal?.scope_definition
  const archOverview = proposal?.architecture_overview
  const timeline = proposal?.implementation_timeline
  const costs = proposal?.cost_framework
  const risks = Array.isArray(proposal?.risk_assessment) ? proposal.risk_assessment : []
  const nextSteps = Array.isArray(proposal?.next_steps) ? proposal.next_steps : []
  const safeArtifacts = Array.isArray(artifactFiles) ? artifactFiles : []

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Client Proposal</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{projectName}</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {safeArtifacts.map((file, i) => (
            <Button key={i} variant="outline" size="sm" asChild className="gap-1.5 text-xs">
              <a href={file?.file_url ?? '#'} target="_blank" rel="noopener noreferrer">
                <HiOutlineDocumentArrowDown className="w-3.5 h-3.5" />
                Download {file?.name ?? file?.format_type ?? `File ${i + 1}`}
              </a>
            </Button>
          ))}
          <Button variant="outline" size="sm" onClick={onBackToDocument} className="gap-1.5 text-xs">
            <FiArrowLeft className="w-3.5 h-3.5" />
            Back to Document
          </Button>
        </div>
      </div>

      {/* Metadata */}
      <Card className="glass-card">
        <CardContent className="py-3 flex items-center gap-6 text-xs text-muted-foreground flex-wrap">
          <span>Version: {versionNumber || 'N/A'}</span>
          <span>Generated: {timestamp || 'N/A'}</span>
          <span>Project: {projectName || 'N/A'}</span>
        </CardContent>
      </Card>

      {/* Executive Summary */}
      {exec && (
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FiTarget className="w-4 h-4 text-primary" /> Executive Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(exec?.project_overview ?? '').length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Project Overview</p>
                {renderMarkdown(exec?.project_overview ?? '')}
              </div>
            )}
            {(exec?.value_proposition ?? '').length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Value Proposition</p>
                {renderMarkdown(exec?.value_proposition ?? '')}
              </div>
            )}
            {Array.isArray(exec?.key_highlights) && exec.key_highlights.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Key Highlights</p>
                <ul className="space-y-1">
                  {exec.key_highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <FiCheckCircle className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                      {h ?? ''}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Scope Definition */}
      {scope && (
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Scope Definition</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-xs font-semibold text-emerald-600 mb-2">Included</p>
                <ul className="space-y-1">
                  {Array.isArray(scope?.included) && scope.included.map((item, i) => (
                    <li key={i} className="text-sm flex items-start gap-1.5">
                      <FiCheckCircle className="w-3 h-3 text-emerald-500 mt-1 shrink-0" />
                      {item ?? ''}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-red-600 mb-2">Excluded</p>
                <ul className="space-y-1">
                  {Array.isArray(scope?.excluded) && scope.excluded.map((item, i) => (
                    <li key={i} className="text-sm flex items-start gap-1.5 text-muted-foreground">
                      <FiAlertTriangle className="w-3 h-3 text-red-400 mt-1 shrink-0" />
                      {item ?? ''}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-blue-600 mb-2">Deliverables</p>
                <ul className="space-y-1">
                  {Array.isArray(scope?.deliverables) && scope.deliverables.map((item, i) => (
                    <li key={i} className="text-sm flex items-start gap-1.5">
                      <LuArrowRight className="w-3 h-3 text-blue-500 mt-1 shrink-0" />
                      {item ?? ''}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Architecture Overview */}
      {archOverview && (
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <LuLayers className="w-4 h-4 text-primary" /> Architecture Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {(archOverview?.summary ?? '').length > 0 && renderMarkdown(archOverview?.summary ?? '')}
            {Array.isArray(archOverview?.key_components) && archOverview.key_components.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                {archOverview.key_components.map((comp, i) => (
                  <div key={i} className="p-3 rounded-lg bg-muted/50 border border-border/50">
                    <p className="text-sm font-semibold">{comp?.name ?? ''}</p>
                    <p className="text-xs text-muted-foreground mt-1">{comp?.description ?? ''}</p>
                  </div>
                ))}
              </div>
            )}
            {(archOverview?.technology_stack_summary ?? '').length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Technology Stack</p>
                {renderMarkdown(archOverview?.technology_stack_summary ?? '')}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Implementation Timeline */}
      {timeline && (
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FiCalendar className="w-4 h-4 text-primary" /> Implementation Timeline
            </CardTitle>
            {(timeline?.total_duration ?? '').length > 0 && (
              <p className="text-xs text-muted-foreground">Total Duration: {timeline.total_duration}</p>
            )}
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Array.isArray(timeline?.phases) && timeline.phases.map((phase, i) => (
                <div key={i} className="relative pl-6 border-l-2 border-primary/30 pb-2">
                  <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[10px] font-bold">{i + 1}</div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-sm font-semibold">{phase?.phase_name ?? ''}</p>
                    <Badge variant="outline" className="text-[10px]">{phase?.duration ?? ''}</Badge>
                  </div>
                  {Array.isArray(phase?.milestones) && phase.milestones.length > 0 && (
                    <div className="mb-1">
                      <p className="text-xs text-muted-foreground font-medium">Milestones:</p>
                      <ul className="ml-2">
                        {phase.milestones.map((m, j) => (
                          <li key={j} className="text-xs text-muted-foreground list-disc ml-2">{m ?? ''}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {Array.isArray(phase?.deliverables) && phase.deliverables.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground font-medium">Deliverables:</p>
                      <ul className="ml-2">
                        {phase.deliverables.map((d, j) => (
                          <li key={j} className="text-xs text-muted-foreground list-disc ml-2">{d ?? ''}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Cost Framework */}
      {costs && (
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FiDollarSign className="w-4 h-4 text-primary" /> Cost Framework
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {Array.isArray(costs?.cost_categories) && costs.cost_categories.map((cat, i) => (
              <div key={i} className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-medium">{cat?.category ?? ''}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{cat?.description ?? ''}</p>
                {(cat?.considerations ?? '').length > 0 && (
                  <p className="text-xs text-muted-foreground/80 mt-1 italic">{cat.considerations}</p>
                )}
              </div>
            ))}
            {(costs?.pricing_notes ?? '').length > 0 && (
              <div className="pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground">{costs.pricing_notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Risk Assessment */}
      {risks.length > 0 && (
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <FiAlertTriangle className="w-4 h-4 text-amber-500" /> Risk Assessment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {risks.map((risk, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/50 border border-border/50">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-sm font-medium">{risk?.risk ?? ''}</p>
                    <div className="flex gap-1.5 shrink-0">
                      <Badge className={`text-[10px] ${likelihoodColor[risk?.likelihood ?? ''] ?? 'bg-gray-100 text-gray-600'}`}>
                        {risk?.likelihood ?? ''} Likelihood
                      </Badge>
                      <Badge className={`text-[10px] ${likelihoodColor[risk?.impact ?? ''] ?? 'bg-gray-100 text-gray-600'}`}>
                        {risk?.impact ?? ''} Impact
                      </Badge>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{risk?.mitigation_strategy ?? ''}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Next Steps */}
      {nextSteps.length > 0 && (
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Next Steps</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {nextSteps.map((step, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{step?.action ?? ''}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                      <span>Owner: {step?.owner ?? 'TBD'}</span>
                      <span>Timeline: {step?.timeline ?? 'TBD'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Back */}
      <div className="flex justify-start pb-8">
        <Button variant="outline" size="sm" onClick={onBackToDocument} className="gap-1.5">
          <FiArrowLeft className="w-3.5 h-3.5" />
          Back to Document
        </Button>
      </div>
    </div>
  )
}
