
import { useState } from "react";
import axios from "axios";

function App() {
  // SAFETY ANALYSIS STATES
  const [image, setImage] = useState(null);
  const [description, setDescription] = useState("");
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // CRACK DETECTION STATES
  const [crackImage, setCrackImage] = useState(null);
  const [crackDescription, setCrackDescription] = useState("");
  const [crackReport, setCrackReport] = useState(null);
  const [crackLoading, setCrackLoading] = useState(false);
  const [crackError, setCrackError] = useState("");

  // PROJECT PLANNING STATES
  const [plotLength, setPlotLength] = useState("30");
  const [plotWidth, setPlotWidth] = useState("40");
  const [floors, setFloors] = useState("2");
  const [constructionType, setConstructionType] = useState("Residential");
  const [city, setCity] = useState("Pune");
  const [planningReport, setPlanningReport] = useState(null);
  const [planningLoading, setPlanningLoading] = useState(false);
  const [planningError, setPlanningError] = useState("");

  // ARCHITECTURAL IMAGE GENERATION STATES
  const [architecturalImage, setArchitecturalImage] = useState("");
  const [imageGenerationLoading, setImageGenerationLoading] = useState(false);
  const [imageGenerationError, setImageGenerationError] = useState("");

  // PROPERTY VALUATION STATES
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

  // CONSTRUCTION CHATBOT STATES
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  // DAILY SITE ASSISTANT STATES
  const [dailyActivities, setDailyActivities] = useState("");
  const [dailyWorkforce, setDailyWorkforce] = useState("");
  const [dailyConditions, setDailyConditions] = useState("");
  const [dailyReport, setDailyReport] = useState(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError] = useState("");

  // WEATHER ADVISORY STATES
  const [weatherActivity, setWeatherActivity] = useState("");
  const [weatherConditions, setWeatherConditions] = useState("");
  const [weatherSiteContext, setWeatherSiteContext] = useState("");
  const [weatherReport, setWeatherReport] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState("");

  const formatINR = (value) =>
    Number(value).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    });

  // SAFETY ANALYSIS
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

  // CRACK DETECTION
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

  // PROJECT PLANNING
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

  // ARCHITECTURAL IMAGE GENERATION
  const handleGenerateArchitecturalImage = async () => {
    if (!planningReport?.visualization_prompt) {
      setImageGenerationError("Please generate a project plan first.");
      return;
    }

    const formData = new FormData();
    formData.append("prompt", planningReport.visualization_prompt);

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

  // PROPERTY VALUATION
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

  // CONSTRUCTION CHATBOT
  const handleChatbotSubmit = async (event) => {
    event.preventDefault();

    if (!chatInput.trim()) {
      setChatError("Please enter a construction question.");
      return;
    }

    const question = chatInput.trim();
    setChatLoading(true);
    setChatError("");

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/construction-chatbot`,
        {
          question,
          conversation_history: chatMessages.map(({ role, content }) => ({
            role,
            content,
          })),
        }
      );

      setChatMessages((previous) => [
        ...previous,
        { role: "user", content: question },
        {
          role: "assistant",
          content: response.data.answer,
          key_points: response.data.key_points ?? [],
          safety_note: response.data.safety_note ?? "",
        },
      ]);

      setChatInput("");
    } catch (err) {
      setChatError(
        err.response?.data?.detail || "Chatbot request failed. Please try again."
      );
    } finally {
      setChatLoading(false);
    }
  };

  // DAILY SITE ASSISTANT
  const handleDailySiteAssistant = async () => {
    if (
      !dailyActivities.trim() ||
      !dailyWorkforce.trim() ||
      !dailyConditions.trim()
    ) {
      setDailyError("Please fill in all three fields.");
      return;
    }

    const formData = new FormData();
    formData.append("planned_activities", dailyActivities);
    formData.append("workforce_available", dailyWorkforce);
    formData.append("site_conditions", dailyConditions);

    setDailyLoading(true);
    setDailyError("");
    setDailyReport(null);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/daily-site-assistant`,
        formData
      );
      setDailyReport(response.data);
    } catch (err) {
      setDailyError(
        err.response?.data?.detail || "Daily site assistant request failed."
      );
    } finally {
      setDailyLoading(false);
    }
  };

  // WEATHER ADVISORY
  const handleWeatherAdvisory = async () => {
    if (!weatherActivity.trim() || !weatherConditions.trim()) {
      setWeatherError(
        "Please enter the planned activity and weather conditions."
      );
      return;
    }

    const formData = new FormData();
    formData.append("planned_activity", weatherActivity);
    formData.append("weather_conditions", weatherConditions);
    formData.append("site_context", weatherSiteContext);

    setWeatherLoading(true);
    setWeatherError("");
    setWeatherReport(null);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/weather-advisory`,
        formData
      );
      setWeatherReport(response.data);
    } catch (err) {
      setWeatherError(
        err.response?.data?.detail || "Weather advisory request failed."
      );
    } finally {
      setWeatherLoading(false);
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

      {/* ACTIVITY 5.1 - CONSTRUCTION CHATBOT */}
      <hr />
      <h2>Construction Chatbot</h2>
      <p>
        Ask questions about construction methods, materials, engineering
        concepts, and site practices.
      </p>

      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: "8px",
          padding: "15px",
          marginBottom: "15px",
          minHeight: "120px",
          maxHeight: "400px",
          overflowY: "auto",
        }}
      >
        {chatMessages.length === 0 && (
          <p>
            Welcome! Ask me a construction-related question to get started.
          </p>
        )}

        {chatMessages.map((message, index) => (
          <div
            key={index}
            style={{
              background: message.role === "user" ? "#e8f0fe" : "#f1f1f1",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "10px",
            }}
          >
            <strong>
              {message.role === "user" ? "You" : "Construction Assistant"}
            </strong>
            <p style={{ whiteSpace: "pre-wrap" }}>{message.content}</p>

            {message.key_points?.length > 0 && (
              <>
                <strong>Key Points</strong>
                <ul>
                  {message.key_points.map((point, pointIndex) => (
                    <li key={pointIndex}>{point}</li>
                  ))}
                </ul>
              </>
            )}

            {message.safety_note && (
              <p><strong>Safety Note:</strong> {message.safety_note}</p>
            )}
          </div>
        ))}
      </div>

      <form onSubmit={handleChatbotSubmit}>
        <textarea
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Example: What is the difference between a beam and a column?"
          rows="3"
          style={{ width: "100%", maxWidth: "600px" }}
        />
        <br /><br />

        <button type="submit" disabled={chatLoading}>
          {chatLoading ? "Thinking..." : "Send Question"}
        </button>
      </form>

      {chatError && <p style={{ color: "red" }}>{chatError}</p>}

      <button
        type="button"
        onClick={() => {
          setChatMessages([]);
          setChatError("");
        }}
      >
        Clear Chat
      </button>

      {/* ACTIVITY 5.2 - DAILY SITE ASSISTANT */}
      <hr />
      <h2>Daily Site Assistant</h2>
      <p>
        Generate a daily construction work plan based on activities,
        available workforce, and site conditions.
      </p>

      <label>Planned Activities</label><br />
      <textarea
        value={dailyActivities}
        onChange={(e) => setDailyActivities(e.target.value)}
        rows="3"
        cols="50"
        placeholder="Example: Brick masonry, slab reinforcement, concrete curing"
      />
      <br /><br />

      <label>Available Workforce</label><br />
      <textarea
        value={dailyWorkforce}
        onChange={(e) => setDailyWorkforce(e.target.value)}
        rows="3"
        cols="50"
        placeholder="Example: 5 masons, 4 helpers, 2 steel workers"
      />
      <br /><br />

      <label>Site Conditions</label><br />
      <textarea
        value={dailyConditions}
        onChange={(e) => setDailyConditions(e.target.value)}
        rows="3"
        cols="50"
        placeholder="Describe weather, site access, material availability, etc."
      />
      <br /><br />

      <button
        onClick={handleDailySiteAssistant}
        disabled={dailyLoading}
      >
        {dailyLoading ? "Preparing Daily Plan..." : "Generate Daily Site Plan"}
      </button>

      {dailyError && <p style={{ color: "red" }}>{dailyError}</p>}

      {dailyReport && (
        <div>
          <h3>Daily Task Breakdown</h3>
          <ul>
            {(dailyReport.daily_task_breakdown ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Required Materials</h3>
          <ul>
            {(dailyReport.required_materials ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Required Equipment</h3>
          <ul>
            {(dailyReport.required_equipment ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Safety Precautions</h3>
          <ul>
            {(dailyReport.safety_precautions ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Safety Checks</h3>
          <ul>
            {(dailyReport.safety_checks ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Potential Risk Alerts</h3>
          <ul>
            {(dailyReport.potential_risk_alerts ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Coordination Notes</h3>
          <ul>
            {(dailyReport.coordination_notes ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <p><strong>{dailyReport.disclaimer}</strong></p>
        </div>
      )}

      {/* ACTIVITY 5.3 - WEATHER ADVISORY */}
      <hr />
      <h2>Weather-Aware Construction Advisory</h2>
      <p>
        Evaluate weather conditions before starting weather-sensitive
        construction activities.
      </p>

      <label>Planned Construction Activity</label><br />
      <input
        type="text"
        value={weatherActivity}
        onChange={(e) => setWeatherActivity(e.target.value)}
        placeholder="Example: Concrete slab pouring"
      />
      <br /><br />

      <label>Weather Conditions</label><br />
      <textarea
        value={weatherConditions}
        onChange={(e) => setWeatherConditions(e.target.value)}
        rows="3"
        cols="50"
        placeholder="Example: Heavy rainfall, strong winds, thunderstorms expected"
      />
      <br /><br />

      <label>Site Context (Optional)</label><br />
      <textarea
        value={weatherSiteContext}
        onChange={(e) => setWeatherSiteContext(e.target.value)}
        rows="3"
        cols="50"
        placeholder="Example: Open construction site with exposed reinforcement"
      />
      <br /><br />

      <button
        onClick={handleWeatherAdvisory}
        disabled={weatherLoading}
      >
        {weatherLoading ? "Evaluating Conditions..." : "Generate Weather Advisory"}
      </button>

      {weatherError && <p style={{ color: "red" }}>{weatherError}</p>}

      {weatherReport && (
        <div>
          <hr />
          <h3>Weather Advisory Result</h3>

          <h2
            style={{
              color:
                weatherReport.recommendation === "GO" ? "green" : "red",
            }}
          >
            {weatherReport.recommendation}
          </h2>

          <p>{weatherReport.recommendation_reason}</p>

          <h3>Weather Risks</h3>
          <ul>
            {(weatherReport.weather_risks ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Safety Precautions</h3>
          <ul>
            {(weatherReport.safety_precautions ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Mitigation Steps</h3>
          <ul>
            {(weatherReport.mitigation_steps ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <h3>Conditions to Reassess</h3>
          <ul>
            {(weatherReport.conditions_to_reassess ?? []).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>

          <p><strong>{weatherReport.disclaimer}</strong></p>
        </div>
      )}

      <hr />
      <p>
        <strong>Disclaimer:</strong> AI-generated construction, safety,
        weather, and property estimates are indicative only. Weather
        advisories are not live meteorological measurements. Verify actual
        conditions and consult qualified professionals before making
        construction, safety, or property decisions.
      </p>
    </div>
  );
}

export default App;
