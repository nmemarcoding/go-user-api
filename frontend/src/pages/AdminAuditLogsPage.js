import { useEffect, useMemo, useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import Select from '../components/forms/Select';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import ErrorAlert from '../components/feedback/ErrorAlert';
import Modal from '../components/modal/Modal';
import PageHeader from '../components/layout/PageHeader';
import AdminStatusBadge from '../components/admin/AdminStatusBadge';
import AdminTable from '../components/admin/AdminTable';
import useAdminStore from '../store/adminStore';
import { formatAdminDateTime } from '../utils/admin';

const actionOptions = [
  { value: '', label: 'All actions' },
  { value: 'user_created', label: 'User created' },
  { value: 'user_updated', label: 'User updated' },
  { value: 'user_status_changed', label: 'Status changed' },
  { value: 'setting_updated', label: 'Setting updated' },
  { value: 'notification_sent', label: 'Notification sent' },
];

function AdminAuditLogsPage() {
  const {
    auditLogs,
    auditLogsLoading,
    auditLogsError,
    auditLogsPagination,
    auditLogsFilters,
    fetchAdminAuditLogs,
    setAuditLogsFilter,
  } = useAdminStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [expandedLog, setExpandedLog] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  useEffect(() => {
    fetchAdminAuditLogs(1, auditLogsFilters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!autoRefresh) {
      return undefined;
    }

    const interval = window.setInterval(() => {
      fetchAdminAuditLogs(auditLogsPagination.currentPage, auditLogsFilters);
    }, 30000);

    return () => window.clearInterval(interval);
  }, [autoRefresh, auditLogsFilters, auditLogsPagination.currentPage, fetchAdminAuditLogs]);

  const dateFrom = useMemo(
    () => (auditLogsFilters.dateFrom ? new Date(auditLogsFilters.dateFrom) : null),
    [auditLogsFilters.dateFrom]
  );
  const dateTo = useMemo(
    () => (auditLogsFilters.dateTo ? new Date(auditLogsFilters.dateTo) : null),
    [auditLogsFilters.dateTo]
  );

  const filteredLogs = useMemo(() => {
    if (!searchTerm.trim()) {
      return auditLogs;
    }

    const needle = searchTerm.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const details = typeof log.details === 'string' ? log.details : JSON.stringify(log.details || {});
      const createdAt = log.created_at ? new Date(log.created_at) : null;
      const inDateRange =
        (!dateFrom || (createdAt && createdAt >= dateFrom)) &&
        (!dateTo || (createdAt && createdAt <= new Date(dateTo.getTime() + 24 * 60 * 60 * 1000 - 1)));

      if (!inDateRange) {
        return false;
      }

      return (
        String(log.action || '').toLowerCase().includes(needle) ||
        String(log.entity_type || '').toLowerCase().includes(needle) ||
        details.toLowerCase().includes(needle)
      );
    });
  }, [auditLogs, dateFrom, dateTo, searchTerm]);

  const exportCsv = () => {
    const headers = ['Date', 'Action', 'Entity', 'Entity ID', 'User ID', 'Details'];
    const rows = filteredLogs.map((log) => [
      formatAdminDateTime(log.created_at),
      log.action,
      log.entity_type,
      log.entity_id,
      log.user_id || '',
      typeof log.details === 'string' ? log.details : JSON.stringify(log.details || {}),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'audit-logs.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (auditLogsLoading && auditLogs.length === 0) {
    return <Loader label="Loading audit logs" />;
  }

  return (
    <div className="space-y-6 pb-6">
      <PageHeader
        eyebrow="Admin"
        title="Audit Logs"
        description={`Total: ${auditLogsPagination.totalRecords} logs`}
        action={
          <Button variant="secondary" onClick={() => fetchAdminAuditLogs(auditLogsPagination.currentPage, auditLogsFilters)}>
            Refresh
          </Button>
        }
      />

      {auditLogsError ? (
        <ErrorAlert title="Unable to load logs" description={auditLogsError} onRetry={() => fetchAdminAuditLogs(1, auditLogsFilters)} />
      ) : null}

      <Card>
        <div className="space-y-4">
          {/* Mobile layout */}
          <div className="md:hidden space-y-4">
            <Input
              id="admin-audit-search"
              label="Search"
              placeholder="Search logs"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <Select
              id="admin-audit-action"
              label="Action"
              value={auditLogsFilters.action || ''}
              onChange={(event) => setAuditLogsFilter('action', event.target.value || null)}
            >
              {actionOptions.map((option) => (
                <option key={option.value || 'all'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Input
              id="admin-audit-user"
              label="User ID"
              type="number"
              value={auditLogsFilters.userId || ''}
              onChange={(event) => setAuditLogsFilter('userId', event.target.value ? Number(event.target.value) : null)}
            />
            <Select
              id="admin-audit-entity"
              label="Entity"
              value={auditLogsFilters.entityType || ''}
              onChange={(event) => setAuditLogsFilter('entityType', event.target.value || null)}
            >
              <option value="">All entities</option>
              <option value="user">User</option>
              <option value="workout">Workout</option>
              <option value="setting">Setting</option>
              <option value="notification">Notification</option>
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input
                id="admin-audit-date-from"
                label="From"
                type="date"
                value={auditLogsFilters.dateFrom || ''}
                onChange={(event) => setAuditLogsFilter('dateFrom', event.target.value || null)}
              />
              <Input
                id="admin-audit-date-to"
                label="To"
                type="date"
                value={auditLogsFilters.dateTo || ''}
                onChange={(event) => setAuditLogsFilter('dateTo', event.target.value || null)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setAutoRefresh((value) => !value)}>
                {autoRefresh ? 'Stop auto' : 'Auto refresh'}
              </Button>
              <Button variant="secondary" onClick={exportCsv}>
                Export CSV
              </Button>
            </div>
          </div>

          {/* Desktop layout */}
          <div className="hidden md:grid gap-4 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr_0.8fr_0.8fr_auto]">
            <Input
              id="admin-audit-search"
              label="Search"
              placeholder="Search logs"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
            <Select
              id="admin-audit-action"
              label="Action"
              value={auditLogsFilters.action || ''}
              onChange={(event) => setAuditLogsFilter('action', event.target.value || null)}
            >
              {actionOptions.map((option) => (
                <option key={option.value || 'all'} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Input
              id="admin-audit-user"
              label="User ID"
              type="number"
              value={auditLogsFilters.userId || ''}
              onChange={(event) => setAuditLogsFilter('userId', event.target.value ? Number(event.target.value) : null)}
            />
            <Select
              id="admin-audit-entity"
              label="Entity"
              value={auditLogsFilters.entityType || ''}
              onChange={(event) => setAuditLogsFilter('entityType', event.target.value || null)}
            >
              <option value="">All entities</option>
              <option value="user">User</option>
              <option value="workout">Workout</option>
              <option value="setting">Setting</option>
              <option value="notification">Notification</option>
            </Select>
            <Input
              id="admin-audit-date-from"
              label="From"
              type="date"
              value={auditLogsFilters.dateFrom || ''}
              onChange={(event) => setAuditLogsFilter('dateFrom', event.target.value || null)}
            />
            <Input
              id="admin-audit-date-to"
              label="To"
              type="date"
              value={auditLogsFilters.dateTo || ''}
              onChange={(event) => setAuditLogsFilter('dateTo', event.target.value || null)}
            />
            <div className="flex items-end gap-3">
              <Button variant="secondary" onClick={() => setAutoRefresh((value) => !value)}>
                {autoRefresh ? 'Stop auto' : 'Auto refresh'}
              </Button>
              <Button variant="secondary" onClick={exportCsv}>
                Export CSV
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Desktop table view */}
      <div className="hidden md:block">
        <AdminTable
          loading={auditLogsLoading && auditLogs.length > 0}
          columns={[
            { key: 'date', label: 'Date' },
            { key: 'action', label: 'Action' },
            { key: 'entity', label: 'Entity' },
            { key: 'user', label: 'User' },
            { key: 'details', label: 'Details' },
          ]}
          emptyState={<EmptyState title="No logs found" message="Try broadening your filters." />}
        >
          {filteredLogs.map((log) => (
            <tr key={log.id} className="hover:bg-surfaceMuted/50">
              <td className="px-4 py-4 text-sm text-text-secondary">{formatAdminDateTime(log.created_at)}</td>
              <td className="px-4 py-4 text-sm font-semibold text-text-primary">
                <AdminStatusBadge status="info">{log.action_label}</AdminStatusBadge>
              </td>
              <td className="px-4 py-4 text-sm text-text-secondary">{log.entity_type}</td>
              <td className="px-4 py-4 text-sm text-text-secondary">{log.user_id ?? 'system'}</td>
              <td className="px-4 py-4">
                <Button
                  variant="secondary"
                  onClick={() => setExpandedLog(log)}
                  aria-expanded={expandedLog?.id === log.id}
                  aria-controls={`audit-log-details-${log.id}`}
                >
                  View
                </Button>
              </td>
            </tr>
          ))}
        </AdminTable>
      </div>

      {/* Mobile card view */}
      <div className="md:hidden space-y-3">
        {auditLogsLoading && auditLogs.length > 0 ? (
          <div className="px-5 py-10 text-center text-sm text-text-secondary">Loading data...</div>
        ) : filteredLogs.length > 0 ? (
          filteredLogs.map((log) => (
            <div key={log.id} className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <AdminStatusBadge status="info">{log.action_label}</AdminStatusBadge>
                  </div>
                  <p className="text-xs font-semibold text-text-primary">{log.entity_type} #{log.entity_id}</p>
                </div>
              </div>
              <div className="space-y-2 text-xs text-text-secondary mb-3">
                <p><span className="font-semibold">Date:</span> {formatAdminDateTime(log.created_at)}</p>
                <p><span className="font-semibold">User:</span> {log.user_id ?? 'system'}</p>
              </div>
              <Button
                variant="secondary"
                className="w-full text-sm"
                onClick={() => setExpandedLog(log)}
                aria-expanded={expandedLog?.id === log.id}
                aria-controls={`audit-log-details-${log.id}`}
              >
                View Details
              </Button>
            </div>
          ))
        ) : (
          <div className="rounded-lg border border-border bg-background p-4 text-center">
            <p className="text-sm text-text-secondary">No logs found</p>
            <p className="text-xs text-text-muted mt-1">Try broadening your filters.</p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 rounded-[1.5rem] bg-surface px-5 py-4 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-text-secondary">
          Page {auditLogsPagination.currentPage} of {auditLogsPagination.totalPages} · {auditLogsPagination.totalRecords} total
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="secondary"
            onClick={() => fetchAdminAuditLogs(Math.max(1, auditLogsPagination.currentPage - 1), auditLogsFilters)}
            disabled={auditLogsPagination.currentPage <= 1}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            onClick={() => fetchAdminAuditLogs(Math.min(auditLogsPagination.totalPages, auditLogsPagination.currentPage + 1), auditLogsFilters)}
            disabled={auditLogsPagination.currentPage >= auditLogsPagination.totalPages}
          >
            Next
          </Button>
        </div>
      </div>

      <Modal
        isOpen={Boolean(expandedLog)}
        onClose={() => setExpandedLog(null)}
        title="Log details"
        description={expandedLog ? `${expandedLog.action_label} on ${formatAdminDateTime(expandedLog.created_at)}` : ''}
        footer={
          <div className="flex justify-end">
            <Button variant="secondary" onClick={() => setExpandedLog(null)}>
              Close
            </Button>
          </div>
        }
      >
        {expandedLog ? (
          <div id={`audit-log-details-${expandedLog.id}`} className="space-y-3 text-sm">
            <p><span className="font-semibold">Action:</span> {expandedLog.action}</p>
            <p><span className="font-semibold">Target:</span> {expandedLog.entity_type} #{expandedLog.entity_id}</p>
            <p><span className="font-semibold">Performed by:</span> {expandedLog.user_id ?? 'system'}</p>
            <p><span className="font-semibold">Date:</span> {formatAdminDateTime(expandedLog.created_at)}</p>
            <p><span className="font-semibold">Details:</span></p>
            <pre className="overflow-auto rounded-2xl bg-background p-4 text-xs text-text-secondary">
              {typeof expandedLog.details === 'string'
                ? expandedLog.details
                : JSON.stringify(expandedLog.details || {}, null, 2)}
            </pre>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

export default AdminAuditLogsPage;
