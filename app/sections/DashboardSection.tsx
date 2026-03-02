'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { HiOutlineDocumentText, HiOutlineFolderOpen, HiOutlinePaperAirplane, HiOutlinePencilSquare } from 'react-icons/hi2'
import { FiPlus, FiSearch, FiClock, FiTrash2 } from 'react-icons/fi'

export interface Project {
  id: string
  name: string
  client: string
  lastModified: string
  versionCount: number
  status: 'Draft' | 'In Review' | 'Complete'
}

interface DashboardSectionProps {
  projects: Project[]
  onNewProject: () => void
  onSelectProject: (project: Project) => void
  onDeleteProject: (id: string) => void
  useSampleData: boolean
}

const statusColors: Record<string, string> = {
  Draft: 'bg-blue-100 text-blue-700 border-blue-200',
  'In Review': 'bg-amber-100 text-amber-700 border-amber-200',
  Complete: 'bg-emerald-100 text-emerald-700 border-emerald-200',
}

export default function DashboardSection({
  projects,
  onNewProject,
  onSelectProject,
  onDeleteProject,
  useSampleData,
}: DashboardSectionProps) {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('all')

  const filteredProjects = React.useMemo(() => {
    const safeProjects = Array.isArray(projects) ? projects : []
    return safeProjects.filter((p) => {
      const matchesSearch =
        !searchQuery ||
        (p?.name ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p?.client ?? '').toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === 'all' || p?.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [projects, searchQuery, statusFilter])

  const safeProjects = Array.isArray(projects) ? projects : []
  const totalProjects = safeProjects.length
  const draftCount = safeProjects.filter((p) => p?.status === 'Draft').length
  const reviewCount = safeProjects.filter((p) => p?.status === 'In Review').length
  const completeCount = safeProjects.filter((p) => p?.status === 'Complete').length

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your architecture documentation projects
          </p>
        </div>
        <Button onClick={onNewProject} className="gap-2">
          <FiPlus className="w-4 h-4" />
          New Project
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10">
              <HiOutlineFolderOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total Projects</p>
              <p className="text-xl font-semibold text-foreground">{totalProjects}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10">
              <HiOutlinePencilSquare className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Active Drafts</p>
              <p className="text-xl font-semibold text-foreground">{draftCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10">
              <HiOutlineDocumentText className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">In Review</p>
              <p className="text-xl font-semibold text-foreground">{reviewCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="glass-card">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10">
              <HiOutlinePaperAirplane className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Completed</p>
              <p className="text-xl font-semibold text-foreground">{completeCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-[160px]">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Draft">Draft</SelectItem>
            <SelectItem value="In Review">In Review</SelectItem>
            <SelectItem value="Complete">Complete</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <Card className="glass-card">
          <CardContent className="py-16 text-center">
            <HiOutlineFolderOpen className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              {totalProjects === 0 ? 'Create your first project' : 'No matching projects'}
            </h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
              {totalProjects === 0
                ? 'Get started by creating a new architecture documentation project.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
            {totalProjects === 0 && (
              <Button onClick={onNewProject} className="gap-2">
                <FiPlus className="w-4 h-4" />
                New Project
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProjects.map((project) => (
            <Card
              key={project?.id ?? Math.random().toString()}
              className="glass-card cursor-pointer transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 group"
              onClick={() => onSelectProject(project)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base font-semibold leading-snug line-clamp-2">
                    {project?.name ?? 'Untitled Project'}
                  </CardTitle>
                  <Badge variant="outline" className={statusColors[project?.status ?? 'Draft'] ?? statusColors.Draft}>
                    {project?.status ?? 'Draft'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-muted-foreground mb-3">
                  Client: {project?.client ?? 'N/A'}
                </p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <FiClock className="w-3.5 h-3.5" />
                    {project?.lastModified ?? 'Unknown'}
                  </span>
                  <span>{project?.versionCount ?? 0} version{(project?.versionCount ?? 0) !== 1 ? 's' : ''}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7 px-2"
                    onClick={(e) => {
                      e.stopPropagation()
                      onSelectProject(project)
                    }}
                  >
                    Open
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-xs h-7 px-2 text-destructive hover:text-destructive"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteProject(project?.id ?? '')
                    }}
                  >
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
