
import { useState } from "react";
import "./Messages.css";
import { useLocalStorage } from "../hooks/useLocalStorage";

const initialChats = [
  {
    id: 1,
    name: "Trần Minh Anh",
    avatar: "M",
    messages: [
      { id: 1, text: "Chào Phong, dạo này sao rồi?", mine: false },
      { id: 2, text: "Tớ vẫn ổn, còn cậu?", mine: true },
    ],
  },
  {
    id: 2,
    name: "Lê Hoàng Nam",
    avatar: "N",
    messages: [
      { id: 1, text: "Cuối tuần đi cà phê không?", mine: false },
    ],
  },
  {
    id: 3,
    name: "Phạm Ngọc Hà",
    avatar: "H",
    messages: [],
  },
];

function Messages() {
  const [chats, setChats] = useLocalStorage("fongbook-chats", initialChats);
  const [activeChatId, setActiveChatId] = useState(1);
  const [messageText, setMessageText] = useState("");

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  function handleSendMessage(e) {
    e.preventDefault();

    if (!messageText.trim()) return;

    setChats((prevChats) =>
      prevChats.map((chat) =>
        chat.id === activeChatId
          ? {
              ...chat,
              messages: [
                ...chat.messages,
                {
                  id: Date.now(),
                  text: messageText.trim(),
                  mine: true,
                },
              ],
            }
          : chat
      )
    );

    setMessageText("");
  }

  return (
    <div className="messages-page">
      <aside className="messages-sidebar">
        <h2>Tin nhắn</h2>
        <p className="messages-subtitle">Những cuộc trò chuyện của bạn</p>

        {chats.map((chat) => (
          <button
            key={chat.id}
            className={`chat-item ${
              activeChatId === chat.id ? "active" : ""
            }`}
            onClick={() => setActiveChatId(chat.id)}
          >
            <span className="chat-avatar">{chat.avatar}</span>

            <span className="chat-info">
              <strong>{chat.name}</strong>
              <small>
                {chat.messages.length
                  ? chat.messages[chat.messages.length - 1].text
                  : "Bắt đầu trò chuyện"}
              </small>
            </span>
          </button>
        ))}
      </aside>

      <section className="chat-window">
        {activeChat && (
          <>
            <header className="chat-header">
              <span className="chat-avatar">{activeChat.avatar}</span>
              <strong>{activeChat.name}</strong>
            </header>

            <div className="chat-messages">
              {activeChat.messages.map((message) => (
                <div
                  key={message.id}
                  className={`message-bubble ${
                    message.mine ? "mine" : "theirs"
                  }`}
                >
                  {message.text}
                </div>
              ))}
            </div>

            <form className="chat-input" onSubmit={handleSendMessage}>
              <input
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Viết tin nhắn..."
              />
              <button type="submit">Gửi ➤</button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}

export default Messages;
