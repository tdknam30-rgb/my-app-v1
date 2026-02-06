import {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  SPREADSHEET_ID,
  MASTER_SHEET_NAME,
  RECORD_SHEET_NAME,
} from '@env';

export const CONFIG = {
  GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET,
  SPREADSHEET_ID,
  MASTER_SHEET_NAME,
  RECORD_SHEET_NAME,

  // Google Sheets API設定
  SHEETS_API_BASE_URL: 'https://sheets.googleapis.com/v4/spreadsheets',
  SHEETS_API_SCOPE: 'https://www.googleapis.com/auth/spreadsheets',

  // OAuth設定
  OAUTH_REDIRECT_URI: 'alcoholcheck://oauth',
};
