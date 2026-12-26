'use client';

import React from 'react';
import { Users, Eye, Clock, Zap, ShieldCheck, ArrowRight } from 'lucide-react';
import { UserAccountStatus, UserRole } from '@ai-gurukul/types';
import {
  AdminEmptyState,
  AdminStatCard,
  DailyTrendChart,
  HorizontalBarList,
  formatDuration,
  formatTimestamp,
} from './AdminCharts';

export function OverviewSection({
  data,
  onNavigate,
}: {
  data: any;
  onNavigate?: (tab: 'feedback' | 'logs') => void;
}) {
  if (!data) return <AdminEmptyState message="Loading overview metrics..." />;
  const kpis = data.kpis || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      {/* Row 1: 4 Equal KPI Cards */}
      <div className="admin-kpi-grid-4">
        <AdminStatCard
          label="Total Users"
          value={kpis.totalUsers ?? 0}
          sublabel={`${kpis.newUsersToday ?? 0} joined today`}
          icon={<Users size={17} strokeWidth={1.6} aria-hidden="true" />}
        />
        <AdminStatCard
          label="Active Today"
          value={kpis.activeUsersToday ?? 0}
          sublabel={`${kpis.loginsToday ?? 0} logins today`}
          icon={<Eye size={17} strokeWidth={1.6} aria-hidden="true" />}
        />
        <AdminStatCard
          label="Active Sessions"
          value={kpis.activeSessions ?? 0}
          sublabel={`Avg duration ${formatDuration(kpis.avgSessionDurationSeconds)}`}
          icon={<Clock size={17} strokeWidth={1.6} aria-hidden="true" />}
        />
        <AdminStatCard
          label="Tracked Events"
          value={kpis.totalActivities ?? 0}
          sublabel={`${kpis.adminUsers ?? 0} admins`}
          icon={<Zap size={17} strokeWidth={1.6} aria-hidden="true" />}
        />
      </div>

      {/* Row 2: Asymmetric 2:1 Bento Row */}
      <div className="admin-bento-2-1">
        <DailyTrendChart
          title="Platform Activity & Signups"
          subtitle="Platform Signups & Activity Trend"
          data={data.dailyTrend || []}
          series={[
            { key: 'activities', label: 'Activities', color: '#D9B46B' },
            { key: 'signups', label: 'New Users', color: '#B8633E' },
          ]}
        />

        <div className="admin-action-stack">
          <button
            type="button"
            className="admin-bento-card admin-action-card"
            onClick={() => onNavigate?.('feedback')}
          >
            <div className="admin-kpi-top">
              <span className="admin-kpi-label">Open Feedback</span>
              <span className="admin-amber-badge" title="Open Feedback">
                <span className="admin-amber-dot" />
              </span>
            </div>
            <div className="admin-kpi-value" style={{ color: '#D9B46B' }}>
              {Number(kpis.openFeedback ?? 0).toLocaleString()}
            </div>
            <div className="admin-action-footer">
              <span className="admin-kpi-sublabel">
                {Number(kpis.totalFeedback ?? 0).toLocaleString()} total reports
              </span>
              <ArrowRight size={16} strokeWidth={1.75} className="admin-action-arrow" aria-hidden="true" />
            </div>
          </button>

          <button
            type="button"
            className="admin-bento-card admin-action-card"
            onClick={() => onNavigate?.('logs')}
          >
            <div className="admin-kpi-top">
              <span className="admin-kpi-label">Admin Audit Logs</span>
              <span className="admin-icon-badge">
                <ShieldCheck size={17} strokeWidth={1.6} aria-hidden="true" />
              </span>
            </div>
            <div className="admin-kpi-value">
              {Number(kpis.totalAdminLogs ?? 0).toLocaleString()}
            </div>
            <div className="admin-action-footer">
              <span className="admin-kpi-sublabel">
                {Number(kpis.disabledUsers ?? 0).toLocaleString()} disabled accounts
              </span>
              <ArrowRight size={16} strokeWidth={1.75} className="admin-action-arrow" aria-hidden="true" />
            </div>
          </button>
        </div>
      </div>

      {/* Feature Usage & Device Breakdown */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '18px',
        }}
      >
        <HorizontalBarList
          title="Feature Usage Breakdown"
          items={(data.featureUsage || []).map((f: any) => ({
            label: f.feature,
            value: f.count,
          }))}
        />
        <HorizontalBarList
          title="Device Breakdown"
          items={(data.deviceBreakdown || []).map((d: any) => ({
            label: d.device,
            value: d.count,
          }))}
        />
      </div>

      {/* Recent User Activities */}
      <div className="admin-bento-card" style={{ padding: '20px 22px' }}>
        <h3 className="admin-card-heading" style={{ marginBottom: '0.9rem' }}>
          Recent User Activities
        </h3>
        {(data.recentActivities || []).length === 0 ? (
          <AdminEmptyState message="No activity events recorded yet." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                  <th style={{ padding: '0.55rem 0.5rem' }}>User</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Feature</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Event</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Path / Target</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Device</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {data.recentActivities.map((act: any) => (
                  <tr key={act.id} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                    <td style={{ padding: '0.55rem 0.5rem', color: 'var(--text-vellum)' }}>
                      {act.userName || act.userEmail || 'Visitor'}
                    </td>
                    <td style={{ padding: '0.55rem 0.5rem', textTransform: 'capitalize', color: 'var(--gold-radiance)' }}>
                      {act.feature}
                    </td>
                    <td style={{ padding: '0.55rem 0.5rem', color: 'var(--text-dust)' }}>{act.eventType}</td>
                    <td style={{ padding: '0.55rem 0.5rem', color: 'var(--text-dust)' }}>
                      {act.entityTitle || act.path}
                    </td>
                    <td style={{ padding: '0.55rem 0.5rem', textTransform: 'capitalize', color: 'var(--text-dust)' }}>
                      {act.deviceType}
                    </td>
                    <td style={{ padding: '0.55rem 0.5rem', color: 'var(--text-dust)', whiteSpace: 'nowrap' }}>
                      {formatTimestamp(act.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function UsersSection({
  data,
  currentUserId,
  search,
  roleFilter,
  statusFilter,
  onSearchChange,
  onRoleFilterChange,
  onStatusFilterChange,
  onPageChange,
  onChangeRole,
  onChangeStatus,
}: {
  data: any;
  currentUserId: string;
  search: string;
  roleFilter: string;
  statusFilter: string;
  onSearchChange: (val: string) => void;
  onRoleFilterChange: (val: string) => void;
  onStatusFilterChange: (val: string) => void;
  onPageChange: (page: number) => void;
  onChangeRole: (userId: string, role: UserRole) => void;
  onChangeStatus: (userId: string, status: UserAccountStatus) => void;
}) {
  const summary = data?.summary || {};
  const items = data?.items || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '0.85rem',
        }}
      >
        <AdminStatCard label="Total Accounts" value={summary.total ?? 0} />
        <AdminStatCard label="Active" value={summary.active ?? 0} accent="#6EC28E" />
        <AdminStatCard label="Admins" value={summary.admins ?? 0} />
        <AdminStatCard label="Disabled" value={summary.disabled ?? 0} accent="#F87171" />
      </div>

      <div
        className="temple-card"
        style={{
          padding: '1rem 1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.75rem',
          alignItems: 'center',
        }}
      >
        <input
          type="search"
          className="input-sacred"
          placeholder="Search name or email..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{ flex: '1 1 220px' }}
        />
        <select
          className="input-sacred"
          value={roleFilter}
          onChange={(e) => onRoleFilterChange(e.target.value)}
          style={{ width: '150px' }}
        >
          <option value="all">All Roles</option>
          <option value="learner">Learner</option>
          <option value="scholar">Scholar</option>
          <option value="admin">Admin</option>
        </select>
        <select
          className="input-sacred"
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
          style={{ width: '150px' }}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      <div className="temple-card" style={{ padding: '1.15rem' }}>
        {items.length === 0 ? (
          <AdminEmptyState message="No users match your current filters." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Name</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Email</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Role</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Status</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Logins / Events</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Last Login</th>
                  <th style={{ padding: '0.55rem 0.5rem' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((u: any) => {
                  const isSelf = u.id === currentUserId;
                  const nextStatus: UserAccountStatus = u.status === 'disabled' ? 'active' : 'disabled';
                  return (
                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                      <td style={{ padding: '0.6rem 0.5rem', color: 'var(--text-vellum)', fontWeight: 500 }}>
                        {u.displayName} {isSelf ? '(You)' : ''}
                      </td>
                      <td style={{ padding: '0.6rem 0.5rem', color: 'var(--text-dust)' }}>{u.email}</td>
                      <td style={{ padding: '0.6rem 0.5rem' }}>
                        <select
                          disabled={isSelf}
                          value={u.role}
                          onChange={(e) => onChangeRole(u.id, e.target.value as UserRole)}
                          className="input-sacred"
                          style={{ padding: '0.25rem 0.45rem', fontSize: '0.78rem', width: '105px' }}
                        >
                          <option value="learner">learner</option>
                          <option value="scholar">scholar</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td style={{ padding: '0.6rem 0.5rem' }}>
                        <span
                          style={{
                            padding: '0.18rem 0.5rem',
                            borderRadius: '999px',
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            background: u.status === 'disabled' ? 'rgba(239,68,68,0.16)' : 'rgba(34,197,94,0.15)',
                            color: u.status === 'disabled' ? '#F87171' : '#047857',
                          }}
                        >
                          {u.status || 'active'}
                        </span>
                      </td>
                      <td style={{ padding: '0.6rem 0.5rem', color: 'var(--text-dust)', fontVariantNumeric: 'tabular-nums' }}>
                        {u.loginCount ?? 0} / {u.activityCount ?? 0}
                      </td>
                      <td style={{ padding: '0.6rem 0.5rem', color: 'var(--text-dust)', whiteSpace: 'nowrap' }}>
                        {formatTimestamp(u.lastLogin || u.createdAt)}
                      </td>
                      <td style={{ padding: '0.6rem 0.5rem' }}>
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => onChangeStatus(u.id, nextStatus)}
                          className="btn-outline-sacred"
                          style={{
                            padding: '0.25rem 0.6rem',
                            fontSize: '0.74rem',
                            opacity: isSelf ? 0.45 : 1,
                            cursor: isSelf ? 'not-allowed' : 'pointer',
                          }}
                        >
                          {u.status === 'disabled' ? 'Activate' : 'Disable'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {data?.totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dust)' }}>
              Page {data.page} of {data.totalPages} ({data.total} users)
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn-outline-sacred"
                disabled={data.page <= 1}
                onClick={() => onPageChange(data.page - 1)}
                style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }}
              >
                Prev
              </button>
              <button
                type="button"
                className="btn-outline-sacred"
                disabled={data.page >= data.totalPages}
                onClick={() => onPageChange(data.page + 1)}
                style={{ padding: '0.3rem 0.7rem', fontSize: '0.78rem' }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ActivitiesSection({
  data,
  search,
  featureFilter,
  onSearchChange,
  onFeatureFilterChange,
  onPageChange,
}: {
  data: any;
  search: string;
  featureFilter: string;
  onSearchChange: (v: string) => void;
  onFeatureFilterChange: (v: string) => void;
  onPageChange: (p: number) => void;
}) {
  const items = data?.items || [];
  const sessions = data?.activeSessions || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div
        className="temple-card"
        style={{ padding: '1rem 1.25rem', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}
      >
        <input
          type="search"
          className="input-sacred"
          placeholder="Search user email, name, path, entity..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{ flex: '1 1 220px' }}
        />
        <select
          className="input-sacred"
          value={featureFilter}
          onChange={(e) => onFeatureFilterChange(e.target.value)}
          style={{ width: '175px' }}
        >
          <option value="all">All Features</option>
          <option value="library">Library</option>
          <option value="translation">Translation</option>
          <option value="mentor">AI Mentor</option>
          <option value="ayurveda">Ayurveda</option>
          <option value="graph">Knowledge Graph</option>
          <option value="quiz">Quizzes</option>
          <option value="gamification">Gamification</option>
          <option value="auth">Auth</option>
          <option value="feedback">Feedback</option>
        </select>
      </div>

      <div className="temple-card" style={{ padding: '1.15rem' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-radiance)', marginTop: 0 }}>
          Activity Stream ({data?.total ?? 0})
        </h3>
        {items.length === 0 ? (
          <AdminEmptyState message="No activity logs recorded for the current filter." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                  <th style={{ padding: '0.5rem' }}>User</th>
                  <th style={{ padding: '0.5rem' }}>Feature</th>
                  <th style={{ padding: '0.5rem' }}>Event</th>
                  <th style={{ padding: '0.5rem' }}>Detail / Path</th>
                  <th style={{ padding: '0.5rem' }}>Duration</th>
                  <th style={{ padding: '0.5rem' }}>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {items.map((act: any) => (
                  <tr key={act.id} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                    <td style={{ padding: '0.5rem', color: 'var(--text-vellum)' }}>
                      {act.userName || act.userEmail || 'Visitor'}
                    </td>
                    <td style={{ padding: '0.5rem', textTransform: 'capitalize', color: 'var(--gold-radiance)' }}>
                      {act.feature}
                    </td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{act.eventType}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>
                      {act.entityTitle ? `${act.entityTitle} (${act.path})` : act.path}
                    </td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>
                      {act.durationSeconds ? formatDuration(act.durationSeconds) : '—'}
                    </td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)', whiteSpace: 'nowrap' }}>
                      {formatTimestamp(act.timestamp)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data?.totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.9rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-dust)' }}>
              Page {data.page} of {data.totalPages}
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn-outline-sacred"
                disabled={data.page <= 1}
                onClick={() => onPageChange(data.page - 1)}
                style={{ padding: '0.28rem 0.65rem', fontSize: '0.78rem' }}
              >
                Prev
              </button>
              <button
                type="button"
                className="btn-outline-sacred"
                disabled={data.page >= data.totalPages}
                onClick={() => onPageChange(data.page + 1)}
                style={{ padding: '0.28rem 0.65rem', fontSize: '0.78rem' }}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="temple-card" style={{ padding: '1.15rem' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-radiance)', marginTop: 0 }}>
          Active User Sessions ({sessions.length})
        </h3>
        {sessions.length === 0 ? (
          <AdminEmptyState message="No active sessions right now." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                  <th style={{ padding: '0.5rem' }}>User</th>
                  <th style={{ padding: '0.5rem' }}>Method</th>
                  <th style={{ padding: '0.5rem' }}>Device</th>
                  <th style={{ padding: '0.5rem' }}>IP Address</th>
                  <th style={{ padding: '0.5rem' }}>Started</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((s: any) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                    <td style={{ padding: '0.5rem', color: 'var(--text-vellum)' }}>
                      {s.userName || s.userEmail || s.userId}
                    </td>
                    <td style={{ padding: '0.5rem', color: 'var(--gold-radiance)' }}>{s.loginMethod || 'password'}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)', textTransform: 'capitalize' }}>
                      {s.deviceType || 'unknown'}
                    </td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{s.ipAddress || 'unknown'}</td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)' }}>{formatTimestamp(s.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function ScripturesSection({ data }: { data: any }) {
  if (!data) return <AdminEmptyState message="Loading scripture analytics..." />;
  const summary = data.summary || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '0.9rem' }}>
        <AdminStatCard label="Indexed Verses" value={summary.totalVerses ?? 0} />
        <AdminStatCard label="RAG Documents" value={summary.totalDocuments ?? 0} />
        <AdminStatCard label="Scripture Reads" value={summary.scriptureReadsTotal ?? 0} />
        <AdminStatCard label="Avg Read Time" value={formatDuration(summary.avgReadDurationSeconds)} />
      </div>
      <DailyTrendChart
        title="Daily Scripture Reading Activity"
        data={data.dailyTrend || []}
        series={[{ key: 'reads', label: 'Scripture Reads', color: 'var(--gold-sacred)' }]}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <HorizontalBarList
          title="Most Explored Chapters & Texts"
          items={(data.topScriptures || []).map((s: any) => ({
            label: s.title,
            value: s.views,
            hint: formatDuration(s.avgDurationSeconds),
          }))}
        />
        <HorizontalBarList
          title="Canonical Verses by Domain"
          items={(data.versesByDomain || []).map((v: any) => ({
            label: v.domain,
            value: v.count,
          }))}
        />
      </div>
    </div>
  );
}

export function MentorsSection({
  data,
  search,
  onSearchChange,
}: {
  data: any;
  search: string;
  onSearchChange: (val: string) => void;
}) {
  if (!data) return <AdminEmptyState message="Loading AI mentor analytics..." />;
  const summary = data.summary || {};
  const wisdomHistory = data.wisdomHistory || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.9rem' }}>
        <AdminStatCard label="Total Conversations" value={summary.totalConversations ?? 0} />
        <AdminStatCard label="Total Messages" value={summary.totalMessages ?? 0} />
        <AdminStatCard label="Wisdom History Q&As" value={summary.totalWisdomHistory ?? 0} accent="#6EC28E" />
        <AdminStatCard label="Tracked Interactions" value={summary.mentorInteractions ?? 0} />
      </div>
      <DailyTrendChart
        title="Daily AI Mentor Interactions"
        data={data.dailyTrend || []}
        series={[{ key: 'interactions', label: 'Mentor Chats', color: '#8B5CF6' }]}
      />
      <HorizontalBarList
        title="Conversations by Mentor Persona"
        items={(data.personaBreakdown || []).map((p: any) => ({
          label: p.persona,
          value: p.conversations,
          hint: `${p.messages} msgs`,
        }))}
      />

      <div className="temple-card" style={{ padding: '1.15rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            marginBottom: '0.85rem',
          }}
        >
          <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-radiance)', margin: 0 }}>
            User Wisdom History ({wisdomHistory.length})
          </h3>
          <input
            type="search"
            className="input-sacred"
            placeholder="Search user, mentor, or question..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{ width: '260px', padding: '0.35rem 0.7rem', fontSize: '0.82rem' }}
          />
        </div>

        {wisdomHistory.length === 0 ? (
          <AdminEmptyState message="No wisdom Q&A history stored yet." />
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(198, 164, 92,0.2)', textAlign: 'left', color: 'var(--text-dust)' }}>
                  <th style={{ padding: '0.5rem' }}>User</th>
                  <th style={{ padding: '0.5rem' }}>Mentor</th>
                  <th style={{ padding: '0.5rem' }}>Question</th>
                  <th style={{ padding: '0.5rem' }}>Answer Preview</th>
                  <th style={{ padding: '0.5rem' }}>Citations</th>
                  <th style={{ padding: '0.5rem' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {wisdomHistory.map((item: any) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid rgba(198, 164, 92,0.08)' }}>
                    <td style={{ padding: '0.5rem', color: 'var(--text-vellum)' }}>
                      {item.userName || item.userEmail || 'Seeker'}
                    </td>
                    <td style={{ padding: '0.5rem', textTransform: 'capitalize', color: 'var(--gold-radiance)' }}>
                      {item.persona}
                    </td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-vellum)', maxWidth: '240px' }}>
                      {item.question}
                    </td>
                    <td
                      title={item.answer}
                      style={{
                        padding: '0.5rem',
                        color: 'var(--text-dust)',
                        maxWidth: '300px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.answer}
                    </td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)', fontVariantNumeric: 'tabular-nums' }}>
                      {item.citationsCount ?? 0}
                    </td>
                    <td style={{ padding: '0.5rem', color: 'var(--text-dust)', whiteSpace: 'nowrap' }}>
                      {formatTimestamp(item.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function TranslationsSection({ data }: { data: any }) {
  if (!data) return <AdminEmptyState message="Loading translation analytics..." />;
  const summary = data.summary || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.9rem' }}>
        <AdminStatCard label="Manuscripts Indexed" value={summary.totalManuscripts ?? 0} />
        <AdminStatCard label="Translation Events" value={summary.totalTranslationEvents ?? 0} />
      </div>
      <DailyTrendChart
        title="Daily Translation Studio Activity"
        data={data.dailyTrend || []}
        series={[{ key: 'translations', label: 'Translations', color: '#3A9B8C' }]}
      />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        <HorizontalBarList
          title="Popular Language Pairs"
          items={(data.languagePairUsage || []).map((l: any) => ({
            label: `${l.sourceLanguage} -> ${l.targetLanguage} (${l.mode})`,
            value: l.count,
          }))}
        />
        <HorizontalBarList
          title="Manuscript Languages in DB"
          items={(data.manuscriptLanguages || []).map((m: any) => ({
            label: m.language,
            value: m.count,
          }))}
        />
      </div>
    </div>
  );
}
