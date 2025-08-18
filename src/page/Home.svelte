<!-- src/page/Home.svelte -->
<script>
  import { onMount } from 'svelte';
  
  // Microblog-specific data
  const trendingPosts = [
    {
      id: 1,
      username: "tech_enthusiast",
      avatar: "https://via.placeholder.com/50x50/6c757d/ffffff?text=TE",
      content: "Just discovered this amazing feature in our microblog platform! The new threaded conversations make discussions so much easier to follow. #productivity #tech",
      likes: 142,
      comments: 28,
      time: "2h ago",
      tags: ["tech", "productivity"]
    },
    {
      id: 2,
      username: "travel_lover",
      avatar: "https://via.placeholder.com/50x50/6c757d/ffffff?text=TL",
      content: "Sharing my favorite travel spots from this year's adventures. What places should I add to my list for next year? ✈️🌍",
      likes: 89,
      comments: 42,
      time: "5h ago",
      tags: ["travel", "adventure"]
    },
    {
      id: 3,
      username: "food_critic",
      avatar: "https://via.placeholder.com/50x50/6c757d/ffffff?text=FC",
      content: "The new vegan restaurant downtown is a game-changer! Their mushroom burger might just convert meat lovers. Full review coming soon...",
      likes: 210,
      comments: 56,
      time: "1d ago",
      tags: ["food", "vegan"]
    }
  ];
  
  const popularTags = [
    { name: "technology", posts: 12500 },
    { name: "travel", posts: 8420 },
    { name: "food", posts: 7560 },
    { name: "photography", posts: 6890 },
    { name: "health", posts: 5430 },
    { name: "books", posts: 4320 }
  ];
  
  const features = [
    { icon: "lightning-charge", title: "Instant Publishing", description: "Share your thoughts in seconds with our streamlined posting interface" },
    { icon: "people", title: "Vibrant Community", description: "Connect with like-minded individuals across diverse interests" },
    { icon: "hashtag", title: "Tag Discovery", description: "Find content you love through our powerful tagging system" },
    { icon: "bell", title: "Custom Alerts", description: "Get notified about topics and people you care about" },
    { icon: "shield-check", title: "Safe Space", description: "Our moderation tools keep conversations respectful" },
    { icon: "phone", title: "Mobile Friendly", description: "Blog on the go with our optimized mobile experience" }
  ];
  
  const stats = [
    { number: 50000, label: "Active Bloggers" },
    { number: 1200000, label: "Daily Posts" },
    { number: 150, label: "Countries" },
    { number: 95, label: "User Satisfaction", suffix: "%" }
  ];
</script>

<svelte:head>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css" rel="stylesheet">
  <title>MicroBlog - Share Your World</title>
</svelte:head>

<!-- Hero Section - Microblog Focus -->
<section class="py-5" style="background: linear-gradient(135deg, #6a11cb 0%, #2575fc 100%);">
  <div class="container py-5 text-white text-center">
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <h1 class="display-4 fw-bold mb-4">Share Your World</h1>
        <p class="lead mb-5">Join our community of thinkers, creators, and storytellers. Express yourself in 500 characters or less.</p>
        <div class="d-flex gap-3 justify-content-center flex-wrap">
          <a href="/signup" class="btn btn-light btn-lg px-4">
            <i class="bi bi-pencil-square me-2"></i>Start Blogging
          </a>
          <a href="#trending" class="btn btn-outline-light btn-lg px-4">
            <i class="bi bi-compass me-2"></i>Explore Posts
          </a>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- Stats Section -->
<section class="py-5 bg-primary text-white">
  <div class="container">
    <div class="row text-center g-4">
      {#each stats as stat}
        <div class="col-md-3 col-6">
          <div class="p-3">
            <h2 class="display-5 fw-bold mb-2">{stat.number.toLocaleString()}{stat.suffix || ''}</h2>
            <p class="mb-0 opacity-75">{stat.label}</p>
          </div>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- Features Section -->
<section class="py-5 bg-light">
  <div class="container">
    <div class="text-center mb-5">
      <h2 class="fw-bold mb-3">Why MicroBlog?</h2>
      <p class="text-muted">Simple, powerful tools for sharing your thoughts</p>
    </div>
    
    <div class="row g-4">
      {#each features as feature}
        <div class="col-lg-4 col-md-6">
          <div class="card h-100 border-0 shadow-sm">
            <div class="card-body p-4">
              <div class="bg-primary bg-opacity-10 text-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-4"
                   style="width: 60px; height: 60px;">
                <i class={`bi bi-${feature.icon} fs-4`}></i>
              </div>
              <h4 class="fw-bold mb-3">{feature.title}</h4>
              <p class="text-muted mb-0">{feature.description}</p>
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>
</section>

<!-- CTA Section -->
<section class="py-5">
  <div class="container text-center">
    <h2 class="fw-bold mb-4">Ready to Join the Conversation?</h2>
    <p class="lead mb-5">Share your perspective with a global community of thinkers and creators.</p>
    <div class="d-flex gap-3 justify-content-center flex-wrap">
      <a href="/signup" class="btn btn-primary btn-lg px-4">
        <i class="bi bi-person-plus me-2"></i>Sign Up Free
      </a>
      <a href="/explore" class="btn btn-outline-primary btn-lg px-4">
        <i class="bi bi-compass me-2"></i>Explore Posts
      </a>
    </div>
  </div>
</section>

<style>
  .hover-lift {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }
  
  .hover-lift:hover {
    transform: translateY(-5px);
    box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
  }
  
  .card {
    transition: transform 0.2s ease;
  }
  
  .card:hover {
    transform: translateY(-3px);
  }
  
  .badge {
    font-weight: 500;
  }
</style>