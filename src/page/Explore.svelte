<!-- src/pages/Explore.svelte -->
<script>
    import { onMount } from 'svelte';
    import { api } from '../stores/auth.js';

    let posts = [];
    let isLoading = true;
    let error = null;
    let page = 1;
    const limit = 10;
    let hasMore = true;

    async function fetchPosts(reset = false) {
        if (reset) {
            page = 1;
            posts = [];
            hasMore = true;
        }
        if (!hasMore) return;

        isLoading = true;
        error = null;

        try {
            const skip = (page - 1) * limit;
            const response = await api.request(`/explore?skip=${skip}&limit=${limit}`);
            
            if (response.length === 0) {
                hasMore = false;
            } else {
                posts = reset ? response : [...posts, ...response];
                page++;
            }
        } catch (err) {
            console.error('Error fetching posts:', err);
            error = err.message || 'Failed to load posts';
        } finally {
            isLoading = false;
        }
    }

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    onMount(() => {
        fetchPosts(true);
    });
</script>

<div class="container mt-4">
    <!-- Header -->
    <div class="row mb-4">
        <div class="col-12">
            <div class="d-flex justify-content-between align-items-center">
                <h1 class="h3 mb-0">Explore Posts</h1>
                <button class="btn btn-outline-primary" on:click={() => fetchPosts(true)}>
                    <i class="bi bi-arrow-clockwise me-1"></i> Refresh
                </button>
            </div>
            <p class="text-muted">Discover posts from all users</p>
        </div>
    </div>

    <!-- Error -->
    {#if error}
        <div class="row mb-4">
            <div class="col-12">
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <strong>Error:</strong> {error}
                    <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
                </div>
            </div>
        </div>
    {/if}

    <!-- Posts List -->
    <div class="row">
        {#each posts as post (post.id)}
            <div class="col-12 mb-4">
                <div class="card shadow-sm">
                    <div class="card-body">
                        <!-- Author -->
                        <div class="d-flex align-items-center mb-3">
                            <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2" 
                                 style="width: 40px; height: 40px; font-size: 1rem;">
                                {post.author.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h6 class="card-title mb-0">
                                    {post.author.username} 
                                    <small class="text-muted"> (ID: {post.author.id})</small>
                                </h6>
                                <small class="text-muted">{formatDate(post.created_at)}</small>
                            </div>
                        </div>

                        <!-- Content -->
                        <p class="card-text">{post.content}</p>

                        <!-- Image (if any) -->
                        {#if post.image_url}
                            <img src={post.image_url} alt="Post image" class="img-fluid rounded mb-2" />
                        {/if}
                    </div>
                    <div class="card-footer bg-transparent">
                        <small class="text-muted">Post #{post.id}</small>
                    </div>
                </div>
            </div>
        {:else}
            {#if !isLoading}
                <div class="col-12 text-center py-5">
                    <div class="text-muted">
                        <i class="bi bi-inbox display-4 d-block mb-3"></i>
                        <h4>No posts to explore</h4>
                        <p>Be the first to create a post!</p>
                    </div>
                </div>
            {/if}
        {/each}
    </div>

    <!-- Loading / Load More -->
    <div class="row mt-4">
        <div class="col-12 text-center">
            {#if isLoading}
                <div class="d-flex justify-content-center">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Loading...</span>
                    </div>
                </div>
            {:else if hasMore && posts.length > 0}
                <button class="btn btn-primary" on:click={() => fetchPosts()}>
                    Load More
                </button>
            {/if}
        </div>
    </div>
</div>

<style>
    .card {
        transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
    }
    
    .card:hover {
        transform: translateY(-5px);
        box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
    }
    
    .card-text {
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 6;
        -webkit-box-orient: vertical;
    }
</style>
