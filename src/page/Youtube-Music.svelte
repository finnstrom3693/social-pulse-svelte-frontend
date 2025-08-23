<!-- src/page/Youtube-Music.svelte -->
<script>
let featured = {
title: "Nobodys Hero",
artist: "finnstrom-t3e",
videoId: "jtvJ_aF7MQ4"
};

let musicPosts = [
{
    id: 1,
    title: "Critical Strike EX",
    artist: "finnstrom-t3e",
    videoId: "fOrTgP98Cn4"
},
{
    id: 2,
    title: "Cyber Rise",
    artist: "finnstrom-t3e",
    videoId: "Uo1FgZxf46E"
},
{
    id: 3,
    title: "Nobodys Hero",
    artist: "finnstrom-t3e",
    videoId: "jtvJ_aF7MQ4"
}
];

function setFeatured(video) {
featured = video;
}
</script>

<style>
.page {
max-width: 800px;
margin: auto;
padding: 1rem;
font-family: sans-serif;
}

.featured {
text-align: center;
margin-bottom: 2rem;
}

.featured img {
width: 100%;
border-radius: 12px;
}

.posts {
display: grid;
gap: 1rem;
}

.post {
display: flex;
align-items: center;
cursor: pointer;
padding: 0.5rem;
border-radius: 8px;
transition: background 0.2s;
}

.post:hover {
background: #f0f0f0;
}

.post-thumbnail {
width: 80px;
height: 60px;
object-fit: cover;
border-radius: 6px;
margin-right: 1rem;
}

.video-title {
font-weight: bold;
}

iframe {
border: none;
width: 100%;
height: 400px;
border-radius: 12px;
margin-top: 1rem;
}
</style>

<div class="page">
<div class="featured">
<h2>🎵 Now Playing</h2>
<h3>{featured.title}</h3>
<p>{featured.artist}</p>
<iframe
    src={`https://www.youtube.com/embed/${featured.videoId}?autoplay=1`}
    allow="autoplay; encrypted-media"
    allowfullscreen
></iframe>
</div>

<h3>🎧 More Music</h3>
<div class="posts">
{#each musicPosts as post}
    <div class="post" on:click={() => setFeatured({ 
    title: post.title, 
    artist: post.artist, 
    thumbnail: `https://i.ytimg.com/vi/${post.videoId}/hqdefault.jpg`, 
    videoId: post.videoId 
    })}>
    <img
        class="post-thumbnail"
        src={`https://i.ytimg.com/vi/${post.videoId}/mqdefault.jpg`}
        alt={post.title}
    />
    <div>
        <div class="video-title">{post.title}</div>
        <div class="video-artist">{post.artist}</div>
    </div>
    </div>
{/each}
</div>
</div>
