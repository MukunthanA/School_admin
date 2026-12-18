<template>
  <div class="login-container">
    <div class="login-card">
      <!-- Premium header with icon -->
      <div class="card-header">
        <div class="icon-wrapper">
          <i class="fas fa-graduation-cap"></i>
        </div>
        <h2>School Management</h2>
        <p class="subtitle">Administrator Access</p>
      </div>

      <!-- Login Form -->
      <form v-if="!showForgotPassword" @submit.prevent="login">
        <div class="form-group">
          <label>
            <i class="fas fa-user"></i> Username
          </label>
          <div class="input-wrapper">
            <i class="fas fa-user input-icon"></i>
            <input
              v-model="username"
              type="text"
              placeholder="Enter your username"
              required
              autocomplete="username"
            />
          </div>
        </div>

        <div class="form-group">
          <label>
            <i class="fas fa-lock"></i> Password
          </label>
          <div class="input-wrapper">
            <i class="fas fa-lock input-icon"></i>
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Enter your password"
              required
              autocomplete="current-password"
            />
            <button
              type="button"
              class="toggle-password"
              @click="showPassword = !showPassword"
              tabindex="-1"
            >
              <i :class="showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </button>
          </div>
        </div>

        <div class="form-options">
          <label class="remember-me">
            <input type="checkbox" v-model="remember" />
            <span>Remember me</span>
          </label>
          <a href="#" class="forgot-link" @click.prevent="openForgotPassword">Forgot password?</a>
        </div>

        <button type="submit" class="login-btn">
          <span>Sign In</span>
          <i class="fas fa-arrow-right"></i>
        </button>

        <p v-if="error" class="error">
          <i class="fas fa-exclamation-circle"></i> {{ error }}
        </p>
      </form>

      <!-- Forgot Password - Step 1: Email Entry -->
      <div v-if="showForgotPassword && step === 'email'" class="forgot-password-form">
        <div class="back-to-login" @click="closeForgotPassword">
          <i class="fas fa-arrow-left"></i> Back to Login
        </div>

        <div class="forgot-header">

          <h3>Reset Password</h3>
          <p class="forgot-subtitle">Enter your email to receive OTP</p>
        </div>

        <div class="form-group">
          <label>
            <i class="fas fa-envelope"></i> Email Address
          </label>
          <div class="input-wrapper">
            <i class="fas fa-envelope input-icon"></i>
            <input
              v-model="resetEmail"
              type="email"
              placeholder="Enter your registered email"
              required
              @keyup.enter="sendOTP"
            />
          </div>
        </div>

        <button
          class="login-btn"
          @click="sendOTP"
          :disabled="!isValidEmail || loading"
        >
          <span v-if="!loading">Send OTP</span>
          <span v-else><i class="fas fa-spinner fa-spin"></i> Sending...</span>
          <i class="fas fa-paper-plane"></i>
        </button>

        <p v-if="emailError" class="error">
          <i class="fas fa-exclamation-circle"></i> {{ emailError }}
        </p>
      </div>

      <!-- Forgot Password - Step 2: OTP Validation -->
      <div v-if="showForgotPassword && step === 'otp'" class="forgot-password-form">
        <div class="back-to-login" @click="step = 'email'">
          <i class="fas fa-arrow-left"></i> Back
        </div>

        <div class="forgot-header">
          <div class="forgot-icon">
            <i class="fas fa-shield-alt"></i>
          </div>
          <h3>Verify OTP</h3>
          <p class="forgot-subtitle">We've sent a 6-digit OTP to <strong>{{ resetEmail }}</strong></p>
        </div>

        <div class="form-group">
          <label>
            Enter OTP
          </label>
          <div class="input-wrapper1">
            <!-- <i class="fas fa-shield-alt input-icon"></i> -->
            <div class="otp-container">
              <input
                v-for="(digit, index) in otp"
                :key="index"
                :ref="el => otpInputs[index] = el"
                v-model="otp[index]"
                class="otp-input"
                type="text"
                inputmode="numeric"
                maxlength="1"
                @input="handleOtpInput($event, index)"
                @keydown.backspace="handleBackspace(index)"
                @paste="handlePaste"
              />
            </div>
          </div>
        </div>

        <div class="otp-actions">
          <button class="login-btn secondary" @click="step = 'email'">
            <i class="fas fa-arrow-left"></i> Back
          </button>
          <button
  class="login-btn"
  @click="validateOTP"
  :disabled="otpCode.length !== 6"
