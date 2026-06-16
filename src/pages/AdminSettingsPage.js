import { useEffect, useMemo, useState } from 'react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input from '../components/forms/Input';
import Select from '../components/forms/Select';
import Checkbox from '../components/forms/Checkbox';
import Textarea from '../components/forms/Textarea';
import Loader from '../components/feedback/Loader';
import EmptyState from '../components/feedback/EmptyState';
import ErrorAlert from '../components/feedback/ErrorAlert';
import PageHeader from '../components/layout/PageHeader';
import AdminStatusBadge from '../components/admin/AdminStatusBadge';
import useAdminStore from '../store/adminStore';
import { formatAdminDateTime } from '../utils/admin';

function SettingField({ setting, value, onChange }) {
  if (setting.type === 'boolean') {
    return (
      <Checkbox
        id={`setting-${setting.key}`}
        label={setting.label}
        helperText={setting.description}
        checked={Boolean(value)}
        onChange={(event) => onChange(event.target.checked)}
      />
    );
  }

  if (setting.type === 'number') {
    return (
      <Input
        id={`setting-${setting.key}`}
        label={setting.label}
        helperText={setting.description}
        type="number"
        value={value}
        onChange={(event) => onChange(event.target.value === '' ? '' : Number(event.target.value))}
      />
    );
  }

  if (setting.type === 'json') {
    return (
      <Textarea
        id={`setting-${setting.key}`}
        label={setting.label}
        helperText={setting.description}
        rows={3}
        value={typeof value === 'string' ? value : JSON.stringify(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  if (setting.options?.length) {
    return (
      <Select
        id={`setting-${setting.key}`}
        label={setting.label}
        helperText={setting.description}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {setting.options.map((option) => (
          <option key={String(option.value)} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    );
  }

  return (
    <Input
      id={`setting-${setting.key}`}
      label={setting.label}
      helperText={setting.description}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function AdminSettingsPage() {
  const {
    settings,
    settingsLoading,
    settingsError,
    fetchAdminSettings,
    updateAdminSetting,
    resetSettingsChanges,
  } = useAdminStore();

  const [draftValues, setDraftValues] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchAdminSettings();
  }, [fetchAdminSettings]);

  useEffect(() => {
    if (settings.length === 0) {
      return;
    }

    const nextDrafts = {};
    settings.forEach((setting) => {
      nextDrafts[setting.key] = setting.value;
    });
    setDraftValues(nextDrafts);
  }, [settings]);

  const groupedSettings = useMemo(() => {
    return settings.reduce((groups, setting) => {
      const category = setting.category || 'General';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(setting);
      return groups;
    }, {});
  }, [settings]);

  const changedEntries = useMemo(() => {
    return Object.entries(draftValues).filter(([key, value]) => {
      const original = settings.find((setting) => setting.key === key)?.value;
      return JSON.stringify(original) !== JSON.stringify(value);
    });
  }, [draftValues, settings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      for (const [key, value] of changedEntries) {
        // eslint-disable-next-line no-await-in-loop
        await updateAdminSetting(key, value);
      }
      await fetchAdminSettings();
      resetSettingsChanges();
    } catch (error) {
      // Store actions already capture the error state; keep the button responsive.
      void error;
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    const nextDrafts = {};
    settings.forEach((setting) => {
      nextDrafts[setting.key] = setting.value;
    });
    setDraftValues(nextDrafts);
    resetSettingsChanges();
  };

  if (settingsLoading && settings.length === 0) {
    return <Loader label="Loading settings" />;
  }

  return (
    <div className="space-y-6 pb-28 sm:pb-6">
      <PageHeader
        eyebrow="Admin"
        title="System Settings"
        description="Edit the application-level settings that power auth, email, and notifications."
      />

      {settingsError ? (
        <ErrorAlert title="Unable to load settings" description={settingsError} onRetry={() => fetchAdminSettings()} />
      ) : null}

      <div className="space-y-5 sm:space-y-6">
        {Object.entries(groupedSettings).map(([category, categorySettings]) => (
          <Card key={category} title={category} subtitle={`${categorySettings.length} setting(s)`}>
            <div className="grid gap-5">
              {categorySettings.map((setting) => (
                <div key={setting.key} className="space-y-3 rounded-2xl bg-background px-4 py-5 sm:px-5 sm:py-6">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-text-primary sm:text-sm">{setting.label}</p>
                      <p className="mt-1 text-sm text-text-muted sm:text-xs">{setting.description}</p>
                    </div>
                    <AdminStatusBadge status={setting.changed ? 'warning' : 'healthy'} className="w-fit">
                      {setting.changed ? 'Changed' : 'Saved'}
                    </AdminStatusBadge>
                  </div>
                  <SettingField
                    setting={setting}
                    value={draftValues[setting.key] ?? setting.value}
                    onChange={(value) => setDraftValues((current) => ({ ...current, [setting.key]: value }))}
                  />
                  <p className="text-sm text-text-muted sm:text-xs">
                    Updated {formatAdminDateTime(setting.updated_at || null)}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {settings.length === 0 ? (
        <EmptyState title="No settings found" message="The backend did not return any configurable settings." />
      ) : null}

      <div className="sticky bottom-0 flex flex-col gap-3 rounded-t-[1.5rem] bg-surface px-4 py-4 shadow-card sm:px-5 sm:py-5 md:flex-row md:items-center md:justify-between">
        <p className="text-base font-medium text-text-secondary sm:text-sm">
          {changedEntries.length} setting{changedEntries.length === 1 ? '' : 's'} have unsaved changes
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:gap-3">
          <Button variant="secondary" onClick={handleCancel} disabled={changedEntries.length === 0} className="w-full sm:w-auto">
            Cancel
          </Button>
          <Button onClick={handleSave} loading={isSaving} disabled={changedEntries.length === 0} className="w-full sm:w-auto">
            Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}

export default AdminSettingsPage;
