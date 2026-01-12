/**
 * Task Coordinator Manager UI
 *
 * Main interface for the multi-agent system:
 * - Task Coordinator Manager (orchestrator)
 * - Research Assistant (sub-agent)
 * - Content Generator (sub-agent)
 */

import { useState } from 'react'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Loader2,
  Send,
  CheckCircle,
  XCircle,
  FileText,
  Search,
  Sparkles,
  Users,
  Brain,
  Lightbulb
} from 'lucide-react'
import { cn } from '@/lib/utils'

// =============================================================================
// Agent IDs (from workflow.json)
// =============================================================================

const MANAGER_AGENT_ID = '69654baa53963ad1e115114b'
const RESEARCH_AGENT_ID = '69654b81ee6d749fb303d17d'
const CONTENT_AGENT_ID = '69654b94ee6d749fb303d183'

// =============================================================================
// TypeScript Interfaces (from REAL test responses)
// =============================================================================

interface SubAgentResult {
  agent_name: string
  status: string
  output: {
    research_data?: string
    blog_post?: string
  }
}

interface ManagerResult {
  final_output: {
    aggregated: string
  }
  sub_agent_results: SubAgentResult[]
  summary: string
  workflow_completed: boolean
}

interface ResearchResult {
  answer: string
  sources: string[]
  key_insights: string[]
  confidence: number
  related_topics: string[]
}

interface ContentResult {
  content: string
  content_type: string
  word_count: number
  key_points: string[]
  suggestions: string[]
}

// =============================================================================
// Sub-Components (defined inline)
// =============================================================================

function LoadingState() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center space-y-3">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" />
        <p className="text-sm text-gray-600">Processing your request...</p>
      </div>
    </div>
  )
}

