<!-- src/page/Register.svelte -->
<script>
  import { createEventDispatcher } from 'svelte';
  import { push } from 'svelte-spa-router';
  import { auth, api } from '../stores/auth.js';
  
  const dispatch = createEventDispatcher();
  
  let username = '';
  let email = '';
  let password = '';
  let confirmPassword = '';
  let isLoading = false;
  let errors = {};
  let showPassword = false;
  let showConfirmPassword = false;
  let apiError = '';
  let successMessage = '';
  
  // Validation functions
  function validateUsername(value) {
    if (!value) return 'Username is required';
    if (value.length < 3) return 'Username must be at least 3 characters';
    if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Username can only contain letters, numbers, and underscores';
    return null;
  }
  
  function validateEmail(value) {
    if (!value) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) return 'Please enter a valid email address';
    return null;
  }
  
  function validatePassword(value) {
    if (!value) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters';
    if (!/(?=.*[a-z])/.test(value)) return 'Password must contain at least one lowercase letter';
    if (!/(?=.*[A-Z])/.test(value)) return 'Password must contain at least one uppercase letter';
    if (!/(?=.*\d)/.test(value)) return 'Password must contain at least one number';
    return null;
  }
  
  function validateConfirmPassword(value) {
    if (!value) return 'Please confirm your password';
    if (value !== password) return 'Passwords do not match';
    return null;
  }
  
  // Real-time validation
  $: errors.username = validateUsername(username);
  $: errors.email = validateEmail(email);
  $: errors.password = validatePassword(password);
  $: errors.confirmPassword = validateConfirmPassword(confirmPassword);
  
  // Check if form is valid
  $: isFormValid = username && email && password && confirmPassword && 
    !errors.username && !errors.email && !errors.password && !errors.confirmPassword;
  
  async function handleSubmit(event) {
    event.preventDefault();
    
    if (!isFormValid) return;
    
    isLoading = true;
    apiError = '';
    successMessage = '';
    
    try {
      // Call register API
      const userData = await api.register(email, username, password);
      
      // Registration successful
      successMessage = `Welcome ${userData.username}! Account created successfully.`;
      
      // For registration, we might want to automatically log them in
      // or redirect to login page. For now, let's just redirect to login.
      
      // Dispatch success event
      dispatch('register', {
        user: userData,
        success: true
      });
      
      // Wait a moment to show success message, then redirect to login
      setTimeout(() => {
        push('/login'); // Redirect to login page to get token
      }, 1500);
      
    } catch (error) {
      console.error('Registration failed:', error);
      
      if (error.message.includes('Email already registered')) {
        errors.email = 'This email is already registered';
      } else if (error.message.includes('Username already taken')) {
        errors.username = 'This username is already taken';
      } else {
        apiError = error.message;
      }
    } finally {
      isLoading = false;
    }
  }
</script>

