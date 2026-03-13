import React, { useState } from "react";
import { Button, Form, ProgressBar, Alert, Card } from "react-bootstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./profile.css";
import { getAuthBaseUrl } from "../../services/authBaseUrl";

const AUTH_BASE_URL = getAuthBaseUrl();

const Profile = ({ currentUser, onComplete, mode = "setup" }) => {
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState({
    age: "",
    height: "",
    weight: "",
    fitnessGoal: "",
    activityLevel: "",
    wearableDevice: "",
    dietPreference: "",
    medicalConditions: "",
    sleepHours: "",
    workoutTime: "",
    experienceLevel: ""
  });

  const nextStep = () => setStep((s) => (s < 4 ? s + 1 : s));
  const prevStep = () => setStep((s) => (s > 1 ? s - 1 : s));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.put(
        `${AUTH_BASE_URL}/api/profile/${userId}`,
        profile
      );
      if (response.status === 200) {
        alert("🎉 Profile updated successfully!");
        if (mode === "setup" && onComplete) {
          onComplete();
          navigate("/dashboard");
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update profile. Please try again later."
      );
    }
  };

  const handleSkip = () => {
    if (onComplete) onComplete();
    navigate("/dashboard");
  };

  const InlineField = ({ label, type = "text", value, onChange, options }) => (
    <Form.Group style={{ marginBottom: "20px" }}>
      <Form.Label>{label}</Form.Label>
      {Array.isArray(options) && options.length > 0 ? (
        <Form.Select value={value || ""} onChange={onChange}>
          <option value="">Select {label}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </Form.Select>
      ) : (
        <Form.Control type={type} value={value || ""} onChange={onChange} />
      )}
    </Form.Group>
  );

  return (
    <Card className="profile-container">
      <Card.Body>
        <h2 className="signup-title">
          {mode === "setup" ? "Complete Your Profile" : "Edit Your Profile"}
        </h2>
        {error && <Alert variant="danger">{error}</Alert>}

        {mode === "setup" && (
          <ProgressBar
            now={(step / 4) * 100}
            label={`Step ${step} of 4`}
            style={{ marginBottom: "20px" }}
          />
        )}

        <Form onSubmit={handleSubmit}>
          {mode === "setup" ? (
            <>
              {/* STEP 1 */}
              {step === 1 && (
                <>
                  <h4 className="step-title">Step 1: Basics 🧍</h4>
                  <InlineField label="Age" type="number" value={profile.age}
                    onChange={(e) => setProfile((p) => ({ ...p, age: e.target.value }))} />
                  <InlineField label="Height (cm)" type="number" value={profile.height}
                    onChange={(e) => setProfile((p) => ({ ...p, height: e.target.value }))} />
                  <InlineField label="Weight (kg)" type="number" value={profile.weight}
                    onChange={(e) => setProfile((p) => ({ ...p, weight: e.target.value }))} />
                  <div style={{ display: "flex", gap: "15px", marginTop: "10px" }}>
                    <Button onClick={nextStep}>Next ➡️</Button>
                    <Button onClick={handleSkip}>⏭️ Skip for Now</Button>
                  </div>
                </>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <>
                  <h4 className="step-title">Step 2: Lifestyle 🌙</h4>
                  <InlineField label="Activity Level" value={profile.activityLevel}
                    onChange={(e) => setProfile((p) => ({ ...p, activityLevel: e.target.value }))}
                    options={["Sedentary","Lightly Active","Moderately Active","Very Active","Athlete"]} />
                  <InlineField label="Sleep Hours" type="number" value={profile.sleepHours}
                    onChange={(e) => setProfile((p) => ({ ...p, sleepHours: e.target.value }))} />
                  <InlineField label="Workout Time" value={profile.workoutTime}
                    onChange={(e) => setProfile((p) => ({ ...p, workoutTime: e.target.value }))}
                    options={["Morning","Afternoon","Evening"]} />
                  <InlineField label="Experience Level" value={profile.experienceLevel}
                    onChange={(e) => setProfile((p) => ({ ...p, experienceLevel: e.target.value }))}
                    options={["Beginner","Intermediate","Advanced"]} />
                  <div style={{ display: "flex", gap: "15px" }}>
                    <Button onClick={prevStep}>⬅️ Back</Button>
                    <Button onClick={nextStep}>Next ➡️</Button>
                    <Button onClick={handleSkip}>⏭️ Skip for Now</Button>
                  </div>
                </>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <>
                  <h4 className="step-title">Step 3: Preferences 🍎</h4>
                  <InlineField label="Fitness Goal" value={profile.fitnessGoal}
                    onChange={(e) => setProfile((p) => ({ ...p, fitnessGoal: e.target.value }))}
                    options={["Weight Loss","Muscle Gain","Endurance","General Fitness"]} />
                  <InlineField label="Diet Preference" value={profile.dietPreference}
                    onChange={(e) => setProfile((p) => ({ ...p, dietPreference: e.target.value }))}
                    options={["Vegetarian","Vegan","Keto","Paleo","Balanced"]} />
                  <InlineField label="Wearable Device" value={profile.wearableDevice}
                    onChange={(e) => setProfile((p) => ({ ...p, wearableDevice: e.target.value }))}
                    options={["None","Apple Watch","Fitbit","Garmin","Samsung Galaxy Watch"]} />
                  <InlineField label="Medical Conditions" type="text" value={profile.medicalConditions}
                    onChange={(e) => setProfile((p) => ({ ...p, medicalConditions: e.target.value }))} />
                  <div style={{ display: "flex", gap: "15px" }}>
                    <Button onClick={prevStep}>⬅️ Back</Button>
                    <Button onClick={nextStep}>Next ➡️</Button>
                    <Button onClick={handleSkip}>⏭️ Skip for Now</Button>
                  </div>
                </>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <>
                  <h4 className="step-title">Step 4: Review & Save ✅</h4>
                  <div className="review-block">
                    <h5>Basics</h5>
                    <p>Age: {profile.age || "-"}</p>
                    <p>Height: {profile.height || "-"}</p>
                    <p>Weight: {profile.weight || "-"}</p>

                    <h5>Lifestyle</h5>
                    <p>Activity Level: {profile.activityLevel || "-"}</p>
                    <p>Sleep Hours: {profile.sleepHours || "-"}</p>
                    <p>Workout Time: {profile.workoutTime || "-"}</p>
                    <p>Experience Level: {profile.experienceLevel || "-"}</p>

                    <h5>Preferences</h5>
                    <p>Fitness Goal: {profile.fitnessGoal || "-"}</p>
                    <p>Diet Preference: {profile.dietPreference || "-"}</p>
                    <p>Wearable Device: {profile.wearableDevice || "-"}</p>
                    <p>Medical Conditions: {profile.medicalConditions || "-"}</p>
                  </div>

                  <div style={{ display: "flex", gap: "15px" }}>
                    <Button onClick={prevStep}>⬅️ Back</Button>
                    <Button type="submit">✅ Save Profile</Button>
                    <Button onClick={handleSkip}>⏭️ Skip for Now</Button>
                  </div>
                </>
                            )}
            </>
          ) : (
            <>
              {/* Dashboard mode: simple edit form */}
              <InlineField
                label="Age"
                type="number"
                value={profile.age}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, age: e.target.value }))
                }
              />
              <InlineField
                label="Height (cm)"
                type="number"
                value={profile.height}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, height: e.target.value }))
                }
              />
              <InlineField
                label="Weight (kg)"
                type="number"
                value={profile.weight}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, weight: e.target.value }))
                }
              />
              <InlineField
                label="Activity Level"
                value={profile.activityLevel}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, activityLevel: e.target.value }))
                }
                options={[
                  "Sedentary",
                  "Lightly Active",
                  "Moderately Active",
                  "Very Active",
                  "Athlete",
                ]}
              />
              <InlineField
                label="Fitness Goal"
                value={profile.fitnessGoal}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, fitnessGoal: e.target.value }))
                }
                options={[
                  "Weight Loss",
                  "Muscle Gain",
                  "Endurance",
                  "General Fitness",
                ]}
              />
              <InlineField
                label="Diet Preference"
                value={profile.dietPreference}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, dietPreference: e.target.value }))
                }
                options={["Vegetarian", "Vegan", "Keto", "Paleo", "Balanced"]}
              />
              <InlineField
                label="Wearable Device"
                value={profile.wearableDevice}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, wearableDevice: e.target.value }))
                }
                options={[
                  "None",
                  "Apple Watch",
                  "Fitbit",
                  "Garmin",
                  "Samsung Galaxy Watch",
                ]}
              />
              <InlineField
                label="Medical Conditions"
                type="text"
                value={profile.medicalConditions}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    medicalConditions: e.target.value,
                  }))
                }
              />
              <div style={{ display: "flex", gap: "15px", marginTop: "10px" }}>
                <Button type="submit" className="profile-btn">
                  💾 Save Changes
                </Button>
              </div>
            </>
          )}
        </Form>
      </Card.Body>
    </Card>
  );
};

export default Profile;