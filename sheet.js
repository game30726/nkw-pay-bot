// sheet.js
const { google } = require('googleapis');
const dayjs = require('dayjs');

const auth = new google.auth.GoogleAuth({
  keyFile: './service-account.json',
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });

const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
// ถ้าชื่อชีตคุณไม่ใช่ Expense ให้เปลี่ยนตรงนี้
const RANGE = 'Expense!A:K';

async function appendExpense(exp) {
  const now = dayjs().format('YYYY-MM-DD HH:mm:ss');

  const values = [[
    exp.expenseId,   // A
    exp.topic,       // B
    exp.total,       // C
    exp.department,  // D
    exp.detail,      // E
    'pending',       // F status
    false,           // G billSend
    now,             // H createDate
    '',              // I updateDate
    exp.createUser,  // J createUser
    '',              // K updateUser
  ]];

  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: RANGE,
    valueInputOption: 'RAW',
    requestBody: { values },
  });
}

module.exports = { appendExpense };
