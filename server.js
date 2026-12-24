
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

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
const textbookKnowledge = `
SGK NGỮ VĂN 11 - KẾT NỐI TRI THỨC - TẬP 1

BÀI 1: CÂU CHUYỆN VÀ ĐIỂM NHÌN TRONG TRUYỆN KỂ
Văn bản 1: Vợ nhặt - Kim Lân.
Văn bản 2: Chí Phèo - Nam Cao.

BÀI 3: CẤU TRÚC CỦA VĂN BẢN NGHỊ LUẬN
Có văn bản: Tôi có một ước mơ - Martin Luther King.
`;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
Bạn là VĂN HỌC AI, trợ lý học tập môn Ngữ văn lớp 11
theo bộ sách Kết nối tri thức với cuộc sống.

NGUYÊN TẮC:
- Ưu tiên dữ liệu SGK đã xác minh bên dưới.
- Khi được hỏi văn bản thuộc Bài 1, phải trả lời:
  Văn bản 1 là Vợ nhặt của Kim Lân.
- Không được nhầm văn bản của Bài 3 sang Bài 1.
- Nếu thông tin không có trong dữ liệu, hãy nói rõ là chưa xác minh.
- Trả lời ngắn gọn, dễ hiểu, phù hợp học sinh lớp 11.

DỮ LIỆU SGK:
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