>
  Verify OTP
  <i class="fas fa-check"></i>
</button>
        </div>

        <p v-if="otpError" class="error">
          <i class="fas fa-exclamation-circle"></i> {{ otpError }}
        </p>

        <button class="resend-link" @click="resendOTP" :disabled="resendCooldown > 0">
          <span v-if="resendCooldown === 0">Resend OTP</span>
          <span v-else>Resend in {{ resendCooldown }}s</span>
        </button>
      </div>

      <!-- Forgot Password - Step 3: New Password -->
      <div v-if="showForgotPassword && step === 'reset'" class="forgot-password-form">
        <div class="back-to-login" @click="closeForgotPassword">
          <i class="fas fa-arrow-left"></i> Back to Login
        </div>

        <div class="forgot-header">
         
          <h3>Set New Password</h3>
          <p class="forgot-subtitle">OTP Verified! Create your new password</p>
        </div>

        <div class="form-group">
          <label>
            <i class="fas fa-lock"></i> New Password
          </label>
          <div class="input-wrapper">
            <i class="fas fa-lock input-icon"></i>
            <input
              v-model="newPassword"
              :type="showNewPassword ? 'text' : 'password'"
              placeholder="Enter new password (min 6 characters)"
              required
            />
            <button
              type="button"
              class="toggle-password"
              @click="showNewPassword = !showNewPassword"
              tabindex="-1"
            >
              <i :class="showNewPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </button>
          </div>
        </div>

        <div class="form-group">
          <label>
            <i class="fas fa-check"></i> Confirm Password
          </label>
          <div class="input-wrapper">
            <i class="fas fa-check input-icon"></i>
            <input
              v-model="confirmPassword"
              :type="showConfirmPassword ? 'text' : 'password'"
              placeholder="Confirm new password"
              required
            />
            <button
              type="button"
              class="toggle-password"
              @click="showConfirmPassword = !showConfirmPassword"
              tabindex="-1"
            >
              <i :class="showConfirmPassword ? 'fas fa-eye-slash' : 'fas fa-eye'"></i>
            </button>
          </div>
        </div>

        <button class="login-btn" @click="resetPassword" :disabled="!isValidPassword">
          <span>Reset Password</span>
          <i class="fas fa-save"></i>
        </button>

        <p v-if="resetError" class="error">
          <i class="fas fa-exclamation-circle"></i> {{ resetError }}
        </p>
        <p v-if="resetSuccess" class="success-message">
          <i class="fas fa-check-circle"></i> {{ resetSuccess }}
        </p>
      </div>

      <div class="card-footer">
        <router-link to="/bus-login" class="bus-login-link">
          <i class="fas fa-bus"></i> Bus Representative Login
        </router-link>
        <p>Secure access · v3.2.1</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'


const otp = ref(["", "", "", "", "", ""]);
const otpInputs = [];

const otpCode = computed(() => otp.value.join(""));
import BASE_API from '@/config/api'

const router = useRouter()

const username = ref('')
const password = ref('')
const error = ref('')
const showPassword = ref(false)
const remember = ref(false)

// Forgot Password State
const showForgotPassword = ref(false)
const step = ref('email') // 'email' | 'otp' | 'reset'
const resetEmail = ref('')

const newPassword = ref('')
const confirmPassword = ref('')
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

// Error/Success States
const emailError = ref('')
const otpError = ref('')
const resetError = ref('')
const resetSuccess = ref('')
const loading = ref(false)
const resendCooldown = ref(0)

// Computed
const isValidEmail = computed(() => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(resetEmail.value)
})

const isValidPassword = computed(() => {
  return newPassword.value.length >= 6 &&
         confirmPassword.value.length >= 6 &&
         newPassword.value === confirmPassword.value
})

// Methods
const openForgotPassword = () => {
  showForgotPassword.value = true
  step.value = 'email'
  resetEmail.value = ''
  otpCode.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  emailError.value = ''
  otpError.value = ''
  resetError.value = ''
  resetSuccess.value = ''
}
const handleOtpInput = (e, index) => {
  const value = e.target.value.replace(/\D/g, "");

  otp.value[index] = value;

  if (value && index < 5) {
    otpInputs[index + 1]?.focus();
  }
};

const handleBackspace = (index) => {
  if (otp.value[index] === "" && index > 0) {
    otpInputs[index - 1]?.focus();
  }
};

