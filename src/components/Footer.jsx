export default function Footer({feedback, setFeedback, feedbackSent, setFeedbackSent}) {
  return (
    <footer className="container app-footer">
            Letters Social Mini 5.0 · Một không gian dành riêng cho bạn
            <form className="feedback-form" onSubmit={e => { e.preventDefault(); if (!feedback.trim()) return; setFeedback(""); setFeedbackSent(true); }}>
              <label htmlFor="feedback">Góp ý: </label>
              <input id="feedback" value={feedback} onChange={e => { setFeedback(e.target.value); setFeedbackSent(false); }} required placeholder="Nhập góp ý..." />
              <button className="toggle-btn" type="submit">Gửi góp ý</button>
              {feedbackSent && <p role="status">Cảm ơn bạn đã góp ý! (Bản demo)</p>}
            </form>
          </footer>
  );
}
