
const chatArea = document.getElementById("chatArea");
const userInput = document.getElementById("userInput");

// HIỂN THỊ TIN NHẮN
function addMessage(content, type) {
    const message = document.createElement("div");
    message.className = "message " + type;
    message.textContent = content;

    chatArea.appendChild(message);
    chatArea.scrollTop = chatArea.scrollHeight;
}

// GỬI TIN NHẮN ĐẾN GEMINI
async function sendMessage() {
    const question = userInput.value.trim();

    if (!question) return;

    const sendBtn = document.getElementById("sendBtn");
    const welcome = document.getElementById("welcome");

    if (welcome) {
        welcome.remove();
    }

    addMessage(question, "user");
    userInput.value = "";

    const loading = document.createElement("div");
    loading.className = "message bot";
    loading.textContent = "VĂN HỌC AI đang suy nghĩ...";
    chatArea.appendChild(loading);

    chatArea.scrollTop = chatArea.scrollHeight;

    if (sendBtn) sendBtn.disabled = true;

    try {
        const response = await fetch("/api/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                question: question
            })
        });

        const data = await response.json();

        loading.remove();

        if (!response.ok) {
            throw new Error(data.error || "Không thể kết nối với AI.");
        }

        addMessage(data.reply || "AI chưa có câu trả lời.", "bot");

    } catch (error) {
        loading.remove();

        addMessage(
            "Xin lỗi, đã xảy ra lỗi: " + error.message,
            "bot"
        );

        console.error("Lỗi gửi tin nhắn:", error);

    } finally {
        if (sendBtn) sendBtn.disabled = false;
        userInput.focus();
    }
}

// NÚT GỢI Ý
function suggest(question) {
    userInput.value = question;
    sendMessage();
}

// TẠO CUỘC TRÒ CHUYỆN MỚI
function newChat() {
    chatArea.innerHTML = `
        <div class="welcome" id="welcome">
            <div class="welcome-icon">📚</div>
            <h1>Xin chào! Mình là Văn Học AI</h1>
            <p>
                Người bạn đồng hành giúp bạn khám phá tác phẩm,
                phân tích văn học và chinh phục môn Ngữ văn 11.
            </p>
            <div class="suggestions">
                <button onclick="suggest('Hãy giúp mình phân tích tác phẩm Vợ nhặt')">
                    📖 Phân tích tác phẩm
                </button>
                <button onclick="suggest('Hướng dẫn mình viết bài nghị luận văn học')">
                    ✍️ Hướng dẫn làm văn
                </button>
                <button onclick="suggest('Tạo câu hỏi ôn tập Ngữ văn 11')">
                    🎓 Ôn tập kiến thức
                </button>
            </div>
        </div>
    `;
}

// NHẤN ENTER ĐỂ GỬI
userInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});
