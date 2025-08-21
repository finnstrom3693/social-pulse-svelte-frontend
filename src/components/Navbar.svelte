<script>
  import { auth } from '../stores/auth.js';
  import { onMount } from 'svelte';
  import { link } from 'svelte-spa-router';

  let isAuthenticated = false;
  let username = '';

  // Subscribe to store reactively
  $: {
    $auth; // triggers reactive update
    isAuthenticated = $auth.isAuthenticated;
    username = $auth.user?.username || '';
  }

  onMount(() => {
    auth.init(); // Initialize auth state from localStorage
  });

  async function logout() {
    try {
      await auth.logout();
      location.href = '#/login';
    } catch (error) {
      console.error("Logout error:", error);
      location.href = '#/login';
    }
  }
</script>

<nav class="navbar navbar-expand-lg navbar-light bg-light">
  <div class="container-fluid">
    <a class="navbar-brand" href="/" use:link >Social Pulse</a>
    <button
      class="navbar-toggler"
      type="button"
      data-bs-toggle="collapse"
      data-bs-target="#navbarNav"
      aria-controls="navbarNav"
      aria-expanded="false"
      aria-label="Toggle navigation"
    >
      <span class="navbar-toggler-icon"></span>
    </button>

    <div class="collapse navbar-collapse" id="navbarNav">
      <ul class="navbar-nav ms-auto">
        <!-- Guest Menu -->
        {#if !isAuthenticated}
        <span id="guest-menu" style="display: flex; gap: 10px;" class="d-flex">
          <li class="nav-item">
            <a class="nav-link" href="/" use:link >Home</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="/login" use:link >Login</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="/register" use:link >Register</a>
          </li>
        </span>
        {/if}

        <!-- User Menu -->
        {#if isAuthenticated}
        <span id="user-menu" style="display: flex; gap: 10px;" class="d-flex align-items-center">
          <li class="nav-item">
            <a class="nav-link" href="/explore" use:link >Explore</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="/profile" use:link >Profile</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="/messages" use:link >Messages</a>
          </li>
          <li class="nav-item">
            <a class="nav-link" href="/youtube-music" use:link >Youtube Music</a>
          </li>
          <li class="nav-item">
            <button class="btn btn-outline-danger btn-sm ms-2" on:click={logout}>Logout</button>
          </li>
        </span>
        {/if}
      </ul>
    </div>
  </div>
</nav>