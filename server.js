const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

const TOKEN = "ใส่ Channel Access Token ตรงนี้";

const mockDB = {
  "1103701234567": {
    name: "นายทดสอบ ระบบ",
    loan: "120,000 บาท",
    status: "ปกติ"
  }
};

app.post("/webhook", async (req, res) => {
  const events = req.body.events;

  for (let event of events) {
    if (!event.message || !event.message.text) continue;

    const text = event.message.text;
    const replyToken = event.replyToken;

    if (text === "ลงทะเบียน") {
      await reply(replyToken, "กรุณาพิมพ์เลขบัตรประชาชน 13 หลัก");
    }

    else if (/^\d{13}$/.test(text)) {
      if (mockDB[text]) {
        await axios.post("https://api.line.me/v2/bot/message/reply", {
          replyToken: replyToken,
          messages: [
            {
              type: "text",
              text: `ชื่อ: ${mockDB[text].name}\nยอดกู้: ${mockDB[text].loan}\nสถานะ: ${mockDB[text].status}`
            },
            {
              type: "text",
              text: "คลิกดูสัญญา:\nhttps://yourdomain.com/liff.html"
            }
          ]
        }, {
          headers: { Authorization: `Bearer ${TOKEN}` }
        });
      } else {
        await reply(replyToken, "ไม่พบข้อมูล");
      }
    }

    else {
      await reply(replyToken, "กรุณาลงทะเบียนก่อนใช้งาน");
    }
  }

  res.sendStatus(200);
});

async function reply(token, text) {
  await axios.post("https://api.line.me/v2/bot/message/reply", {
    replyToken: token,
    messages: [{ type: "text", text }]
  }, {
    headers: { Authorization: `Bearer ${TOKEN}` }
  });
}

app.listen(3000);