function ErrorDisplay({ message }: { message: string }) {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="pt-6">
        <div className="flex items-start gap-3">
          <XCircle className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-medium text-red-900">Error</p>
            <p className="text-sm text-red-700 mt-1">{message}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ResearchPanel({ data }: { data: ResearchResult }) {
  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Search className="h-5 w-5 text-blue-600" />
          <CardTitle className="text-lg">Research Results</CardTitle>
        </div>
        <CardDescription>
          Confidence: {(data.confidence * 100).toFixed(0)}%
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="font-semibold text-sm text-gray-700 mb-2">Answer</h4>
          <p className="text-sm text-gray-900 leading-relaxed">{data.answer}</p>
        </div>

        {data.key_insights && data.key_insights.length > 0 && (
          <div>
            <h4 className="font-semibold text-sm text-gray-700 mb-2 flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              Key Insights
            </h4>
            <ul className="space-y-2">
              {data.key_insights.map((insight, i) => (
                <li key={i} className="text-sm text-gray-800 flex gap-2">
                  <span className="text-blue-600 shrink-0">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {data.sources && data.sources.length > 0 && (
          <div>
            <h4 className="font-semibold text-sm text-gray-700 mb-2">Sources</h4>
            <div className="flex flex-wrap gap-2">
              {data.sources.map((source, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {source}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {data.related_topics && data.related_topics.length > 0 && (
          <div>
            <h4 className="font-semibold text-sm text-gray-700 mb-2">Related Topics</h4>
            <div className="flex flex-wrap gap-2">
              {data.related_topics.map((topic, i) => (
                <Badge key={i} className="text-xs bg-blue-100 text-blue-700 hover:bg-blue-200">
                  {topic}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function ContentPanel({ data }: { data: ContentResult }) {
  return (
    <Card className="border-purple-200 bg-purple-50/50">
      <CardHeader>
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-purple-600" />
          <CardTitle className="text-lg">Generated Content</CardTitle>
        </div>
        <CardDescription>
          Type: {data.content_type} • {data.word_count} words
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <ScrollArea className="h-64 rounded-md border bg-white p-4">
            <p className="text-sm text-gray-900 leading-relaxed whitespace-pre-line">
              {data.content}
            </p>
          </ScrollArea>
        </div>

        {data.key_points && data.key_points.length > 0 && (
          <div>
            <h4 className="font-semibold text-sm text-gray-700 mb-2 flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Key Points
            </h4>
            <ul className="space-y-1">
              {data.key_points.map((point, i) => (
                <li key={i} className="text-sm text-gray-800 flex gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {data.suggestions && data.suggestions.length > 0 && (
          <div>
            <h4 className="font-semibold text-sm text-gray-700 mb-2">Suggestions</h4>
            <ul className="space-y-1">
              {data.suggestions.map((suggestion, i) => (
                <li key={i} className="text-xs text-gray-600 flex gap-2">
                  <span className="text-purple-600 shrink-0">→</span>
                  <span>{suggestion}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function SubAgentPanel({ result }: { result: SubAgentResult }) {
  const isResearch = result.agent_name === 'Research Assistant'
  const isContent = result.agent_name === 'Content Generator'

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        {isResearch && <Search className="h-4 w-4 text-blue-600" />}
        {isContent && <FileText className="h-4 w-4 text-purple-600" />}
        <h4 className="font-semibold text-sm">{result.agent_name}</h4>
        <Badge
          variant={result.status === 'success' ? 'default' : 'destructive'}
          className="text-xs"
        >
          {result.status}
        </Badge>
      </div>

      {result.output.research_data && (
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
          <p className="text-sm text-gray-800">{result.output.research_data}</p>
        </div>
      )}

      {result.output.blog_post && (
        <div className="bg-purple-50 border border-purple-200 rounded-md p-3">
          <ScrollArea className="max-h-48">
            <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-line">
              {result.output.blog_post}
            </p>
          </ScrollArea>
        </div>
      )}
    </div>
  )
}

function ManagerResultsPanel({ result }: { result: ManagerResult }) {
  return (
    <div className="space-y-6">
      {/* Workflow Status */}
      <Card className="border-green-200 bg-green-50/50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <CheckCircle className="h-6 w-6 text-green-600 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-green-900">Workflow Completed</p>
              <p className="text-sm text-green-700 mt-1">{result.summary}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Final Output */}
      {result.final_output && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-indigo-600" />
              <CardTitle className="text-lg">Aggregated Results</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-800">{result.final_output.aggregated}</p>
          </CardContent>
        </Card>
      )}

      {/* Sub-Agent Results */}
      {result.sub_agent_results && result.sub_agent_results.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-gray-600" />
              <CardTitle className="text-lg">Sub-Agent Outputs</CardTitle>
            </div>
            <CardDescription>
              {result.sub_agent_results.length} agent{result.sub_agent_results.length !== 1 ? 's' : ''} contributed
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.sub_agent_results.map((subResult, i) => (
              <div key={i}>
                {i > 0 && <Separator className="my-4" />}
                <SubAgentPanel result={subResult} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// =============================================================================
// Main Page Component
// =============================================================================

export default function Home() {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [managerResponse, setManagerResponse] = useState<NormalizedAgentResponse | null>(null)
  const [researchResponse, setResearchResponse] = useState<NormalizedAgentResponse | null>(null)
  const [contentResponse, setContentResponse] = useState<NormalizedAgentResponse | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return

    setLoading(true)
    setError(null)
    setManagerResponse(null)
    setResearchResponse(null)
    setContentResponse(null)

    try {
      // Call the Task Coordinator Manager
      const result = await callAIAgent(input, MANAGER_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setManagerResponse(result.response)
      } else {
        setError(result.error || result.response.message || 'Failed to process request')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }

  const handleDirectResearch = async () => {
    if (!input.trim()) return

    setLoading(true)
    setError(null)
    setResearchResponse(null)

    try {
      const result = await callAIAgent(input, RESEARCH_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setResearchResponse(result.response)
      } else {
        setError(result.error || result.response.message || 'Research failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }

  const handleDirectContent = async () => {
    if (!input.trim()) return

    setLoading(true)
    setError(null)
    setContentResponse(null)

    try {
      const result = await callAIAgent(input, CONTENT_AGENT_ID)

      if (result.success && result.response.status === 'success') {
        setContentResponse(result.response)
      } else {
        setError(result.error || result.response.message || 'Content generation failed')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Brain className="h-10 w-10 text-indigo-600" />
            <h1 className="text-4xl font-bold text-gray-900">
              Task Coordinator Manager
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Multi-agent system orchestrating research and content generation
          </p>
        </div>

        {/* Input Section */}
        <Card className="mb-8 shadow-lg border-2">
          <CardHeader>
            <CardTitle className="text-xl">Submit Your Task</CardTitle>
            <CardDescription>
              Describe your research and content needs in natural language
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Example: I need to research AI trends and create a blog post about them"
                className="min-h-[120px] resize-none text-base"
                disabled={loading}
              />

              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Run Full Workflow
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDirectResearch}
                  disabled={loading || !input.trim()}
                  className="border-blue-300 hover:bg-blue-50"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Research Only
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDirectContent}
                  disabled={loading || !input.trim()}
                  className="border-purple-300 hover:bg-purple-50"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Content
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Loading State */}
        {loading && <LoadingState />}

        {/* Error Display */}
        {error && !loading && <ErrorDisplay message={error} />}

        {/* Manager Results */}
        {managerResponse && managerResponse.status === 'success' && !loading && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ManagerResultsPanel result={managerResponse.result as ManagerResult} />
          </div>
        )}

        {/* Direct Research Results */}
        {researchResponse && researchResponse.status === 'success' && !loading && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ResearchPanel data={researchResponse.result as ResearchResult} />
          </div>
        )}

        {/* Direct Content Results */}
        {contentResponse && contentResponse.status === 'success' && !loading && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ContentPanel data={contentResponse.result as ContentResult} />
          </div>
        )}

        {/* Example Prompts */}
        {!managerResponse && !researchResponse && !contentResponse && !loading && !error && (
          <Card className="border-dashed border-2 border-gray-300 bg-white/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-amber-500" />
                Example Prompts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                <button
                  onClick={() => setInput('I need to research AI trends and create a blog post about them')}
                  className="text-left p-3 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
                >
                  <p className="text-sm font-medium text-gray-900">
                    Research AI trends and create a blog post
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Full workflow: Research + Content Generation
                  </p>
                </button>

                <button
                  onClick={() => setInput('What are the latest trends in AI and machine learning for 2025?')}
                  className="text-left p-3 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors"
                >
                  <p className="text-sm font-medium text-gray-900">
                    What are the latest trends in AI for 2025?
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Research only
                  </p>
                </button>

                <button
                  onClick={() => setInput('Create a blog post about AI agents, multi-modal AI, and AI safety concerns')}
                  className="text-left p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50/50 transition-colors"
                >
                  <p className="text-sm font-medium text-gray-900">
                    Create a blog post about AI agents and safety
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    Content generation only
                  </p>
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Footer Info */}
        <div className="mt-12 text-center text-sm text-gray-500">
          <p className="flex items-center justify-center gap-2">
            <Users className="h-4 w-4" />
            Powered by 3 specialized AI agents working together
          </p>
        </div>
      </div>
    </div>
  )
}
