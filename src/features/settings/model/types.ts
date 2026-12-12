export type Language = 'en' | 'ru';

/** Account preferences stored in the API (one record per user). */
export type UserSettings = {
  id: number;
  userId: number;
  language: Language;
  emailNotifications: boolean;
};

export type SettingsChanges = Partial<Pick<UserSettings, 'language' | 'emailNotifications'>>;
