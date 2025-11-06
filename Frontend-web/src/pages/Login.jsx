import "../styles/login.css";
import "../styles/components.css";

export default function Login() {
  return (
    <div className="login-container">
      <div className="login-wrapper">
        <div className="login-header">
          <h1 className="login-title">Welcome Back!</h1>
          <p className="login-subtitle">
            Log in to continue your hostel search and manage your applications.
          </p>
        </div>
        <form className="form">
          <div className="flex-column">
            <label htmlFor="">Email</label>
          </div>
          <div className="inputForm label-1">
            <input
              type="email"
              className="input"
              placeholder="Enter your email"
              required
            />
          </div>
          <div className="flex-column">
            <label htmlFor="">Password</label>
          </div>
          <div className="inputForm">
            <input
              type="password"
              className="input"
              placeholder="Enter your password"
              required
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
              fill="#c9c9c9"
            >
              <path d="M480-320q75 0 127.5-52.5T660-500q0-75-52.5-127.5T480-680q-75 0-127.5 52.5T300-500q0 75 52.5 127.5T480-320Zm0-72q-45 0-76.5-31.5T372-500q0-45 31.5-76.5T480-608q45 0 76.5 31.5T588-500q0 45-31.5 76.5T480-392Zm0 192q-146 0-266-81.5T40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-174 218.5T480-200Zm0-300Zm0 220q113 0 207.5-59.5T832-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 101 144.5 160.5T480-280Z" />
            </svg>
          </div>
          <div className="flex-row">
            <div class="remember-me">
              <div class="wrap-check-29">
                <div class="cbx">
                  <input id="cbx-29" type="checkbox" />
                  <label for="cbx-29"></label>
                  <svg width="15" height="14" viewBox="0 0 15 14" fill="none">
                    <path d="M2 8.36364L6.23077 12L13 2"></path>
                  </svg>
                </div>
              </div>
              <label for="cbx-29" class="remember-label">
                Remember me
              </label>
            </div>

            <span className="span">Forgot Password?</span>
          </div>
          <button className="btn-primary">Login</button>
          <p className="p">
            Don't have an account? <span className="span">Sign up.</span>
          </p>
        </form>
      </div>
    </div>
  );
}
