<!-- src/page/Profile.svelte -->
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
  let newPostContent = '';
  let newPostImageUrl = '';   // <-- added
  let isSubmitting = false;
  
  // Edit post state
  let editingPostId = null;
  let editingPostContent = '';
  let editingPostImageUrl = '';  // <-- added

  async function loadProfileData() {
    isLoading = true;
    error = '';
    try {
      const verify = await api.verifyToken();
      const username = verify.user;
      const user_id = verify.id;

      const stored = JSON.parse(localStorage.getItem('user') || '{}');
      user = {
        id: user_id,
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
      viewedUser = await api.request(`/users/${id}`);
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

  async function createPost() {
    if (!newPostContent.trim() && !newPostImageUrl.trim()) return;

    isSubmitting = true;
    error = '';

    try {
      const response = await api.request('/posts/', {
        method: 'POST',
        body: { 
          content: newPostContent,
          image_url: newPostImageUrl || null
        },
      });

      posts = [response, ...posts];
      newPostContent = '';
      newPostImageUrl = '';
    } catch (err) {
      error = err.message || 'Failed to create post';
    } finally {
      isSubmitting = false;
    }
  }

  function startEdit(post) {
    editingPostId = post.id;
    editingPostContent = post.content;
    editingPostImageUrl = post.image_url || '';
  }

  function cancelEdit() {
    editingPostId = null;
    editingPostContent = '';
    editingPostImageUrl = '';
  }

  async function saveEdit() {
    if (!editingPostContent.trim() && !editingPostImageUrl.trim()) return;

    isSubmitting = true;
    error = '';

    try {
      const updatedPost = await api.request(`/posts/${editingPostId}`, {
        method: 'PUT',
        body: { 
          content: editingPostContent,
          image_url: editingPostImageUrl || null
        },
      });

      posts = posts.map(post => 
        post.id === editingPostId ? updatedPost : post
      );

      editingPostId = null;
      editingPostContent = '';
      editingPostImageUrl = '';
    } catch (err) {
      error = err.message || 'Failed to update post';
    } finally {
      isSubmitting = false;
    }
  }

  async function deletePost(postId) {
    if (!confirm('Are you sure you want to delete this post?')) return;

    isSubmitting = true;
    error = '';

    try {
      await api.request(`/posts/${postId}`, { method: 'DELETE' });
      posts = posts.filter(post => post.id !== postId);
    } catch (err) {
      error = err.message || 'Failed to delete post';
    } finally {
      isSubmitting = false;
    }
  }

  onMount(() => {
    auth.init();
    loadProfileData();
  });
</script>

<div class="container py-5">
  <div class="row justify-content-center">
    <div class="col-md-8">

      <!-- Profile Info -->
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
                {user?.id}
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

      <!-- Create Post -->
      {#if currentViewedUserId === null}
        <div class="card shadow-sm mb-4">
          <div class="card-body">
            <h5 class="mb-3">📝 Create a New Post</h5>
            <form on:submit|preventDefault={createPost}>
              <textarea
                class="form-control mb-2"
                rows="3"
                placeholder="What's on your mind?"
                bind:value={newPostContent}
              ></textarea>

              <input
                type="url"
                class="form-control mb-2"
                placeholder="Optional: Enter image URL"
                bind:value={newPostImageUrl}
              />

              <button type="submit" class="btn btn-primary" disabled={isSubmitting}>
                {#if isSubmitting}
                  <span class="spinner-border spinner-border-sm me-1"></span>
                  Posting...
                {:else}
                  ➕ Post
                {/if}
              </button>
            </form>
          </div>
        </div>
      {/if}

      <!-- Posts -->
      <h5 class="mb-3">
        {#if currentViewedUserId !== null}
          📄 Posts by User ID: {currentViewedUserId}
        {:else}
          📝 Your Posts
        {/if}
      </h5>

      {#if isLoading}
        <div class="text-center py-4">
          <div class="spinner-border text-primary"></div>
        </div>
      {:else if error}
        <div class="alert alert-danger">{error}</div>
      {:else if posts.length === 0}
        <div class="alert alert-info">No posts found.</div>
      {:else}
        <ul class="list-group">
          {#each posts as post}
            <li class="list-group-item">
              {#if editingPostId === post.id}
                <!-- Edit mode -->
                <div class="mb-2">
                  <textarea
                    class="form-control mb-2"
                    rows="3"
                    bind:value={editingPostContent}
                  ></textarea>

                  <input
                    type="url"
                    class="form-control"
                    placeholder="Optional: Enter image URL"
                    bind:value={editingPostImageUrl}
                  />
                </div>
                <div class="d-flex gap-2">
                  <button 
                    class="btn btn-sm btn-success"
                    on:click={saveEdit}
                    disabled={isSubmitting}
                  >
                    {#if isSubmitting}
                      <span class="spinner-border spinner-border-sm me-1"></span>
                      Saving...
                    {:else}
                      💾 Save
                    {/if}
                  </button>
                  <button 
                    class="btn btn-sm btn-outline-secondary"
                    on:click={cancelEdit}
                    disabled={isSubmitting}
                  >
                    ❌ Cancel
                  </button>
                </div>
              {:else}
                <!-- View mode -->
                <p class="mb-1">{post.content}</p>
                {#if post.image_url}
                  <img src={post.image_url} alt="Post image" class="img-fluid rounded mb-2" />
                {/if}
                <br>
                <small class="text-muted">
                  {new Date(post.created_at).toLocaleString()}
                </small>
                
                {#if currentViewedUserId === null}
                  <div class="mt-2 d-flex gap-2">
                    <button 
                      class="btn btn-sm btn-outline-primary"
                      on:click={() => startEdit(post)}
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      class="btn btn-sm btn-outline-danger"
                      on:click={() => deletePost(post.id)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                {/if}
              {/if}
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  </div>
</div>
