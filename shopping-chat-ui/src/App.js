import { useState } from "react";
import axios from "axios";

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);

  const sendMessage = async () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    const currentMessage = trimmed;

    setChat(prev => [...prev, { user: currentMessage }]);
    setMessage("");

    try {
      const res = await axios.post("http://localhost:3001/chat", {
        message: currentMessage,
      });
      const payload = res.data;
      setChat(prev => [...prev, { bot: payload }]);
    } catch (e) {
      console.error(e);
      setChat(prev => [...prev, { bot: 'Error: failed to get reply' }]);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>📱 Shopping Assistant</h2>

      <div>
        {chat.map((c, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <div>
              <b>{c.user ? "You" : "Bot"}:</b> {c.user || c.bot}
            </div>
            {c.products && c.products.length > 0 && (
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                {c.products.map(p => (
                  <div key={p.id} style={{ border: '1px solid #ddd', padding: 8, width: 220 }}>
                    <div style={{ fontWeight: 'bold' }}>{p.name}</div>
                    <div style={{ color: '#666' }}>{p.brand} • ₹{p.price}</div>
                    <div style={{ marginTop: 6, fontSize: 13 }}>
                      <div>RAM: {p.specs.ram} • Storage: {p.specs.storage}</div>
                      <div>Camera: {p.specs.camera}</div>
                      <div>Battery: {p.specs.battery} mAh</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {c.compare && c.compare.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <b>Comparison:</b>
                <div style={{ display: 'flex', gap: 12, marginTop: 6 }}>
                  {c.compare.map(p => (
                    <div key={p.id} style={{ border: '1px solid #bbb', padding: 8, width: 240 }}>
                      <div style={{ fontWeight: 'bold' }}>{p.name}</div>
                      <div style={{ color: '#666' }}>{p.brand} • ₹{p.price}</div>
                      <div style={{ marginTop: 6, fontSize: 13 }}>
                        <div>RAM: {p.specs.ram} • Storage: {p.specs.storage}</div>
                        <div>Camera: {p.specs.camera} • Battery: {p.specs.battery} mAh</div>
                        <div>OIS: {p.specs.ois ? 'Yes' : 'No'} • EIS: {p.specs.eis ? 'Yes' : 'No'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
        placeholder="Ask about phones..."
      />
      <button onClick={sendMessage}>Send</button>
    </div>
  );
}

export default App;
