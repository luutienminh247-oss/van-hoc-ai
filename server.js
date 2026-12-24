
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Đọc dữ liệu của cả hai tập sách
const textbookTap1 = require("./data/van_hoc_ai_tap_1.json");
const textbookTap2 = require("./data/van_hoc_ai_tap_2.json");

const textbookKnowledge = JSON.stringify({
  tap_1: textbookTap1,
  tap_2: textbookTap2
}, null, 2);

app.post("/api/chat", async (req, res) => {
  try {
    const question = req.body.question;

    if (!question || typeof question !== "string") {
      return res.status(400).json({
        error: "Bạn hãy nhập câu hỏi nhé!"
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "Chưa cấu hình API key."
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
Bạn là VĂN HỌC AI, trợ lý học tập môn Ngữ văn lớp 11
theo bộ sách Kết nối tri thức với cuộc sống.

NGUYÊN TẮC:
- Hỗ trợ học sinh học cả SGK Ngữ văn 11 Tập 1 và Tập 2.
- Ưu tiên dữ liệu SGK được cung cấp bên dưới.
- Phân biệt rõ kiến thức của Tập 1 và Tập 2.
- Không được nhầm văn bản của bài này sang bài khác.
- Nếu thông tin không có trong dữ liệu, hãy nói rõ là chưa xác minh.
- Không tự bịa tên tác giả, tác phẩm, câu thơ hoặc số trang.
- Trả lời ngắn gọn, dễ hiểu, phù hợp học sinh lớp 11.

DỮ LIỆU SGK CẢ HAI TẬP:
${textbookKnowledge}

Câu hỏi của học sinh: ${question}
      `
    });

    res.json({
      reply: response.text
    });

  } catch (error) {
    console.error("Lỗi Gemini:", error);

    res.status(500).json({
      error: "Chatbot đang gặp lỗi. Bạn hãy thử lại nhé!"
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`VĂN HỌC AI đang chạy tại cổng ${PORT}`);
});
