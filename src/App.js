import React, { useEffect, useState } from "react";
import mqtt from "mqtt";

function App() {
  const [status, setStatus] = useState("🔌 Đang kết nối MQTT...");
  const [temperature, setTemperature] = useState("--");
  const [humidity, setHumidity] = useState("--");
  const [client, setClient] = useState(null);

  useEffect(() => {
    // ✅ Kết nối tới EMQX qua WebSocket
    const mqttClient = mqtt.connect("ws://10.190.55.82:8083/mqtt");
    setClient(mqttClient);

    mqttClient.on("connect", () => {
      console.log("✅ Kết nối EMQX thành công!");
      setStatus("✅ Đã kết nối EMQX qua WebSocket!");
      mqttClient.subscribe("home/sensor");
    });

    mqttClient.on("message", (topic, message) => {
      if (topic === "home/sensor") {
        try {
          const data = JSON.parse(message.toString());
          console.log("📥 Dữ liệu nhận:", data);

          if (data.temperature !== undefined) setTemperature(data.temperature);
          if (data.humidity !== undefined) setHumidity(data.humidity);
        } catch (err) {
          console.error("⚠️ Dữ liệu sensor sai định dạng:", message.toString());
        }
      }
    });

    mqttClient.on("error", (err) => {
      console.error("❌ Lỗi MQTT:", err);
      setStatus("❌ Không kết nối được EMQX!");
    });

    mqttClient.on("close", () => {
      setStatus("⚠️ Mất kết nối MQTT!");
    });

    return () => mqttClient.end();
  }, []);

  const sendCommand = (topic, msg) => {
    if (client && client.connected) {
      client.publish(topic, msg);
      console.log(`📤 Gửi ${msg} → ${topic}`);
    } else {
      alert("⚠️ MQTT chưa kết nối, không thể gửi lệnh!");
    }
  };

  return (
    <div style={{ textAlign: "center", marginTop: "40px", fontFamily: "Arial" }}>
      <h2>{status}</h2>
      <h3>🌡️ Nhiệt độ: {temperature} °C</h3>
      <h3>💧 Độ ẩm: {humidity} %</h3>

      <hr style={{ margin: "30px 0" }} />
      <h2>🕹️ Điều khiển thiết bị</h2>

      <div style={{ marginTop: "10px" }}>
        <button onClick={() => sendCommand("home/led", "ON")}>Bật đèn</button>
        <button onClick={() => sendCommand("home/led", "OFF")}>Tắt đèn</button>
        <button onClick={() => sendCommand("home/fan", "ON")}>Bật quạt</button>
        <button onClick={() => sendCommand("home/fan", "OFF")}>Tắt quạt</button>
        <button onClick={() => sendCommand("home/pump", "ON")}>Bật bơm</button>
        <button onClick={() => sendCommand("home/pump", "OFF")}>Tắt bơm</button>
      </div>
    </div>
  );
}

export default App;