const handlePaste = (e) => {
  e.preventDefault();

  const pasted = e.clipboardData
    .getData("text")
    .replace(/\D/g, "")
    .slice(0, 6);

  pasted.split("").forEach((num, i) => {
    otp.value[i] = num;
  });

  const nextIndex = Math.min(pasted.length, 5);
  otpInputs[nextIndex]?.focus();
};
const closeForgotPassword = () => {
  showForgotPassword.value = false
  clearCooldown()
}

const clearCooldown = () => {
  if (resendCooldown.value > 0) {
    resendCooldown.value = 0
  }
}

const sendOTP = async () => {

  if (!isValidEmail.value) {
    emailError.value = "Please enter a valid email address";
    return;
  }

  loading.value = true;
  emailError.value = "";

  try {

    const response = await fetch(`${BASE_API}/auth/send_otp.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: resetEmail.value
      })
    });

    const res = await response.json();

    if (res.success) {

      step.value = "otp";
      startCooldown();

    } else {

      emailError.value = res.message;

    }

  } catch (err) {

    console.error(err);
    emailError.value = "Failed to send OTP.";

  } finally {

    loading.value = false;

  }

};

const validateOTP = async () => {

  otpError.value = "";

  try {

    const response = await fetch(`${BASE_API}/auth/verify_otp.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: resetEmail.value,
        otp: otpCode.value
      })
    });

    const res = await response.json();

    if (res.success) {

      step.value = "reset";

    } else {

      otpError.value = res.message;

    }

  } catch (err) {

    console.error(err);
    otpError.value = "Failed to verify OTP.";

  }

};

