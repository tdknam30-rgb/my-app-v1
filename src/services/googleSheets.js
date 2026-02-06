import axios from 'axios';
import { CONFIG } from '../utils/constants';

/**
 * 社員マスタ全体を取得
 * @param {string} accessToken - Google OAuth 2.0アクセストークン
 * @returns {Promise<Array>} 社員データの配列 [{id, name, office}]
 */
export const fetchEmployeeMaster = async (accessToken) => {
  try {
    const url = `${CONFIG.SHEETS_API_BASE_URL}/${CONFIG.SPREADSHEET_ID}/values/${CONFIG.MASTER_SHEET_NAME}!A:C`;

    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const rows = response.data.values || [];

    // ヘッダー行を除外し、データ行のみを処理
    const employees = rows.slice(1).map(row => ({
      id: row[0] || '',
      name: row[1] || '',
      office: row[2] || '',
    }));

    return employees;
  } catch (error) {
    console.error('Error fetching employee master:', error);
    throw new Error('社員マスタの取得に失敗しました');
  }
};

/**
 * 所属（事務所名）のユニークリストを取得
 * @param {string} accessToken - Google OAuth 2.0アクセストークン
 * @returns {Promise<Array>} 所属名の配列
 */
export const getOfficeList = async (accessToken) => {
  try {
    const employees = await fetchEmployeeMaster(accessToken);

    // 所属の重複を除いてユニークリストを作成
    const offices = [...new Set(employees.map(emp => emp.office))].filter(office => office !== '');

    return offices.sort(); // アルファベット順にソート
  } catch (error) {
    console.error('Error getting office list:', error);
    throw new Error('所属リストの取得に失敗しました');
  }
};

/**
 * 指定された所属に属する社員リストを取得
 * @param {string} accessToken - Google OAuth 2.0アクセストークン
 * @param {string} office - 所属名
 * @returns {Promise<Array>} 社員データの配列
 */
export const getEmployeesByOffice = async (accessToken, office) => {
  try {
    const employees = await fetchEmployeeMaster(accessToken);

    // 指定された所属でフィルタリング
    const filteredEmployees = employees.filter(emp => emp.office === office);

    return filteredEmployees;
  } catch (error) {
    console.error('Error getting employees by office:', error);
    throw new Error('社員リストの取得に失敗しました');
  }
};

/**
 * 出勤前チェック記録を追記
 * @param {string} accessToken - Google OAuth 2.0アクセストークン
 * @param {Object} data - 記録データ
 * @returns {Promise<void>}
 */
export const appendMorningRecord = async (accessToken, data) => {
  try {
    const { reportDate, employeeName, office, licenseCheck, dailyCheck, validityCheck, morningValue } = data;

    const url = `${CONFIG.SHEETS_API_BASE_URL}/${CONFIG.SPREADSHEET_ID}/values/${CONFIG.RECORD_SHEET_NAME}!A:I:append`;

    const values = [
      [
        '', // A列: ID（自動採番または空欄）
        reportDate, // B列: 報告日
        employeeName, // C列: 報告者名
        licenseCheck, // D列: 免許携帯確認
        dailyCheck, // E列: 日常点検
        validityCheck, // F列: 検知の有効性
        morningValue, // G列: 出社前数値
        '', // H列: 帰社前数値（空欄）
        office, // I列: 所属
      ],
    ];

    await axios.post(
      url,
      {
        values,
        valueInputOption: 'USER_ENTERED',
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          valueInputOption: 'USER_ENTERED',
        },
      }
    );

    console.log('Morning record appended successfully');
  } catch (error) {
    console.error('Error appending morning record:', error);
    throw new Error('出勤前記録の保存に失敗しました');
  }
};

/**
 * 帰社前チェック記録を追記
 * @param {string} accessToken - Google OAuth 2.0アクセストークン
 * @param {Object} data - 記録データ
 * @returns {Promise<void>}
 */
export const appendEveningRecord = async (accessToken, data) => {
  try {
    const { reportDate, employeeName, office, eveningValue } = data;

    const url = `${CONFIG.SHEETS_API_BASE_URL}/${CONFIG.SPREADSHEET_ID}/values/${CONFIG.RECORD_SHEET_NAME}!A:I:append`;

    const values = [
      [
        '', // A列: ID（自動採番または空欄）
        reportDate, // B列: 報告日
        employeeName, // C列: 報告者名
        '', // D列: 免許携帯確認（空欄）
        '', // E列: 日常点検（空欄）
        '', // F列: 検知の有効性（空欄）
        '', // G列: 出社前数値（空欄）
        eveningValue, // H列: 帰社前数値
        office, // I列: 所属
      ],
    ];

    await axios.post(
      url,
      {
        values,
        valueInputOption: 'USER_ENTERED',
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        params: {
          valueInputOption: 'USER_ENTERED',
        },
      }
    );

    console.log('Evening record appended successfully');
  } catch (error) {
    console.error('Error appending evening record:', error);
    throw new Error('帰社前記録の保存に失敗しました');
  }
};
