import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../../context/UserContext';
import { useFormik } from 'formik';
import { LoginSchema } from '../../utils/YupValidation';
import { loginUser } from '../../api/users';
import { setTokens, storeUserData } from '../../utils/jwt';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { setUserType, setUser } = useContext(UserContext);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const formik = useFormik({
    initialValues:{
      email:"",
      password:"",
    },
    validationSchema:LoginSchema,
    onSubmit: async (value)=>{
      await handleLogin(value);
    }
  })
  
  const handleLogin = async(data) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await loginUser(data);
      
      if (response.access && response.refresh) {
        setTokens(response.access, response.refresh);
        
        if (response.user) {
          storeUserData(response.user);
          localStorage.setItem('user_id', response.user.id);
          localStorage.setItem('user_email', response.user.email);
          
          setUserType(response.user.role);
          
          if (response.user.role === 'admin') {
            navigate("/admin", { replace: true });
          } else {
            navigate("/home", { replace: true });
          }
        } else {
          throw new Error('No user data received from server');
        }
      } else {
        throw new Error('No tokens received from server');
      }
    } catch (error) {
      console.error("Login error:", error);
      setError(error.response?.data?.message || error.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>
        {`
          @import url('https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css');

          body {
            margin: 0;
            padding: 0;
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          }

          .login-wrapper {
            min-height: 100vh;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #334155 100%);
            position: relative;
            overflow: hidden;
          }

          .login-wrapper::before {
            content: '';
            position: absolute;
            width: 500px;
            height: 500px;
            background: radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, transparent 70%);
            border-radius: 50%;
            top: -100px;
            right: -100px;
            animation: float 6s ease-in-out infinite;
          }

          .login-wrapper::after {
            content: '';
            position: absolute;
            width: 400px;
            height: 400px;
            background: radial-gradient(circle, rgba(168, 85, 247, 0.12) 0%, transparent 70%);
            border-radius: 50%;
            bottom: -150px;
            left: -100px;
            animation: float 8s ease-in-out infinite reverse;
          }

          @keyframes float {
            0%, 100% { transform: translateY(0px) scale(1); }
            50% { transform: translateY(-20px) scale(1.05); }
          }

          .login-card-container {
            position: relative;
            z-index: 1;
          }

          .login-card {
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(20px);
            border-radius: 24px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4), 0 0 1px rgba(255, 255, 255, 0.3) inset;
            border: 1px solid rgba(255, 255, 255, 0.2);
            overflow: hidden;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
          }

          .login-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 30px 80px rgba(0, 0, 0, 0.5);
          }

          .login-header {
            background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
            padding: 3rem 2.5rem 2rem;
            text-align: center;
            position: relative;
            overflow: hidden;
          }

          .login-header::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 100%;
            background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(168, 85, 247, 0.1) 100%);
            opacity: 0.5;
          }

          .icon-badge {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
            border-radius: 20px;
            margin-bottom: 1.5rem;
            box-shadow: 0 15px 35px rgba(99, 102, 241, 0.4);
            animation: pulse 2s ease-in-out infinite;
            position: relative;
          }

          @keyframes pulse {
            0%, 100% { transform: scale(1); box-shadow: 0 15px 35px rgba(99, 102, 241, 0.4); }
            50% { transform: scale(1.05); box-shadow: 0 20px 45px rgba(99, 102, 241, 0.5); }
          }

          .login-title {
            color: #ffffff;
            font-size: 2rem;
            font-weight: 700;
            margin-bottom: 0.5rem;
            position: relative;
          }

          .login-subtitle {
            color: rgba(255, 255, 255, 0.8);
            font-size: 1rem;
            margin: 0;
            position: relative;
          }

          .login-body {
            padding: 2.5rem;
          }

          .input-wrapper {
            position: relative;
            margin-bottom: 1.5rem;
          }

          .input-icon {
            position: absolute;
            left: 1rem;
            top: 50%;
            transform: translateY(-50%);
            color: #64748b;
            z-index: 2;
            pointer-events: none;
          }

          .form-control-modern {
            width: 100%;
            padding: 0.875rem 1rem 0.875rem 3rem;
            background: #f8fafc;
            border: 2px solid #e2e8f0;
            border-radius: 12px;
            color: #1e293b;
            font-size: 0.95rem;
            transition: all 0.3s ease;
          }

          .form-control-modern:focus {
            background: #ffffff;
            border-color: #6366f1;
            outline: none;
            box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.1);
          }

          .form-control-modern::placeholder {
            color: #94a3b8;
          }

          .password-toggle-btn {
            position: absolute;
            right: 1rem;
            top: 50%;
            transform: translateY(-50%);
            background: transparent;
            border: none;
            color: #64748b;
            cursor: pointer;
            padding: 0.5rem;
            border-radius: 8px;
            transition: all 0.2s ease;
            z-index: 2;
          }

          .password-toggle-btn:hover {
            background: #f1f5f9;
            color: #1e293b;
          }

          .error-message {
            background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
            border: 2px solid #fca5a5;
            border-radius: 12px;
            padding: 1rem;
            margin-bottom: 1.5rem;
            color: #dc2626;
            font-size: 0.9rem;
            display: flex;
            align-items: center;
            gap: 0.75rem;
          }

          .error-icon {
            flex-shrink: 0;
          }

          .validation-error {
            color: #dc2626;
            font-size: 0.85rem;
            margin-top: 0.5rem;
            display: block;
          }

          .btn-login {
            width: 100%;
            padding: 1rem;
            background: linear-gradient(135deg, #6366f1 0%, #a855f7 100%);
            border: none;
            border-radius: 12px;
            color: #ffffff;
            font-size: 1.05rem;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            box-shadow: 0 10px 25px rgba(99, 102, 241, 0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;
          }

          .btn-login:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 15px 35px rgba(99, 102, 241, 0.4);
          }

          .btn-login:active:not(:disabled) {
            transform: translateY(0);
          }

          .btn-login:disabled {
            opacity: 0.7;
            cursor: not-allowed;
          }

          .spinner {
            width: 20px;
            height: 20px;
            border: 2.5px solid rgba(255, 255, 255, 0.3);
            border-top-color: #ffffff;
            border-radius: 50%;
            animation: spin 0.8s linear infinite;
          }

          @keyframes spin {
            to { transform: rotate(360deg); }
          }

          .forgot-link {
            color: #6366f1;
            text-decoration: none;
            font-size: 0.9rem;
            font-weight: 500;
            transition: all 0.2s ease;
            display: inline-block;
          }

          .forgot-link:hover {
            color: #a855f7;
            transform: translateX(3px);
          }

          .divider {
            display: flex;
            align-items: center;
            text-align: center;
            margin: 1.5rem 0;
            color: #94a3b8;
            font-size: 0.85rem;
          }

          .divider::before,
          .divider::after {
            content: '';
            flex: 1;
            border-bottom: 1px solid #e2e8f0;
          }

          .divider span {
            padding: 0 1rem;
          }
        `}
      </style>

      <div className="login-wrapper d-flex align-items-center justify-content-center p-3">
        <div className="login-card-container">
          <div className="login-card" style={{ maxWidth: '480px', width: '100%' }}>
            <div className="login-header">
              <div className="icon-badge">
                <Sparkles size={36} color="#ffffff" strokeWidth={2.5} />
              </div>
              <h1 className="login-title">Welcome Back</h1>
              <p className="login-subtitle">Sign in to continue to your account</p>
            </div>

            <div className="login-body">
              {error && (
                <div className="error-message">
                  <svg className="error-icon" width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
                  </svg>
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={formik.handleSubmit}>
                <div className="input-wrapper">
                  <div className="input-icon">
                    <Mail size={20} />
                  </div>
                  <input
                    type="text"
                    name="username"
                    placeholder="Enter your email"
                    className="form-control-modern"
                    autoComplete="username"
                    {...formik.getFieldProps("email")}
                  />
                  {formik.touched.email && formik.errors.email && (
                    <span className="validation-error">
                      {formik.errors.email}
                    </span>
                  )}
                </div>

                <div className="input-wrapper">
                  <div className="input-icon">
                    <Lock size={20} />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    className="form-control-modern"
                    autoComplete="current-password"
                    {...formik.getFieldProps("password")}
                    style={{ paddingRight: '3rem' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="password-toggle-btn"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                  {formik.touched.password && formik.errors.password && (
                    <span className="validation-error">
                      {formik.errors.password}
                    </span>
                  )}
                </div>

                <button type="submit" className="btn-login mt-3" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="spinner"></div>
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In</span>
                      <ArrowRight size={20} />
                    </>
                  )}
                </button>
              </form>

              <div className="text-center mt-4">
                <a href="#" className="forgot-link">
                  Forgot your password? →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}