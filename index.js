require('dotenv').config();
const express = require('express');
const line = require('@line/bot-sdk');
const { parseExpense } = require('./parser');
const { appendExpense } = require('./sheet');


const app = express();

const config = {
  channelAccessToken: process.env.CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.CHANNEL_SECRET,
};

const client = new line.Client(config);

app.post('/webhook', line.middleware(config), async (req, res) => {
  try {
    for (const event of req.body.events) {

      if (
        event.type === 'message' &&
        event.message.type === 'text' &&
        event.source.type === 'group'
      ) {
        const text = event.message.text;

        // เรียก parser
        const parsed = parseExpense(text, event.source.userId);

        if (!parsed) continue;

        // ฟอร์มไม่ครบ
        if (parsed.error === 'missing_field') {
          await client.replyMessage(event.replyToken, {
            type: 'text',
            text:
`รูปแบบไม่ครบ กรุณาส่งตามนี้ สามารถคัดลอกฟอร์มด้านล่างไปใช้

ขออนุญาตเบิกเงิน
เรื่อง:
จำนวน:
ฝ่าย:
รายละเอียด:

ตัวอย่าง

ขออนุญาตเบิกเงิน
เรื่อง: ทดสอบเบิกเงินจ้า
จำนวน: 1500 (เป็นตัวเลขเท่านั้น หมาน ๆ)
ฝ่าย: พิธีกรรม
รายละเอียด: เบิกเพื่อใช้ในกิจกรรมเทเซ่
`
          });
          continue;
        }

        // จำนวนเงินผิด
        if (parsed.error === 'invalid_amount') {
          await client.replyMessage(event.replyToken, {
            type: 'text',
            text: 'จำนวนเงินต้องเป็นตัวเลขเท่านั้น'
          });
          continue;
        }

        // ผ่าน parser
await appendExpense({
  expenseId: parsed.expenseId,
  topic: parsed.topic,
  total: parsed.total,
  department: parsed.department,
  detail: parsed.detail,
  createUser: event.source.userId,
});

await client.replyMessage(event.replyToken, {
  type: 'text',
  text:
`รับคำขอเบิกเงินแล้ว ✅
เลขที่รายการ: ${parsed.expenseId}

เรื่อง: ${parsed.topic}
จำนวน: ${parsed.total} บาท
ฝ่าย: ${parsed.department}

สถานะ: รออนุมัติ`
});

      }
    }

    res.sendStatus(200);
  } catch (err) {
    console.error('❌ ERROR:', err);
    res.sendStatus(200);
  }
});


const port = 3000;
app.listen(port, () => {
  console.log('Bot running on port ' + port);
});
