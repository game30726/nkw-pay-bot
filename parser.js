function generateExpenseId(userId) {
  const ts = new Date().toISOString()
    .replace(/[-:.TZ]/g, '')
    .slice(0, 14); // YYYYMMDDHHMMSS

  const shortUser = userId ? userId.slice(-5) : 'guest';

  return `EXP-${ts}-${shortUser}`;
}

function parseExpense(text, userId) {
  // 1) ต้องมี keyword หลัก
  if (!text.includes('ขออนุญาตเบิกเงิน')) {
    return null; // ไม่ใช่ฟอร์มเบิก
  }

  // helper ดึงค่าหลัง :
  const getValue = (label) => {
    const regex = new RegExp(`${label}\\s*:\\s*(.+)`);
    const match = text.match(regex);
    return match ? match[1].trim() : null;
  };

  // 2) ดึงค่าทีละช่อง
  const topic = getValue('เรื่อง');
  const totalRaw = getValue('จำนวน');
  const department = getValue('ฝ่าย');
  const detail = getValue('รายละเอียด');

  // 3) ตรวจว่าครบไหม
  if (!topic || !totalRaw || !department || !detail) {
    return { error: 'missing_field' };
  }

  // 4) แปลงจำนวนเงิน
  const total = parseInt(totalRaw.replace(/,/g, ''), 10);
  if (isNaN(total)) {
    return { error: 'invalid_amount' };
  }

  // 5) สร้างผลลัพธ์
  return {
    expenseId: generateExpenseId(userId),
    topic,
    total,
    department,
    detail,
  };
}

module.exports = { parseExpense };