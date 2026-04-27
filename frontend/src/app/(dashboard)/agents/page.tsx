'use client';

import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { AgentCard } from '@/components/features/AgentCard';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { agentApi, sessionApi } from '@/lib/api';
import { Agent } from '@/types';
import { Plus, Bot, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

const AGENT_TYPE_OPTIONS = [
  { value: 'CLAUDE_CODE', label: 'Claude Code' },
  { value: 'GITHUB_COPILOT', label: 'GitHub Copilot' },
  { value: 'CURSOR', label: 'Cursor' },
  { value: 'OPENAI_CODEX', label: 'OpenAI Codex' },
  { value: 'CUSTOM', label: 'Custom' },
];

interface AgentForm {
  name: string;
  description: string;
  type: string;
  endpoint: string;
  apiKey: string;
}

interface SessionForm {
  title: string;
  prompt: string;
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editAgent, setEditAgent] = useState<Agent | null>(null);
  const [deleteAgent, setDeleteAgent] = useState<Agent | null>(null);
  const [sessionAgent, setSessionAgent] = useState<Agent | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const agentForm = useForm<AgentForm>();
  const sessionForm = useForm<SessionForm>();

  const fetchAgents = async () => {
    try {
      const { data } = await agentApi.list();
      setAgents(data.agents);
    } catch {
      toast.error('Failed to load agents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAgents(); }, []);

  useEffect(() => {
    if (editAgent) {
      agentForm.reset({
        name: editAgent.name,
        description: editAgent.description || '',
        type: editAgent.type,
        endpoint: editAgent.endpoint || '',
        apiKey: editAgent.apiKey || '',
      });
    } else {
      agentForm.reset({ name: '', description: '', type: 'CLAUDE_CODE', endpoint: '', apiKey: '' });
    }
  }, [editAgent, createOpen]);

  const handleCreate = async (data: AgentForm) => {
    setSubmitting(true);
    try {
      await agentApi.create(data);
      toast.success('Agent created!');
      setCreateOpen(false);
      fetchAgents();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to create agent');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async (data: AgentForm) => {
    if (!editAgent) return;
    setSubmitting(true);
    try {
      await agentApi.update(editAgent.id, data);
      toast.success('Agent updated!');
      setEditAgent(null);
      fetchAgents();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to update agent');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteAgent) return;
    setSubmitting(true);
    try {
      await agentApi.delete(deleteAgent.id);
      toast.success('Agent deleted');
      setDeleteAgent(null);
      fetchAgents();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to delete agent');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewSession = async (data: SessionForm) => {
    if (!sessionAgent) return;
    setSubmitting(true);
    try {
      await sessionApi.create({ agentId: sessionAgent.id, ...data });
      toast.success('Session started!');
      setSessionAgent(null);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to start session');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = agents.filter((a) =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    (a.description || '').toLowerCase().includes(search.toLowerCase())
  );

  const AgentFormContent = ({ onSubmit }: { onSubmit: (d: AgentForm) => void }) => (
    <form onSubmit={agentForm.handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Agent Name"
        placeholder="Claude Code (Production)"
        error={agentForm.formState.errors.name?.message}
        {...agentForm.register('name', { required: 'Name is required' })}
      />
      <Textarea
        label="Description"
        placeholder="What does this agent do?"
        rows={2}
        {...agentForm.register('description')}
      />
      <Select
        label="Agent Type"
        options={AGENT_TYPE_OPTIONS}
        {...agentForm.register('type')}
      />
      <Input
        label="Endpoint URL (optional)"
        placeholder="https://api.example.com/agent"
        type="url"
        {...agentForm.register('endpoint')}
      />
      <Input
        label="API Key (optional)"
        type="password"
        placeholder="sk-..."
        {...agentForm.register('apiKey')}
      />
      <div className="flex gap-2 justify-end pt-2">
        <Button type="button" variant="secondary" onClick={() => { setCreateOpen(false); setEditAgent(null); }}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {editAgent ? 'Save changes' : 'Create agent'}
        </Button>
      </div>
    </form>
  );

  return (
    <div className="flex flex-col flex-1">
      <Header
        title="Agents"
        description="Manage your AI coding agents"
        actions={
          <Button size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={() => setCreateOpen(true)}>
            New Agent
          </Button>
        }
      />

      <div className="p-6 space-y-4 flex-1">
        {/* Search */}
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-tertiary" />
          <input
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="Search agents..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-44 bg-white rounded-lg border border-border animate-pulse-slow" />
            ))}
          </div>
        ) : !filtered.length ? (
          <div className="empty-state">
            <Bot className="empty-state-icon" />
            <p className="empty-state-title">{search ? 'No agents found' : 'No agents yet'}</p>
            <p className="empty-state-desc">
              {search ? 'Try a different search term' : 'Add your first coding agent to get started'}
            </p>
            {!search && (
              <Button className="mt-4" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
                Add Agent
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((agent) => (
              <AgentCard
                key={agent.id}
                agent={agent}
                onEdit={setEditAgent}
                onDelete={setDeleteAgent}
                onNewSession={setSessionAgent}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="New Agent" description="Register a coding agent to start tracking sessions">
        <AgentFormContent onSubmit={handleCreate} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!editAgent} onClose={() => setEditAgent(null)} title="Edit Agent">
        <AgentFormContent onSubmit={handleEdit} />
      </Modal>

      {/* Delete Confirm */}
      <Modal open={!!deleteAgent} onClose={() => setDeleteAgent(null)} title="Delete Agent" size="sm">
        <p className="text-sm text-ink-secondary mb-5">
          Are you sure you want to delete <strong>{deleteAgent?.name}</strong>? All associated sessions and logs will also be removed.
        </p>
        <div className="flex gap-2 justify-end">
          <Button variant="secondary" onClick={() => setDeleteAgent(null)}>Cancel</Button>
          <Button variant="danger" loading={submitting} onClick={handleDelete}>Delete</Button>
        </div>
      </Modal>

      {/* New Session Modal */}
      <Modal open={!!sessionAgent} onClose={() => setSessionAgent(null)} title={`New Session — ${sessionAgent?.name}`}>
        <form onSubmit={sessionForm.handleSubmit(handleNewSession)} className="space-y-4">
          <Input
            label="Session Title"
            placeholder="Refactor auth module"
            error={sessionForm.formState.errors.title?.message}
            {...sessionForm.register('title', { required: 'Title is required' })}
          />
          <Textarea
            label="Prompt / Task (optional)"
            placeholder="Describe what the agent should do..."
            rows={3}
            {...sessionForm.register('prompt')}
          />
          <div className="flex gap-2 justify-end pt-2">
            <Button type="button" variant="secondary" onClick={() => setSessionAgent(null)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Start Session</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
