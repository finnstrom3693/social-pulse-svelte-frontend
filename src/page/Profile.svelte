<script>
  import { onMount } from 'svelte';
  import { auth, api } from '../stores/auth.js';
  import { push } from 'svelte-spa-router';

  let user = null;
  let viewedUser = null;
  let posts = [];
  let isLoading = true;
  let error = '';
  let userIdInput = '';
  let currentViewedUserId = null;

  async function loadProfileData() {
    isLoading = true;
    error = '';
    try {
      const verify = await api.verifyToken();
      const username = verify.user;

      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      user = {
        username: username,
        email: stored.email || '',
      };

      // Load own posts
      posts = await api.request('/posts');
      currentViewedUserId = null;
      viewedUser = null;
    } catch (err) {
      error = err.message || 'Failed to load profile';
      auth.logout();
      push('/login');
    } finally {
      isLoading = false;
    }
  }

  async function loadOtherUserPosts(id) {
    if (!id || isNaN(id)) {
      error = 'Please enter a valid numeric user ID';
      return;
    }

    isLoading = true;
    error = '';
    posts = [];

    try {
      // Fetch user info
      viewedUser = await api.request(`/users/${id}`);
      // Fetch posts
      posts = await api.request(`/users/${id}/posts`);
      currentViewedUserId = id;
    } catch (err) {
      error = err.message || 'Failed to fetch user data or posts';
      viewedUser = null;
      posts = [];
    } finally {
      isLoading = false;
    }
  }

  function handleLogout() {
    api.logout();
    push('/login');
  }

  function resetToMyPosts() {
    loadProfileData();
    userIdInput = '';
  }

  onMount(() => {
    auth.init();
    loadProfileData();
  });
</script>

<div class="container py-5">
  <div class="row justify-content-center">
    <div class="col-md-8">

      <!-- Profile Info Card -->
      <div class="card shadow-sm mb-4">
        <div class="card-body d-flex justify-content-between align-items-center">
          <div>
            <h4 class="mb-0">
              👤 {#if currentViewedUserId !== null}
                {viewedUser?.username}
              {:else}
                {user?.username}
              {/if}
            </h4>
            <small class="text-muted">
              {#if currentViewedUserId !== null}
                {viewedUser?.email}
              {:else}
                {user?.email}
              {/if}
            </small><br />
            <small class="text-muted">
              ID: {#if currentViewedUserId !== null}
                {viewedUser?.id}
              {:else}
                (You)
              {/if}
            </small>
          </div>
          <button class="btn btn-sm btn-outline-danger" on:click={handleLogout}>
            <i class="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </div>

      <!-- User ID Search -->
      <div class="mb-4">
        <form class="d-flex gap-2" on:submit|preventDefault={() => loadOtherUserPosts(userIdInput)}>
          <input
            type="number"
            class="form-control"
            placeholder="Enter User ID"
            bind:value={userIdInput}
            min="1"
          />
          <button type="submit" class="btn btn-outline-primary">
            <i class="bi bi-search me-1"></i> Find Posts
          </button>
          {#if currentViewedUserId !== null}
            <button type="button" class="btn btn-outline-secondary" on:click={resetToMyPosts}>
              🔁 Reset
            </button>
          {/if}
        </form>
      </div>

      <!-- Posts Header -->
      <h5 class="mb-3">
        {#if currentViewedUserId !== null}
          📄 Posts by User ID: {currentViewedUserId}
        {:else}
          📝 Your Posts
        {/if}
      </h5>

      <!-- Post List or Loading -->
      {#if isLoading}
        <div class="text-center py-4">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      {:else if error}
        <div class="alert alert-danger">{error}</div>
      {:else if posts.length === 0}
        <div class="alert alert-info">No posts found.</div>
      {:else}
        <ul class="list-group">
          {#each posts as post}
            <li class="list-group-item">
              <p class="mb-1">{post.content}</p>
              <small class="text-muted">
                {new Date(post.created_at).toLocaleString()}
              </small>
            </li>
          {/each}
        </ul>
      {/if}

    </div>
  </div>
</div>
