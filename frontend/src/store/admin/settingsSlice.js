import { getAdminSettings, updateAdminSetting as updateAdminSettingService } from '../../services/adminService';
import { getApiErrorMessage } from '../../utils/apiError';

const IMPLEMENTED_SETTING_KEYS = ['allowed_weight_units', 'allowed_height_units', 'max_plan_days_per_week'];

export const createSettingsSlice = (set, get) => ({
  settings: [],
  settingsLoading: false,
  settingsError: null,
  settingsChanged: {},

  fetchAdminSettings: async () => {
    set({ settingsLoading: true, settingsError: null });
    try {
      const result = (await getAdminSettings()) || {};
      const filteredSettings = (result.settings || []).filter((setting) =>
        IMPLEMENTED_SETTING_KEYS.includes(setting.key)
      );
      set({
        settings: filteredSettings,
        settingsLoading: false,
        settingsError: null,
      });
      return { ...result, settings: filteredSettings };
    } catch (error) {
      set({
        settingsLoading: false,
        settingsError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  updateAdminSetting: async (settingKey, newValue) => {
    const previousSettings = get().settings;
    const previousChanged = get().settingsChanged;

    const nextSettings = previousSettings.map((setting) =>
      setting.key === settingKey
        ? { ...setting, value: newValue, rawValue: newValue, changed: true }
        : setting
    );

    set({
      settings: nextSettings,
      settingsChanged: {
        ...previousChanged,
        [settingKey]: newValue,
      },
    });

    try {
      const response = await updateAdminSettingService(settingKey, newValue);
      const updatedSetting = response.setting
        ? {
            ...response.setting,
            changed: false,
          }
        : null;

      if (updatedSetting) {
        set({
          settings: get().settings.map((setting) =>
            setting.key === settingKey ? { ...setting, ...updatedSetting, changed: false } : setting
          ),
          settingsChanged: {
            ...get().settingsChanged,
            [settingKey]: false,
          },
          settingsError: null,
        });
      }

      return response;
    } catch (error) {
      set({
        settings: previousSettings,
        settingsChanged: previousChanged,
        settingsError: getApiErrorMessage(error),
      });
      throw error;
    }
  },

  resetSettingsChanges: () => set({ settingsChanged: {} }),
});
