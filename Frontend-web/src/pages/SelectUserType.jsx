import "../styles/selectUserType.css";

export default function SelectUserType() {
  return (
    <div className="select-user-type-container">
      <div className="select-user-type-wrapper">
        <h1 className="onboarding-title">Let's get started!</h1>
        <p className="onboarding-subtitle">
          Choose the option that best describes you to customize your
          experience.
        </p>

        <div className="user-type-options">
          <div className="user-type-card">
            <div className="user-icon">🏠</div>
            <div className="user-info">
              <h2 className="user-title">Landlord</h2>
              <p className="user-description">
                I manage or own one or more hostels.
              </p>
            </div>
          </div>

          <div className="user-type-card">
            <div className="user-icon">👤</div>
            <div className="user-info">
              <h2 className="user-title">Tenant</h2>
              <p className="user-description">
                I'm looking for or renting a hostel room.
              </p>
            </div>
          </div>
        </div>

        <button className="btn-primary continue-btn">Continue</button>
      </div>
    </div>
  );
}
