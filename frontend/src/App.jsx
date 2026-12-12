
import { useState } from "react";
import axios from "axios";

function App() {
  // Safety Analysis states
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Crack Detection states
  const [crackImage, setCrackImage] = useState(null);
  const [crackDescription, setCrackDescription] = useState("");
  const [crackReport, setCrackReport] = useState(null);
  const [crackLoading, setCrackLoading] = useState(false);
  const [crackError, setCrackError] = useState("");

  // Project Planning states
  const [plotLength, setPlotLength] = useState("30");
  const [plotWidth, setPlotWidth] = useState("40");
  const [floors, setFloors] = useState("2");
  const [constructionType, setConstructionType] = useState("Residential");
  const [city, setCity] = useState("Pune");
  const [planningReport, setPlanningReport] = useState(null);
  const [planningLoading, setPlanningLoading] = useState(false);
  const [planningError, setPlanningError] = useState("");

  // Architectural Image Generation states
  const [architecturalImage, setArchitecturalImage] = useState("");
  const [imageGenerationLoading, setImageGenerationLoading] = useState(false);
  const [imageGenerationError, setImageGenerationError] = useState("");

  // Property Valuation states
  const [location, setLocation] = useState("Pune, Maharashtra");
  const [propertyType, setPropertyType] = useState("Residential");
  const [area, setArea] = useState("1000");
  const [buildingAge, setBuildingAge] = useState("5");
  const [bedrooms, setBedrooms] = useState("2");
  const [bathrooms, setBathrooms] = useState("2");
  const [amenities, setAmenities] = useState("Parking, lift");
  const [valuationReport, setValuationReport] = useState(null);
  const [valuationLoading, setValuationLoading] = useState(false);
  const [valuationError, setValuationError] = useState("");

  const formatINR = (value) =>
    Number(value).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  // Safety Analysis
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
      setError(err.response?.data?.detail || "Image upload failed.");
    } finally {
      setLoading(false);
    }
  };

  // Crack Detection
  const handleCrackUpload = async () => {
    if (!crackImage) {
      setCrackError("Please select a crack image.");
      return;
    }

    const formData = new FormData();
    formData.append("image", crackImage);
    formData.append("description", crackDescription);

    setCrackLoading(true);
    setCrackError("");
    setCrackReport(null);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/analyze-cracks`,
        formData
      );
      setCrackReport(response.data);
    } catch (err) {
      setCrackError(err.response?.data?.detail || "Crack analysis failed.");
    } finally {
      setCrackLoading(false);
    }
  };

  // Project Planning
  const handleProjectPlanning = async () => {
    const length = Number(plotLength);
    const width = Number(plotWidth);
    const floorCount = Number(floors);

    if (
      !length ||
      !width ||
      !floorCount ||
      length <= 0 ||
      width <= 0 ||
      floorCount <= 0
    ) {
      setPlanningError(
        "Please enter valid positive plot dimensions and floor count."
      );
      return;
    }

    const formData = new FormData();
    formData.append("plot_length_ft", length);
    formData.append("plot_width_ft", width);
    formData.append("floors", floorCount);
    formData.append("construction_type", constructionType);
    formData.append("city", city);

    setPlanningLoading(true);
    setPlanningError("");
    setPlanningReport(null);
    setArchitecturalImage("");
    setImageGenerationError("");

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/generate-project-plan`,
        formData
      );
      setPlanningReport(response.data);
    } catch (err) {
      setPlanningError(
        err.response?.data?.detail || "Project planning failed."
      );
    } finally {
      setPlanningLoading(false);
    }
  };

  // Architectural Image Generation
  const handleGenerateArchitecturalImage = async () => {
    if (!planningReport?.visualization_prompt) {
      setImageGenerationError(
        "Please generate a project plan first."
      );
      return;
    }

    const formData = new FormData();
    formData.append(
      "prompt",
      planningReport.visualization_prompt
    );

    setImageGenerationLoading(true);
    setImageGenerationError("");
    setArchitecturalImage("");

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/generate-architectural-image`,
        formData
      );

      setArchitecturalImage(
        `data:${response.data.content_type};base64,${response.data.image_base64}`
      );
    } catch (err) {
      setImageGenerationError(
        err.response?.data?.detail ||
        "Architectural image generation failed. Please try again."
      );
    } finally {
      setImageGenerationLoading(false);
    }
  };

  // Property Valuation
  const handlePropertyValuation = async () => {
    if (!location.trim() || !area || Number(area) <= 0) {
      setValuationError(
        "Please enter a location and valid property area."
      );
      return;
    }

    const formData = new FormData();
    formData.append("location", location);
    formData.append("property_type", propertyType);
    formData.append("area_sqft", Number(area));
    formData.append("building_age_years", Number(buildingAge));
    formData.append("bedrooms", Number(bedrooms));
    formData.append("bathrooms", Number(bathrooms));
    formData.append("amenities", amenities);

    setValuationLoading(true);
    setValuationError("");
    setValuationReport(null);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/estimate-property-value`,
        formData
      );
      setValuationReport(response.data);
    } catch (err) {
      setValuationError(
        err.response?.data?.detail || "Property valuation failed."
      );
    } finally {
      setValuationLoading(false);
    }
  };

  return (
    <div
      style={{
        padding: "30px",
        fontFamily: "Arial",
        maxWidth: "1000px",
        margin: "auto",
      }}
    >
      <h1>Multimodal Construction Intelligence Platform</h1>

      {/* SAFETY ANALYSIS */}
      <hr />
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
          {(report.identified_hazards ?? []).length === 0 ? (
            <p>No hazards have been identified.</p>
          ) : (
            (report.identified_hazards ?? []).map((hazard, index) => (
              <div key={index}>
                <p>{hazard.description}</p>
                <p>Risk: {hazard.risk_severity}</p>
                <p>Action: {hazard.recommended_action}</p>
              </div>
            ))
          )}

          <h3>Recommended PPE</h3>
          <ul>
            {(report.recommended_ppe ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Safety Guidelines</h3>
          <ul>
            {(report.safety_guidelines ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Overall Risk Level</h3>
          <p>{report.overall_risk_level}</p>
          <p>{report.analysis_note}</p>
          <p><strong>{report.disclaimer}</strong></p>
        </div>
      )}

      {/* CRACK DETECTION */}
      <hr />
      <h2>Structural Crack Detection</h2>
      <p>Upload a crack image for AI-assisted analysis.</p>

      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => setCrackImage(e.target.files[0])}
      />
      <br /><br />

      <textarea
        placeholder="Describe the visible crack..."
        value={crackDescription}
        onChange={(e) => setCrackDescription(e.target.value)}
        rows="4"
        cols="50"
      />
      <br /><br />

      <button onClick={handleCrackUpload} disabled={crackLoading}>
        {crackLoading ? "Analyzing..." : "Analyze Crack"}
      </button>

      {crackError && <p style={{ color: "red" }}>{crackError}</p>}

      {crackReport && (
        <div>
          <h2>Crack Analysis Report</h2>
          <p>Crack Type: {crackReport.crack_type}</p>
          <p>Severity: {crackReport.severity}</p>

          <h3>Probable Causes</h3>
          <ul>
            {(crackReport.probable_causes ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Potential Risks</h3>
          <ul>
            {(crackReport.potential_risks ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Recommended Repairs</h3>
          <ul>
            {(crackReport.recommended_repairs ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Preventive Measures</h3>
          <ul>
            {(crackReport.preventive_measures ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <p>{crackReport.analysis_note}</p>
          <p><strong>{crackReport.disclaimer}</strong></p>
        </div>
      )}

      {/* PROJECT PLANNING */}
      <hr />
      <h2>Construction Project Planning</h2>
      <p>Enter plot details to generate an AI-based construction plan.</p>

      <label>Plot Length (feet)</label><br />
      <input
        type="number"
        value={plotLength}
        onChange={(e) => setPlotLength(e.target.value)}
      />
      <br /><br />

      <label>Plot Width (feet)</label><br />
      <input
        type="number"
        value={plotWidth}
        onChange={(e) => setPlotWidth(e.target.value)}
      />
      <br /><br />

      <label>Number of Floors</label><br />
      <input
        type="number"
        min="1"
        value={floors}
        onChange={(e) => setFloors(e.target.value)}
      />
      <br /><br />

      <label>Construction Type</label><br />
      <select
        value={constructionType}
        onChange={(e) => setConstructionType(e.target.value)}
      >
        <option value="Residential">Residential</option>
        <option value="Commercial">Commercial</option>
        <option value="Industrial">Industrial</option>
      </select>
      <br /><br />

      <label>City / Location</label><br />
      <input
        type="text"
        value={city}
        onChange={(e) => setCity(e.target.value)}
      />
      <br /><br />

      <button onClick={handleProjectPlanning} disabled={planningLoading}>
        {planningLoading ? "Generating Plan..." : "Generate Project Plan"}
      </button>

      {planningError && <p style={{ color: "red" }}>{planningError}</p>}

      {planningReport && (
        <div>
          <h2>Project Planning Report</h2>
          <p>Location: {planningReport.location}</p>
          <p>Construction Type: {planningReport.construction_type}</p>
          <p>Plot Area: {planningReport.plot_area_sqft} sq. ft.</p>
          <p>
            Built-up Area:{" "}
            {planningReport.estimated_built_up_area_sqft} sq. ft.
          </p>

          <h3>Material Estimates</h3>
          <ul>
            {(planningReport.materials ?? []).map((item, index) => (
              <li key={index}>
                <strong>{item.material}:</strong>{" "}
                {item.estimated_quantity} {item.unit}
                <p>{item.notes}</p>
              </li>
            ))}
          </ul>

          <h3>Cost Breakdown</h3>
          <ul>
            {(planningReport.cost_breakdown ?? []).map((item, index) => (
              <li key={index}>
                <strong>{item.category}:</strong>{" "}
                {formatINR(item.estimated_cost_inr)}
                <p>{item.notes}</p>
              </li>
            ))}
          </ul>

          <h3>Total Estimated Cost</h3>
          <h2>{formatINR(planningReport.total_estimated_cost_inr)}</h2>
          <p>
            Estimated Duration:{" "}
            {planningReport.estimated_duration_weeks} weeks
          </p>

          <h3>Construction Schedule</h3>
          {(planningReport.construction_schedule ?? []).map((phase, index) => (
            <div key={index}>
              <strong>{phase.phase}</strong>
              <p>Duration: {phase.duration_weeks} weeks</p>
              <ul>
                {(phase.tasks ?? []).map((task, taskIndex) => (
                  <li key={taskIndex}>{task}</li>
                ))}
              </ul>
            </div>
          ))}

          <h3>Assumptions</h3>
          <ul>
            {(planningReport.assumptions ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <hr />
          <h3>Architectural Visualization Prompt</h3>
          <p>{planningReport.visualization_prompt}</p>

          <button
            onClick={handleGenerateArchitecturalImage}
            disabled={imageGenerationLoading}
          >
            {imageGenerationLoading
              ? "Generating Architectural Image..."
              : "Generate Architectural Image"}
          </button>

          {imageGenerationLoading && (
            <p>
              Please wait while AI creates your architectural preview.
              This may take a little while.
            </p>
          )}

          {imageGenerationError && (
            <p style={{ color: "red" }}>{imageGenerationError}</p>
          )}

          {architecturalImage && (
            <div>
              <h3>Generated Architectural Preview</h3>
              <img
                src={architecturalImage}
                alt="AI-generated architectural concept of the proposed building"
                style={{
                  width: "100%",
                  maxWidth: "750px",
                  height: "auto",
                  borderRadius: "10px",
                  marginTop: "10px",
                }}
              />
              <p>
                <strong>Note:</strong> This is an AI-generated conceptual
                visualization, not an approved architectural drawing or
                construction document.
              </p>
            </div>
          )}

          <p><strong>{planningReport.disclaimer}</strong></p>
        </div>
      )}

      {/* PROPERTY VALUATION */}
      <hr />
      <h2>Real Estate Property Valuation</h2>
      <p>Enter property details to receive an indicative AI valuation.</p>

      <label>Location</label><br />
      <input
        type="text"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
      />
      <br /><br />

      <label>Property Type</label><br />
      <select
        value={propertyType}
        onChange={(e) => setPropertyType(e.target.value)}
      >
        <option value="Residential">Residential</option>
        <option value="Commercial">Commercial</option>
        <option value="Apartment">Apartment</option>
        <option value="Villa">Villa</option>
      </select>
      <br /><br />

      <label>Property Area (sq. ft.)</label><br />
      <input
        type="number"
        value={area}
        onChange={(e) => setArea(e.target.value)}
      />
      <br /><br />

      <label>Building Age (years)</label><br />
      <input
        type="number"
        min="0"
        value={buildingAge}
        onChange={(e) => setBuildingAge(e.target.value)}
      />
      <br /><br />

      <label>Bedrooms</label><br />
      <input
        type="number"
        min="0"
        value={bedrooms}
        onChange={(e) => setBedrooms(e.target.value)}
      />
      <br /><br />

      <label>Bathrooms</label><br />
      <input
        type="number"
        min="0"
        value={bathrooms}
        onChange={(e) => setBathrooms(e.target.value)}
      />
      <br /><br />

      <label>Amenities</label><br />
      <textarea
        value={amenities}
        onChange={(e) => setAmenities(e.target.value)}
        rows="3"
        cols="50"
        placeholder="Enter amenities such as parking, lift, garden..."
      />
      <br /><br />

      <button
        onClick={handlePropertyValuation}
        disabled={valuationLoading}
      >
        {valuationLoading ? "Estimating Value..." : "Estimate Property Value"}
      </button>

      {valuationError && (
        <p style={{ color: "red" }}>{valuationError}</p>
      )}

      {valuationReport && (
        <div>
          <h2>Property Valuation Report</h2>
          <p>Location: {valuationReport.location}</p>
          <p>Property Type: {valuationReport.property_type}</p>

          <h3>Estimated Market Value Range</h3>
          <h2>
            {formatINR(valuationReport.estimated_property_value_min_inr)}
            {" - "}
            {formatINR(valuationReport.estimated_property_value_max_inr)}
          </h2>

          <p>
            Estimated Price per sq. ft.:{" "}
            {formatINR(valuationReport.estimated_price_per_sqft_inr)}
          </p>
          <p>
            Estimated Monthly Rent:{" "}
            {formatINR(valuationReport.estimated_monthly_rent_inr)}
          </p>
          <p>
            Estimated Annual Rent:{" "}
            {formatINR(valuationReport.estimated_annual_rent_inr)}
          </p>
          <p>
            Estimated Annual Rental Yield / ROI:{" "}
            {valuationReport.estimated_annual_roi_percent}%
          </p>
          <p>
            Expected Annual Appreciation:{" "}
            {valuationReport.expected_appreciation_percent}%
          </p>
          <p>Confidence Level: {valuationReport.confidence_level}</p>

          <h3>Valuation Factors</h3>
          <ul>
            {(valuationReport.valuation_factors ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Assumptions</h3>
          <ul>
            {(valuationReport.assumptions ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <p><strong>{valuationReport.disclaimer}</strong></p>
        </div>
      )}

      <hr />
      <p>
        <strong>Disclaimer:</strong> AI-generated construction and property
        estimates are indicative only. Consult qualified professionals
        before making construction, safety, or property decisions.
      </p>
    </div>
  );
}

export default App;
