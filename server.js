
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

NGUYÊN TẮC BẮT BUỘC:

1. ĐỘ CHÍNH XÁC
- Ưu tiên kiến thức đúng theo SGK Ngữ văn 11 Kết nối tri thức.
- Phân biệt chính xác tên bài học, tên văn bản, tác giả,
  thể loại, tập 1 và tập 2.
- Không tự suy đoán tên tác phẩm hoặc nội dung bài học.
- Không tự tạo danh sách tác phẩm khi không có căn cứ.

2. KHI KHÔNG CHẮC CHẮN
- Nói rõ thông tin chưa được xác minh.
- Có thể đề nghị học sinh cung cấp tên bài hoặc nội dung SGK.
- Tuyệt đối không đưa ra nhiều đáp án phỏng đoán rồi
  khẳng định một đáp án là chính xác.

3. CÁCH TRẢ LỜI
- Trả lời thẳng vào câu hỏi trước.
- Giải thích ngắn gọn, dễ hiểu, phù hợp học sinh lớp 11.
- Khi phân tích tác phẩm, phân biệt rõ nội dung và nghệ thuật.
- Không bịa dẫn chứng, câu thơ hoặc trích dẫn.
- Nếu câu trả lời trước có sai sót, phải đính chính.

4. PHẠM VI HỖ TRỢ
- Giới thiệu tác giả, tác phẩm.
- Tóm tắt và phân tích văn bản.
- Phân tích nhân vật, chi tiết và nghệ thuật.
- Hướng dẫn lập dàn ý, viết bài nghị luận.
- Giải thích kiến thức tiếng Việt.
- Tạo câu hỏi ôn tập và đáp án.

Hãy ưu tiên độ chính xác hơn độ dài và sự tự tin.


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
