'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiPlus, FiX, FiSend, FiChevronUp, FiChevronDown } from 'react-icons/fi'
import { HiOutlineCog6Tooth } from 'react-icons/hi2'
import { LuLoader2 } from 'react-icons/lu'

interface RequirementRow {
  id: string
  text: string
  priority: 'Critical' | 'High' | 'Medium' | 'Low'
}

export interface RequirementsFormData {
  projectName: string
  clientName: string
  systemContext: string
  functionalRequirements: RequirementRow[]
  nfrPerformance: string
  nfrSecurity: string
  nfrScalability: string
  constraints: string
  techStack: string
  vendorPreferences: string
  budgetRange: string
  timeline: string
  teamSize: string
  existingSystems: string
}

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

interface RequirementsSectionProps {
  formData: RequirementsFormData
  setFormData: React.Dispatch<React.SetStateAction<RequirementsFormData>>
  onGenerate: () => void
  loading: boolean
  onBack: () => void
}

const priorityColors: Record<string, string> = {
  Critical: 'bg-red-100 text-red-700',
  High: 'bg-orange-100 text-orange-700',
  Medium: 'bg-blue-100 text-blue-700',
  Low: 'bg-gray-100 text-gray-600',
}

export default function RequirementsSection({
  formData,
  setFormData,
  onGenerate,
  loading,
  onBack,
}: RequirementsSectionProps) {
  const [chatOpen, setChatOpen] = React.useState(false)
  const [chatMessages, setChatMessages] = React.useState<ChatMessage[]>([])
  const [chatInput, setChatInput] = React.useState('')

  const updateField = (field: keyof RequirementsFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const addRequirement = () => {
    setFormData((prev) => ({
      ...prev,
      functionalRequirements: [
        ...prev.functionalRequirements,
        { id: Date.now().toString(), text: '', priority: 'Medium' as const },
      ],
    }))
  }

  const removeRequirement = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      functionalRequirements: prev.functionalRequirements.filter((r) => r.id !== id),
    }))
  }

  const updateRequirement = (id: string, field: 'text' | 'priority', value: string) => {
    setFormData((prev) => ({
      ...prev,
      functionalRequirements: prev.functionalRequirements.map((r) =>
        r.id === id ? { ...r, [field]: value } : r
      ),
    }))
  }

  const handleChatSend = () => {
    if (!chatInput.trim()) return
    setChatMessages((prev) => [...prev, { role: 'user', content: chatInput }])
    setChatMessages((prev) => [
      ...prev,
      {
        role: 'assistant',
        content: `Based on your input "${chatInput}", consider adding specific requirements around data validation, error handling, and integration testing for this area.`,
      },
    ])
    setChatInput('')
  }

  const canGenerate = (formData?.projectName ?? '').trim().length > 0 && (formData?.systemContext ?? '').trim().length > 0

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Requirements Input</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Define your project requirements to generate architecture documentation
          </p>
        </div>
        <Button variant="outline" onClick={onBack} size="sm">
          Back to Dashboard
        </Button>
      </div>

      {/* Two-column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Project Metadata */}
        <div className="space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Project Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="projectName" className="text-xs font-medium">Project Name *</Label>
                <Input
                  id="projectName"
                  placeholder="e.g., Enterprise Data Platform"
                  value={formData?.projectName ?? ''}
                  onChange={(e) => updateField('projectName', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="clientName" className="text-xs font-medium">Client Name</Label>
                <Input
                  id="clientName"
                  placeholder="e.g., Acme Corporation"
                  value={formData?.clientName ?? ''}
                  onChange={(e) => updateField('clientName', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="systemContext" className="text-xs font-medium">System Context *</Label>
                <Textarea
                  id="systemContext"
                  placeholder="Describe the system you're designing, its purpose, key users, and business goals..."
                  value={formData?.systemContext ?? ''}
                  onChange={(e) => updateField('systemContext', e.target.value)}
                  rows={5}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          {/* Functional Requirements */}
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Functional Requirements</CardTitle>
                <Button variant="outline" size="sm" onClick={addRequirement} className="h-7 text-xs gap-1">
                  <FiPlus className="w-3 h-3" /> Add
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {Array.isArray(formData?.functionalRequirements) && formData.functionalRequirements.length > 0 ? (
                formData.functionalRequirements.map((req) => (
                  <div key={req.id} className="flex items-start gap-2">
                    <Input
                      placeholder="Requirement description..."
                      value={req?.text ?? ''}
                      onChange={(e) => updateRequirement(req.id, 'text', e.target.value)}
                      className="flex-1 text-sm"
                    />
                    <Select
                      value={req?.priority ?? 'Medium'}
                      onValueChange={(v) => updateRequirement(req.id, 'priority', v)}
                    >
                      <SelectTrigger className="w-[110px] h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Critical">Critical</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-9 w-9 p-0 text-muted-foreground hover:text-destructive"
                      onClick={() => removeRequirement(req.id)}
                    >
                      <FiX className="w-4 h-4" />
                    </Button>
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground text-center py-4">
                  No requirements added yet. Click "Add" to begin.
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - NFR, Constraints, Preferences */}
        <div className="space-y-4">
          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Non-Functional Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs font-medium">Performance</Label>
                <Textarea
                  placeholder="Response time targets, throughput requirements, concurrent users..."
                  value={formData?.nfrPerformance ?? ''}
                  onChange={(e) => updateField('nfrPerformance', e.target.value)}
                  rows={2}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-medium">Security</Label>
                <Textarea
                  placeholder="Authentication, authorization, data encryption, compliance requirements..."
                  value={formData?.nfrSecurity ?? ''}
                  onChange={(e) => updateField('nfrSecurity', e.target.value)}
                  rows={2}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-medium">Scalability</Label>
                <Textarea
                  placeholder="Expected growth, horizontal/vertical scaling, data volume projections..."
                  value={formData?.nfrScalability ?? ''}
                  onChange={(e) => updateField('nfrScalability', e.target.value)}
                  rows={2}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Integration & Technology</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-xs font-medium">Technology Stack Preferences</Label>
                <Input
                  placeholder="e.g., React, Node.js, PostgreSQL, AWS"
                  value={formData?.techStack ?? ''}
                  onChange={(e) => updateField('techStack', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-medium">Vendor Preferences</Label>
                <Input
                  placeholder="e.g., AWS preferred, open-source where possible"
                  value={formData?.vendorPreferences ?? ''}
                  onChange={(e) => updateField('vendorPreferences', e.target.value)}
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Constraints</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-medium">Budget Range</Label>
                  <Input
                    placeholder="e.g., $50k-$100k"
                    value={formData?.budgetRange ?? ''}
                    onChange={(e) => updateField('budgetRange', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium">Timeline</Label>
                  <Input
                    placeholder="e.g., 6 months"
                    value={formData?.timeline ?? ''}
                    onChange={(e) => updateField('timeline', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-medium">Team Size</Label>
                  <Input
                    placeholder="e.g., 5-8 engineers"
                    value={formData?.teamSize ?? ''}
                    onChange={(e) => updateField('teamSize', e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-medium">Existing Systems</Label>
                  <Input
                    placeholder="e.g., SAP, Salesforce"
                    value={formData?.existingSystems ?? ''}
                    onChange={(e) => updateField('existingSystems', e.target.value)}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex justify-end">
        <Button onClick={onGenerate} disabled={loading || !canGenerate} className="gap-2 px-6">
          {loading ? (
            <>
              <LuLoader2 className="w-4 h-4 animate-spin" />
              Orchestrating documentation pipeline...
            </>
          ) : (
            <>
              <HiOutlineCog6Tooth className="w-4 h-4" />
              Generate Design Document
            </>
          )}
        </Button>
      </div>

      {/* Expandable Chat Panel */}
      <Card className="glass-card">
        <CardHeader
          className="pb-2 cursor-pointer select-none"
          onClick={() => setChatOpen((prev) => !prev)}
        >
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold">Requirement Refinement Chat</CardTitle>
            {chatOpen ? <FiChevronDown className="w-4 h-4" /> : <FiChevronUp className="w-4 h-4" />}
          </div>
        </CardHeader>
        {chatOpen && (
          <CardContent className="pt-0">
            <Separator className="mb-3" />
            <ScrollArea className="h-48 mb-3">
              <div className="space-y-3 pr-3">
                {chatMessages.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-6">
                    Ask questions to refine your requirements. The assistant will suggest improvements.
                  </p>
                )}
                {chatMessages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="flex gap-2">
              <Input
                placeholder="Ask about requirements..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                className="flex-1 text-sm"
              />
              <Button size="sm" onClick={handleChatSend} disabled={!chatInput.trim()}>
                <FiSend className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
