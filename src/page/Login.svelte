<!-- src/pages/Login.svelte -->
<script>
  import { push } from 'svelte-spa-router';
  import { auth, api } from '../stores/auth.js';
  
  let email = '';
  let password = '';
  let isLoading = false;
  let errors = {};
  let showPassword = false;
  let apiError = '';
  
  function validateEmail(value) {
    if (!value) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) return 'Please enter a valid email address';
    return null;
  }
  
  function validatePassword(value) {
    if (!value) return 'Password is required';
    if (value.length < 6) return 'Password must be at least 6 characters';
    return null;
  }
  
  $: errors.email = validateEmail(email);
  $: errors.password = validatePassword(password);
  $: isFormValid = email && password && !errors.email && !errors.password;
  
  async function handleSubmit(event) {
    event.preventDefault();
    
    if (!isFormValid) return;
    
    isLoading = true;
    apiError = '';
    
    try {
      // Call login API
      const response = await api.login(email, password);
      
      // Store token temporarily to make authenticated request
      localStorage.setItem('token', response.access_token);
      
      // Verify token and get user info
      const userInfo = await api.verifyToken();
      
      // Create user object
      const userData = {
        username: userInfo.user,
        email: email
      };
      
      // Set user in auth store
      auth.setUser(userData, response.access_token);
      
      // Redirect to profile
      push('/profile');
      
    } catch (error) {
      console.error('Login error:', error);
      apiError = error.message;
      
      // Clear token if verification failed
      if (error.message.includes('Unauthorized') || error.message.includes('verification')) {
        localStorage.removeItem('token');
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
              <i class="bi bi-person-check-fill text-white fs-3"></i>
            </div>
            <h1 class="h3 fw-bold text-dark mb-1">Welcome Back</h1>
            <p class="text-muted">Sign in to your account</p>
          </div>

          <!-- Error Message -->
          {#if apiError}
            <div class="alert alert-danger d-flex align-items-center mb-4" role="alert">
              <i class="bi bi-exclamation-triangle-fill me-2"></i>
              <div>{apiError}</div>
            </div>
          {/if}

          <!-- Login Form -->
          <form on:submit={handleSubmit} novalidate>
            <!-- Email Field -->
            <div class="mb-3">
              <label for="email" class="form-label fw-medium">
                <i class="bi bi-envelope me-1"></i>Email Address
              </label>
              <input
                type="email"
                id="email"
                class="form-control form-control-lg"
                class:is-invalid={errors.email}
                class:is-valid={!errors.email && email}
                bind:value={email}
                placeholder="Enter your email"
                disabled={isLoading}
                autocomplete="email"
              />
              {#if errors.email}
                <div class="invalid-feedback">
                  <i class="bi bi-exclamation-circle me-1"></i>
                  {errors.email}
                </div>
              {/if}
            </div>

            <!-- Password Field -->
            <div class="mb-4">
              <label for="password" class="form-label fw-medium">
                <i class="bi bi-lock me-1"></i>Password
              </label>
              <div class="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  class="form-control form-control-lg"
                  class:is-invalid={errors.password}
                  class:is-valid={!errors.password && password}
                  bind:value={password}
                  placeholder="Enter your password"
                  disabled={isLoading}
                  autocomplete="current-password"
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
              {#if errors.password}
                <div class="invalid-feedback d-block">
                  <i class="bi bi-exclamation-circle me-1"></i>
                  {errors.password}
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
                  <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Signing In...
                {:else}
                  <i class="bi bi-box-arrow-in-right me-2"></i>
                  Sign In
                {/if}
              </button>
            </div>
          </form>

          <!-- Footer -->
          <div class="text-center mt-4">
            <p class="text-muted small mb-0">
              Don't have an account? 
              <a href="#/register" class="text-decoration-none fw-medium">Create one here</a>
            </p>
          </div>
        </div>
      </div>

      <!-- Additional Info -->
      <div class="text-center mt-3">
        <p class="text-muted small">
          <a href="#/forgot-password" class="text-decoration-none">Forgot your password?</a>
        </p>
      </div>
    </div>
  </div>
</div>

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
    transition: all 0.2s ease;
  }
  
  .btn-primary:hover:not(:disabled) {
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