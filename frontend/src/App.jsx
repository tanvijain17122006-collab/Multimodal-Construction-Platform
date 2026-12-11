
import { useState } from "react";
import axios from "axios";

function App() {
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!image) {
      setError("Please select a construction-site image.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);
    formData.append("description", description);

    setLoading(true);
    setError("");
    setReport(null);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/analyze-safety`,
        formData
      );

      setReport(response.data);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Image upload failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px", fontFamily: "Arial" }}>
      <h1>Multimodal Construction Intelligence Platform</h1>

      <h2>Construction Site Safety Analysis</h2>

      <p>Upload a construction-site image for a safety report.</p>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => setImage(e.target.files[0])}
      />

      <br /><br />

      <textarea
        placeholder="Enter an optional site description..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows="4"
        cols="50"
      />

      <br /><br />

      <button onClick={handleUpload} disabled={loading}>
        {loading ? "Uploading..." : "Analyze Safety"}
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {report && (
        <div>
          <h2>Safety Analysis Report</h2>

          <h3>Identified Hazards</h3>
          {report.identified_hazards.length === 0 ? (
            <p>No hazards have been analyzed yet.</p>
          ) : (
            report.identified_hazards.map((hazard, index) => (
              <div key={index}>
                <p>{hazard.description}</p>
                <p>Risk: {hazard.risk_severity}</p>
                <p>Action: {hazard.recommended_action}</p>
              </div>
            ))
          )}

          <h3>Recommended PPE</h3>
          <ul>
            {report.recommended_ppe.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Safety Guidelines</h3>
          <ul>
            {report.safety_guidelines.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Overall Risk Level</h3>
          <p>{report.overall_risk_level}</p>

          <p>{report.analysis_note}</p>
          <p><strong>{report.disclaimer}</strong></p>
        </div>
      )}
    </div>
  );
}

export default App;
