import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

export default function Login() {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("Principal");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const roles = ["Director", "Principal", "Head Master", "Teacher", "Accountant"];

  const generateOtp = () => {
    const newOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(newOtp);
    alert(`Your OTP is: ${newOtp}\n(In production, this would be sent via email/SMS)`);
    setShowOtpInput(true);
  };

  const validatePassword = (pwd) => {
    if (pwd.length < 6 || pwd.length > 12) {
      return "Password must be 6-12 characters long";
    }
    
    const hasLetter = /[a-zA-Z]/.test(pwd);
    const hasNumber = /[0-9]/.test(pwd);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
    
    if (!hasLetter || !hasNumber || !hasSpecial) {
      return "Password must contain letters, numbers, and special characters";
    }
    
    return null;
  };

  const handleSignup = (e) => {
    e.preventDefault();

    if (!showOtpInput) {
      if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
      }

      const passwordError = validatePassword(password);
      if (passwordError) {
        alert(passwordError);
        return;
      }
      generateOtp();
      return;
    }

    if (otp !== generatedOtp) {
      alert("Invalid OTP!");
      return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.find(u => u.username === username)) {
      alert("Username already exists!");
      return;
    }

    users.push({
      username,
      password,
      role,
      createdAt: Date.now()
    });

    localStorage.setItem('users', JSON.stringify(users));
    alert("Signup successful! Please login.");
    setIsSignup(false);
    setShowOtpInput(false);
    setOtp("");
    setGeneratedOtp("");
  };

  const handleLogin = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
      alert("Invalid username or password!");
      return;
    }

    localStorage.setItem('currentUser', JSON.stringify(user));
    navigate("/");
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();

    if (!showOtpInput) {
      const users = JSON.parse(localStorage.getItem('users')) || [];
      const user = users.find(u => u.username === username);

      if (!user) {
        alert("Username not found!");
        return;
      }

      generateOtp();
      return;
    }

    if (otp !== generatedOtp) {
      alert("Invalid OTP!");
      return;
    }

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.username === username);

    if (userIndex !== -1) {
      users[userIndex].password = password;
      localStorage.setItem('users', JSON.stringify(users));
      alert("Password reset successful! Please login.");
      setIsForgotPassword(false);
      setShowOtpInput(false);
      setOtp("");
      setGeneratedOtp("");
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%)',
      padding: '20px'
    }}>
      <div style={{
        display: 'flex',
        background: 'white',
        borderRadius: 20,
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        overflow: 'hidden',
        width: '900px',
        maxWidth: '95%',
        minHeight: '500px',
        animation: 'slideIn 0.5s ease-out'
      }}>
        {/* Left Section - Blue Curved */}
        <div style={{
          flex: 1,
          background: 'linear-gradient(135deg, #7c93f5 0%, #6b7ff5 100%)',
          padding: '60px 40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          clipPath: 'ellipse(120% 100% at 0% 50%)'
        }}>
          <h1 style={{ 
            color: 'white', 
            fontSize: 42,
            fontWeight: 'bold',
            marginBottom: 15,
            textAlign: 'center'
          }}>
            Hello, Welcome!
          </h1>
          
          <p style={{ 
            color: 'rgba(255,255,255,0.9)', 
            fontSize: 16,
            marginBottom: 30,
            textAlign: 'center'
          }}>
            {isForgotPassword 
              ? 'Reset your password' 
              : (isSignup 
                ? "Don't have an account?" 
                : "Don't have an account?")}
          </p>

          <button
            type="button"
            onClick={() => {
              if (isForgotPassword) {
                setIsForgotPassword(false);
              } else {
                setIsSignup(!isSignup);
              }
              setShowOtpInput(false);
              setOtp("");
              setGeneratedOtp("");
            }}
            style={{
              padding: '12px 40px',
              background: 'transparent',
              color: 'white',
              border: '2px solid white',
              borderRadius: 25,
              fontSize: 15,
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'white';
              e.target.style.color = '#7c93f5';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = 'white';
            }}
          >
            {isForgotPassword ? 'Back to Login' : (isSignup ? 'Login' : 'Register')}
          </button>
        </div>

        {/* Right Section - Form */}
        <div style={{
          flex: 1,
          padding: '60px 50px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center'
        }}>
          <h2 style={{ 
            textAlign: 'center', 
            color: '#333', 
            marginBottom: 10,
            fontSize: 32,
            fontWeight: 'bold'
          }}>
            {isForgotPassword ? 'Reset Password' : (isSignup ? 'Sign Up' : 'Login')}
          </h2>

          <p style={{ 
            textAlign: 'center', 
            color: '#666', 
            marginBottom: 35,
            fontSize: 14
          }}>
            {isForgotPassword 
              ? 'Enter your details to reset password' 
              : (isSignup 
                ? 'Fill in your details to create account' 
                : 'Enter your credentials to continue')}
          </p>

          <form onSubmit={isForgotPassword ? handleForgotPassword : (isSignup ? handleSignup : handleLogin)}>
            <div style={{ marginBottom: 20, position: 'relative' }}>
              <input 
                type="text" 
                placeholder="Username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                style={{ 
                  width: '100%', 
                  padding: '14px 45px 14px 18px', 
                  borderRadius: 8, 
                  border: 'none',
                  background: '#f5f5f5',
                  fontSize: 14,
                  transition: 'all 0.3s ease',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.background = '#ebebeb'}
                onBlur={(e) => e.target.style.background = '#f5f5f5'}
              />
              <span style={{ position: 'absolute', right: 18, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>👤</span>
            </div>

            {!isForgotPassword && !showOtpInput && !isSignup && (
              <div style={{ marginBottom: 12, position: 'relative' }}>
                <input 
                  type="password" 
                  placeholder="Password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ 
                    width: '100%', 
                    padding: '14px 45px 14px 18px', 
                    borderRadius: 8, 
                    border: 'none',
                    background: '#f5f5f5',
                    fontSize: 14,
                    transition: 'all 0.3s ease',
                    outline: 'none'
                  }}
                  onFocus={(e) => e.target.style.background = '#ebebeb'}
                  onBlur={(e) => e.target.style.background = '#f5f5f5'}
                />
                <span style={{ position: 'absolute', right: 18, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>🔒</span>
              </div>
            )}

            {(isSignup || isForgotPassword) && showOtpInput && (
              <>
                <div style={{ marginBottom: 20, position: 'relative' }}>
                  <input 
                    type="text" 
                    placeholder="Enter OTP" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    style={{ 
                      width: '100%', 
                      padding: '14px 45px 14px 18px', 
                      borderRadius: 8, 
                      border: 'none',
                      background: '#f5f5f5',
                      fontSize: 14,
                      transition: 'all 0.3s ease',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.background = '#ebebeb'}
                    onBlur={(e) => e.target.style.background = '#f5f5f5'}
                  />
                  <span style={{ position: 'absolute', right: 18, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>�</span>
                </div>
              </>
            )}

            {isSignup && !showOtpInput && (
              <>
                <div style={{ marginBottom: 20, position: 'relative' }}>
                  <input 
                    type={showPassword ? "text" : "password"}
                    placeholder="Password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={{ 
                      width: '100%', 
                      padding: '14px 45px 14px 18px', 
                      borderRadius: 8, 
                      border: 'none',
                      background: '#f5f5f5',
                      fontSize: 14,
                      transition: 'all 0.3s ease',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.background = '#ebebeb'}
                    onBlur={(e) => e.target.style.background = '#f5f5f5'}
                  />
                  <span 
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ 
                      position: 'absolute', 
                      right: 18, 
                      top: '50%', 
                      transform: 'translateY(-50%)', 
                      fontSize: 16,
                      cursor: 'pointer',
                      userSelect: 'none'
                    }}
                  >
                    {showPassword ? '👁️' : '🔒'}
                  </span>
                </div>

                <div style={{ marginBottom: 8, position: 'relative' }}>
                  <input 
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm Password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    style={{ 
                      width: '100%', 
                      padding: '14px 45px 14px 18px', 
                      borderRadius: 8, 
                      border: 'none',
                      background: '#f5f5f5',
                      fontSize: 14,
                      transition: 'all 0.3s ease',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.background = '#ebebeb'}
                    onBlur={(e) => e.target.style.background = '#f5f5f5'}
                  />
                  <span 
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ 
                      position: 'absolute', 
                      right: 18, 
                      top: '50%', 
                      transform: 'translateY(-50%)', 
                      fontSize: 16,
                      cursor: 'pointer',
                      userSelect: 'none'
                    }}
                  >
                    {showConfirmPassword ? '👁️' : '🔒'}
                  </span>
                </div>
                <div style={{ 
                  marginBottom: 20, 
                  fontSize: 11, 
                  color: '#666',
                  paddingLeft: 5
                }}>
                  Must be 6-12 characters with letters, numbers & special characters
                </div>

                <div style={{ marginBottom: 20, position: 'relative' }}>
                  <select 
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    required
                    style={{ 
                      width: '100%', 
                      padding: '14px 45px 14px 18px', 
                      borderRadius: 8, 
                      border: 'none',
                      background: '#f5f5f5',
                      fontSize: 14,
                      transition: 'all 0.3s ease',
                      outline: 'none',
                      cursor: 'pointer'
                    }}
                    onFocus={(e) => e.target.style.background = '#ebebeb'}
                    onBlur={(e) => e.target.style.background = '#f5f5f5'}
                  >
                    {roles.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <span style={{ position: 'absolute', right: 18, top: '50%', transform: 'translateY(-50%)', fontSize: 16 }}>👔</span>
                </div>
              </>
            )}

            {!isSignup && !isForgotPassword && (
              <div style={{ textAlign: 'right', marginBottom: 20 }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPassword(true);
                    setShowOtpInput(false);
                    setOtp("");
                    setGeneratedOtp("");
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#7c93f5',
                    cursor: 'pointer',
                    fontSize: 13,
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.textDecoration = 'underline';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.textDecoration = 'none';
                  }}
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button 
              type="submit"
              style={{
                width: '100%',
                padding: '14px',
                background: 'linear-gradient(135deg, #7c93f5 0%, #6b7ff5 100%)',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                fontSize: 15,
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(124, 147, 245, 0.4)'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 20px rgba(124, 147, 245, 0.6)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 15px rgba(124, 147, 245, 0.4)';
              }}
            >
              {isForgotPassword ? (showOtpInput ? 'Reset Password' : 'Send OTP') : (isSignup ? (showOtpInput ? 'Verify & Sign Up' : 'Generate OTP') : 'Login')}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
