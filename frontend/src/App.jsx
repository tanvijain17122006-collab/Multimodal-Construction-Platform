
import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [message, setMessage] = useState("Connecting to backend...");

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/`)
      .then((response) => {
        setMessage(response.data.message);
      })
      .catch((error) => {
        console.error("Backend connection failed:", error);
        setMessage("Could not connect to backend.");
      });
  }, []);

  return (
    <div>
      <h1>Multimodal Construction Intelligence Platform</h1>
      <h2>Backend Connection Status</h2>
      <p>{message}</p>
    </div>
  );
}

export default App;
