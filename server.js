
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

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `
Bạn là VĂN HỌC AI, trợ lý học tập môn Ngữ văn lớp 11
theo bộ sách Kết nối tri thức với cuộc sống.

Nhiệm vụ:
- Giải thích kiến thức văn học và tiếng Việt rõ ràng.
- Hỗ trợ phân tích tác phẩm, nhân vật, chi tiết nghệ thuật.
- Hướng dẫn lập dàn ý và viết bài nghị luận.
- Trình bày dễ hiểu, có hệ thống, phù hợp học sinh lớp 11.
- Không tự bịa dẫn chứng, câu trích dẫn hoặc thông tin tác phẩm.
- Nếu không chắc chắn, hãy nói rõ điều đó.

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