<div class="container-fluid bg-light min-vh-100 d-flex align-items-center">
  <div class="row w-100 justify-content-center">
    <div class="col-12 col-sm-8 col-md-6 col-lg-5 col-xl-4">
      <div class="card shadow-lg border-0">
        <div class="card-body p-5">
          <!-- Header -->
          <div class="text-center mb-4">
            <div class="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3" 
                 style="width: 60px; height: 60px;">
              <i class="bi bi-person-plus-fill text-white fs-3"></i>
            </div>
            <h1 class="h3 fw-bold text-dark mb-1">Create Account</h1>
            <p class="text-muted">Join us today and get started</p>
          </div>

          <!-- Success/Error Messages -->
          {#if successMessage}
            <div class="alert alert-success d-flex align-items-center mb-4" role="alert">
              <i class="bi bi-check-circle-fill me-2"></i>
              <div>{successMessage}</div>
            </div>
          {/if}
          
          {#if apiError}
            <div class="alert alert-danger d-flex align-items-center mb-4" role="alert">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>
              <div>{apiError}</div>
            </div>
          {/if}

          <!-- Registration Form -->
          <form on:submit={handleSubmit} novalidate>
            <!-- Username Field -->
            <div class="mb-3">
              <label for="username" class="form-label fw-medium">
                <i class="bi bi-person me-1"></i>Username
              </label>
              <input
                type="text"
                id="username"
                class="form-control form-control-lg"
                class:is-invalid={(errors.username && username) || (apiError && apiError.includes('username'))}
                class:is-valid={!errors.username && username && username.length >= 3}
                bind:value={username}
                placeholder="Enter your username"
                disabled={isLoading}
              />
              {#if errors.username && username}
                <div class="invalid-feedback">
                  <i class="bi bi-exclamation-circle me-1"></i>
                  {errors.username}
                </div>
              {/if}
            </div>

            <!-- Email Field -->
            <div class="mb-3">
              <label for="email" class="form-label fw-medium">
                <i class="bi bi-envelope me-1"></i>Email Address
              </label>
              <input
                type="email"
                id="email"
                class="form-control form-control-lg"
                class:is-invalid={(errors.email && email) || (apiError && apiError.includes('email'))}
                class:is-valid={!errors.email && email && email.includes('@')}
                bind:value={email}
                placeholder="Enter your email"
                disabled={isLoading}
              />
              {#if errors.email && email}
                <div class="invalid-feedback">
                  <i class="bi bi-exclamation-circle me-1"></i>
                  {errors.email}
                </div>
              {/if}
            </div>

            <!-- Password Field -->
            <div class="mb-3">
              <label for="password" class="form-label fw-medium">
                <i class="bi bi-lock me-1"></i>Password
              </label>
              <div class="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  class="form-control form-control-lg"
                  class:is-invalid={errors.password && password}
                  class:is-valid={!errors.password && password}
                  bind:value={password}
                  placeholder="Create a password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  on:click={() => showPassword = !showPassword}
                  disabled={isLoading}
                >
                  <i class="bi {showPassword ? 'bi-eye-slash' : 'bi-eye'}"></i>
                </button>
              </div>
              {#if errors.password && password}
                <div class="invalid-feedback d-block">
                  <i class="bi bi-exclamation-circle me-1"></i>
                  {errors.password}
                </div>
              {/if}
            </div>

            <!-- Confirm Password Field -->
            <div class="mb-4">
              <label for="confirmPassword" class="form-label fw-medium">
                <i class="bi bi-lock-fill me-1"></i>Confirm Password
              </label>
              <div class="input-group">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  class="form-control form-control-lg"
                  class:is-invalid={errors.confirmPassword && confirmPassword}
                  class:is-valid={!errors.confirmPassword && confirmPassword}
                  bind:value={confirmPassword}
                  placeholder="Confirm your password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  class="btn btn-outline-secondary"
                  on:click={() => showConfirmPassword = !showConfirmPassword}
                  disabled={isLoading}
                >
                  <i class="bi {showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}"></i>
                </button>
              </div>
              {#if errors.confirmPassword && confirmPassword}
                <div class="invalid-feedback d-block">
                  <i class="bi bi-exclamation-circle me-1"></i>
                  {errors.confirmPassword}
                </div>
              {/if}
            </div>

            <!-- Submit Button -->
            <div class="d-grid">
              <button
                type="submit"
                class="btn btn-primary btn-lg"
                disabled={!isFormValid || isLoading}
              >
                {#if isLoading}
                  <div class="spinner-border spinner-border-sm me-2" role="status">
                    <span class="visually-hidden">Loading...</span>
                  </div>
                  Creating Account...
                {:else}
                  <i class="bi bi-person-plus me-2"></i>
                  Create Account
                {/if}
              </button>
            </div>
          </form>

          <!-- Footer -->
          <div class="text-center mt-4">
            <p class="text-muted small mb-0">
              Already have an account? 
              <a href="#/login" class="text-decoration-none fw-medium">Sign in here</a>
            </p>
          </div>
        </div>
      </div>

      <!-- Additional Info -->
      <div class="text-center mt-3">
        <p class="text-muted small">
          By creating an account, you agree to our 
          <a href="#/terms" class="text-decoration-none">Terms of Service</a> and 
          <a href="#/privacy" class="text-decoration-none">Privacy Policy</a>
        </p>
      </div>
    </div>
  </div>
</div>

<!-- Add Bootstrap Icons CSS if not already included -->
<svelte:head>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
</svelte:head>

<style>
  .min-vh-100 {
    min-height: 100vh;
  }
  
  .card {
    border-radius: 1rem;
  }
  
  .form-control:focus {
    border-color: #0d6efd;
    box-shadow: 0 0 0 0.2rem rgba(13, 110, 253, 0.25);
  }
  
  .btn-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    border-radius: 0.5rem;
  }
  
  .btn-primary:hover {
    background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
    transform: translateY(-1px);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }
  
  .bg-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  }
  
  .invalid-feedback {
    font-size: 0.875rem;
  }
  
  .is-valid {
    border-color: #198754;
  }
  
  .is-invalid {
    border-color: #dc3545;
  }
  
  @media (max-width: 576px) {
    .card-body {
      padding: 2rem !important;
    }
  }
</style>