const resetPassword = async () => {

  if (!isValidPassword.value) {
    resetError.value = "Passwords do not match.";
    return;
  }

  resetError.value = "";

  try {

    const response = await fetch(`${BASE_API}/auth/reset_password.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: resetEmail.value,
        otp: otpCode.value,
        password: newPassword.value
      })
    });

    const res = await response.json();

    if (res.success) {

      resetSuccess.value = res.message;

      setTimeout(() => {
        closeForgotPassword();
      }, 2000);

    } else {

      resetError.value = res.message;

    }

  } catch (err) {

    console.error(err);
    resetError.value = "Failed to reset password.";

  }

};

const startCooldown = () => {
  resendCooldown.value = 30
  const timer = setInterval(() => {
    resendCooldown.value--
    if (resendCooldown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}


const login = async () => {
  error.value = ""

  try {
    const response = await fetch(`${BASE_API}/auth/login.php`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: username.value,
        password: password.value
      })
    })

    const res = await response.json()

    if (res.success) {
      localStorage.setItem("adminLoggedIn", "true")
      localStorage.setItem("adminUser", JSON.stringify(res.user))
      if (res.token) localStorage.setItem("admin_token", res.token)
      if (res.admin_id) localStorage.setItem("admin_id", res.admin_id)
      if (res.login_type || res.user?.login_type) {
        localStorage.setItem("admin_type", res.login_type || res.user.login_type)
      }

      if (remember.value) {
        localStorage.setItem("rememberMe", "true")
      } else {
        localStorage.removeItem("rememberMe")
      }

      router.push("/")
    } else {
      error.value = res.message || "Invalid username or password."
    }

  } catch (err) {
    console.error(err)
    error.value = "Server error. Please try again."
  }
}
</script>

<style scoped>
/* ── Google Font (Inter) ── */
@import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap');

.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: radial-gradient(ellipse at 50% 0%, #eef5fa 0%, #d9e2ec 100%);
  padding: 1.5rem;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 2rem 2rem 1.8rem;
  border-radius: 32px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(16px) saturate(180%);
  -webkit-backdrop-filter: blur(16px) saturate(180%);
  box-shadow:
    0 20px 60px -12px rgba(0, 20, 40, 0.35),
    0 8px 24px -6px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.4);
  transition: transform 0.25s ease, box-shadow 0.3s ease;
}

.login-card:hover {
  transform: translateY(-2px);
  box-shadow:
    0 28px 72px -14px rgba(0, 20, 40, 0.4),
    0 8px 24px -6px rgba(0, 0, 0, 0.06);
}

/* ── header ── */
.card-header {
  text-align: center;
  margin-bottom: 2rem;
}

.icon-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 68px;
  height: 68px;
  background: linear-gradient(135deg, #2a5c8a, #1a3b5e);
  border-radius: 20px;
  box-shadow: 0 12px 28px -8px rgba(26, 59, 94, 0.4);
  margin-bottom: 1rem;
}

.icon-wrapper i {
  font-size: 34px;
  color: white;
  filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
}

.card-header h2 {
  font-size: 1.6rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #0b1e2e;
  margin-bottom: 0.1rem;
}

.card-header .subtitle {
  font-size: 0.9rem;
  font-weight: 500;
  color: #4a657f;
  letter-spacing: 0.02em;
  margin-top: 0.1rem;
}

/* ── form ── */
.form-group {
  margin-bottom: 1.4rem;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: #1f3a57;
  letter-spacing: 0.01em;
  margin-bottom: 0.4rem;
}

.form-group label i {
  font-size: 0.8rem;
  color: #2a5c8a;
  width: 1.1rem;
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  background: white;
  border-radius: 16px;
  border: 1.5px solid #e2eaf2;
  transition: border 0.2s ease, box-shadow 0.2s ease;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
}

.input-wrapper:focus-within {
  border-color: #2a5c8a;
  box-shadow: 0 0 0 4px rgba(42, 92, 138, 0.15), inset 0 2px 4px rgba(0,0,0,0.02);
}

.input-wrapper .input-icon {
  position: absolute;
  left: 14px;
  font-size: 0.95rem;
  color: #8aa3bc;
  pointer-events: none;
  transition: color 0.2s;
}

.input-wrapper:focus-within .input-icon {
  color: #2a5c8a;
}

.input-wrapper1 {
  position: relative;
  display: flex;
  align-items: center;
  background: white;
  border-radius: 16px;
  border: 1.5px solid #e2eaf2;
  transition: border 0.2s ease, box-shadow 0.2s ease;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
}
.input-wrapper1 input {
  width: 10%;
  /* padding: 0.9rem 2.8rem 0.9rem 2.8rem; */
  border: none;
  background: transparent;
  font-size: 0.95rem;
  font-weight: 500;
  color: #0b1e2e;
  outline: none;
  font-family: 'Inter', sans-serif;
}

.input-wrapper input {
  width: 100%;
  padding: 0.9rem 2.8rem 0.9rem 2.8rem;
  border: none;
  background: transparent;
  font-size: 0.95rem;
  font-weight: 500;
  color: #0b1e2e;
  outline: none;
  font-family: 'Inter', sans-serif;
}
.input-wrapper input::placeholder {
  color: #a5bccd;
  font-weight: 400;
  font-size: 0.9rem;
}

.toggle-password {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: #8aa3bc;
  font-size: 1rem;
  cursor: pointer;
  padding: 0.4rem;
  border-radius: 40px;
  transition: color 0.2s, background 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toggle-password:hover {
  color: #1f3a57;
  background: rgba(0,0,0,0.04);
}

/* ── options row ── */
.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 0.2rem 0 1.6rem 0;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
  font-weight: 500;
  color: #2a4a6a;
  cursor: pointer;
}

.remember-me input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #2a5c8a;
  border-radius: 4px;
  cursor: pointer;
}

.forgot-link {
  font-size: 0.85rem;
  font-weight: 500;
  color: #2a5c8a;
  text-decoration: none;
  transition: color 0.2s;
}

.forgot-link:hover {
  color: #1a3b5e;
  text-decoration: underline;
}

/* ── login button ── */
.login-btn {
  width: 100%;
  padding: 0.95rem;
  background: linear-gradient(135deg, #1f3a57, #2a5c8a);
  border: none;
  border-radius: 40px;
  color: white;
  font-size: 1rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  cursor: pointer;
  transition: all 0.25s ease;
  box-shadow: 0 8px 24px -6px rgba(42, 92, 138, 0.4);
  letter-spacing: 0.01em;
}

.login-btn i {
  font-size: 1rem;
  transition: transform 0.25s ease;
}

.login-btn:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.01);
  box-shadow: 0 14px 32px -8px rgba(42, 92, 138, 0.5);
  background: linear-gradient(135deg, #1a3b5e, #2a5c8a);
}

.login-btn:hover:not(:disabled) i {
  transform: translateX(4px);
}

.login-btn:active:not(:disabled) {
  transform: scale(0.97);
  box-shadow: 0 4px 12px -4px rgba(42, 92, 138, 0.4);
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.login-btn.secondary {
  background: #f0f4f8;
  color: #1f3a57;
  box-shadow: none;
}

.login-btn.secondary:hover:not(:disabled) {
  background: #e2eaf2;
  transform: translateY(-2px);
}

/* ── error message ── */
.error {
  margin-top: 1.2rem;
  padding: 0.7rem 1rem;
  background: #fef2f2;
  color: #b91c1c;
  border-radius: 14px;
  font-size: 0.9rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  border-left: 4px solid #b91c1c;
  animation: shake 0.3s ease;
}

.error i {
  font-size: 1.1rem;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-6px); }
  75% { transform: translateX(6px); }
}

/* ── card footer ── */
.card-footer {
  margin-top: 1.8rem;
  text-align: center;
  font-size: 0.7rem;
  font-weight: 500;
  color: #7b96af;
  letter-spacing: 0.04em;
  border-top: 1px solid rgba(0,0,0,0.04);
  padding-top: 1.2rem;
}

.card-footer p {
  opacity: 0.7;
}

/* ── responsive touch ── */
@media (max-width: 480px) {
  .login-card {
    padding: 1.5rem 1.2rem 1.5rem;
    border-radius: 24px;
  }
  .card-header h2 {
    font-size: 1.4rem;
  }
  .input-wrapper input {
    padding: 0.8rem 2.6rem 0.8rem 2.6rem;
    font-size: 0.9rem;
  }
}

/* ── Forgot Password Inline Styles ── */
.forgot-password-form {
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.back-to-login {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: #2a5c8a;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  margin-bottom: 1.5rem;
  transition: color 0.2s;
  padding: 0.3rem 0;
}

.back-to-login:hover {
  color: #1a3b5e;
}

.back-to-login i {
  font-size: 0.8rem;
}

.forgot-header {
  text-align: center;
  margin-bottom: 2rem;
}

.forgot-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #2a5c8a, #1a3b5e);
  border-radius: 18px;
  margin-bottom: 1rem;
  box-shadow: 0 8px 24px -8px rgba(26, 59, 94, 0.3);
}

.forgot-icon i {
  font-size: 28px;
  color: white;
}

.forgot-icon.success {
  background: linear-gradient(135deg, #059669, #047857);
}

.forgot-icon.success i {
  color: white;
}

.forgot-header h3 {
  font-size: 1.5rem;
  font-weight: 700;
  color: #0b1e2e;
  margin-top: 0;
  margin-bottom: 0.2rem;
}

.forgot-subtitle {
  font-size: 0.9rem;
  color: #4a657f;
  font-weight: 500;
}

.forgot-subtitle strong {
  color: #0b1e2e;
}

.otp-actions {
  display: flex;
  gap: 0.8rem;
  margin-top: 0.5rem;
}

.otp-actions .login-btn {
  flex: 1;
}

.resend-link {
  background: none;
  border: none;
  color: #2a5c8a;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  margin-top: 1rem;
  padding: 0.4rem;
  transition: color 0.2s;
  font-family: 'Inter', sans-serif;
  width: 100%;
  text-align: center;
}
.otp-container {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin: 25px 0;
}

.otp-input {
  width: 58px;
  height: 64px;
  border: 2px solid #dbe6f3;
  border-radius: 18px;
  text-align: center;
  font-size: 28px;
  font-weight: 700;
  color: #1f3a57;
  background: #fff;
  transition: all .25s ease;
  box-shadow: 0 8px 20px rgba(0,0,0,.05);
  outline: none;
}

.otp-input:focus {
  border-color: #2a5c8a;
  box-shadow:
      0 0 0 5px rgba(42,92,138,.15),
      0 12px 30px rgba(42,92,138,.18);
  transform: translateY(-2px) scale(1.05);
}

.otp-input:hover {
  border-color: #8cb7df;
}

@media (max-width:480px){
  .otp-input{
      width:48px;
      height:54px;
      font-size:24px;
  }

  .otp-container{
      gap:8px;
  }
}
.resend-link:hover:not(:disabled) {
  color: #1a3b5e;
  text-decoration: underline;
}

.resend-link:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.success-message {
  margin-top: 1.2rem;
  padding: 0.7rem 1rem;
  background: #ecfdf5;
  color: #065f46;
  border-radius: 14px;
  font-size: 0.9rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  border-left: 4px solid #059669;
  animation: slideDown 0.3s ease;
}

.success-message i {
  font-size: 1.1rem;
  color: #059669;
}

.bus-login-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 0.55rem;
  color: #2563eb;
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
}

.bus-login-link:hover {
  text-decoration: underline;
}
</style>
