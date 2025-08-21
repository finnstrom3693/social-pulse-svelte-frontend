<!-- src/page/Messages.svelte -->
<script>
  import { onMount } from "svelte";
  import { auth, api } from "../stores/auth";
  import { get } from "svelte/store";

  let messages = [];
  let newMessage = "";
  let receiverId = ""; // enter target user ID
  let receiverUsername = ""; // Store receiver username
  let loading = false;
  let error = "";
  let messagesContainer;

  const currentUser = get(auth).user;

  async function fetchConversation() {
    if (!receiverId) return;
    loading = true;
    error = "";
    receiverUsername = ""; // Reset receiver username
    try {
      messages = await api.request(`/messages/${receiverId}`);
      // Set receiver username from the first message if available
      if (messages.length > 0) {
        const firstMessage = messages[0];
        receiverUsername = firstMessage.sender_id === currentUser.id 
          ? firstMessage.receiver_username 
          : firstMessage.sender_username;
      } else {
        // If no messages, fetch user info
        try {
          const userInfo = await api.request(`/users/${receiverId}`);
          receiverUsername = userInfo.username;
        } catch (err) {
          receiverUsername = `User ${receiverId}`;
        }
      }
      scrollToBottom();
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }

  async function sendMessage() {
    if (!newMessage.trim() || !receiverId) return;
    try {
      const msg = await api.request(`/messages/`, {
        method: "POST",
        body: { receiver_id: Number(receiverId), content: newMessage }
      });
      messages = [...messages, msg];
      newMessage = "";
      scrollToBottom();
    } catch (err) {
      error = err.message;
    }
  }

  function scrollToBottom() {
    setTimeout(() => {
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
    }, 100);
  }

  onMount(() => {
    // Optionally auto-load if receiver is pre-filled
    if (receiverId) {
      fetchConversation();
    }
  });
</script>

<div class="container-fluid py-4">
  <div class="row justify-content-center">
    <div class="col-12 col-md-8 col-lg-6">
      
      <!-- Header -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-primary text-white">
          <h4 class="mb-0 d-flex align-items-center">
            <i class="bi bi-chat-dots me-2"></i>
            {#if receiverUsername}
              Chat with {receiverUsername}
            {:else}
              Messages
            {/if}
          </h4>
        </div>
        
        <!-- Select conversation user -->
        <div class="card-body">
          <div class="input-group">
            <span class="input-group-text">
              <i class="bi bi-person"></i>
            </span>
            <input
              type="number"
              class="form-control"
              bind:value={receiverId}
              placeholder="Enter receiver user ID"
            />
            <button 
              class="btn btn-outline-primary" 
              on:click={fetchConversation}
              disabled={!receiverId || loading}
            >
              {#if loading}
                <span class="spinner-border spinner-border-sm me-1"></span>
              {:else}
                <i class="bi bi-search me-1"></i>
              {/if}
              Load Chat
            </button>
          </div>
        </div>
      </div>

      {#if error}
        <div class="alert alert-danger d-flex align-items-center" role="alert">
          <i class="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
      {/if}

      <!-- Messages Container -->
      <div class="card shadow-sm mb-3">
        <div class="messages-container" bind:this={messagesContainer}>
          {#if loading}
            <div class="text-center py-5">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="mt-2 text-muted">Loading messages...</p>
            </div>
          {:else if messages.length > 0}
            <div class="messages-list p-3">
              {#each messages as msg, index}
                <div class="message-wrapper mb-3">
                  {#if msg.sender_id === currentUser.id}
                    <!-- Current user message (right side) -->
                    <div class="d-flex justify-content-end">
                      <div class="message-bubble user-message">
                        <div class="message-header">
                          <small class="sender-name">You</small>
                        </div>
                        <div class="message-content">{msg.content}</div>
                        <div class="message-time">
                          <i class="bi bi-check2-all text-success me-1"></i>
                          {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </div>
                    </div>
                  {:else}
                    <!-- Receiver message (left side) -->
                    <div class="d-flex justify-content-start">
                      <div class="message-bubble receiver-message">
                        <div class="message-header">
                          <small class="sender-name">{msg.sender_username}</small>
                        </div>
                        <div class="message-content">{msg.content}</div>
                        <div class="message-time">
                          {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                      </div>
                    </div>
                  {/if}
                </div>
              {/each}
            </div>
          {:else if receiverId}
            <div class="empty-state text-center py-5">
              <i class="bi bi-chat-square-text text-muted" style="font-size: 3rem;"></i>
              <p class="text-muted mt-3 mb-0">No messages yet</p>
              <small class="text-muted">Start the conversation below!</small>
            </div>
          {:else}
            <div class="empty-state text-center py-5">
              <i class="bi bi-person-plus text-muted" style="font-size: 3rem;"></i>
              <p class="text-muted mt-3 mb-0">Select a user to start messaging</p>
            </div>
          {/if}
        </div>
      </div>

      <!-- Send message form -->
      {#if receiverId}
        <div class="card shadow-sm">
          <div class="card-body p-2">
            <div class="input-group">
              <input
                type="text"
                class="form-control border-0 shadow-none"
                placeholder="Type your message..."
                bind:value={newMessage}
                on:keydown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                style="resize: none;"
              />
              <button 
                class="btn btn-success px-3" 
                on:click={sendMessage}
                disabled={!newMessage.trim()}
              >
                <i class="bi bi-send-fill"></i>
              </button>
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .messages-container {
    height: 500px;
    overflow-y: auto;
    background: linear-gradient(to bottom, #f8f9fa, #ffffff);
    border-radius: 0.375rem;
  }

  .messages-list {
    min-height: 100%;
  }

  .message-wrapper {
    animation: fadeInUp 0.3s ease-out;
  }

  .message-bubble {
    max-width: 75%;
    padding: 12px 16px;
    border-radius: 18px;
    position: relative;
    word-wrap: break-word;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  .user-message {
    background: linear-gradient(135deg, #007bff, #0056b3);
    color: white;
    border-bottom-right-radius: 6px;
    margin-left: 20%;
  }

  .receiver-message {
    background: #ffffff;
    color: #333;
    border: 1px solid #e9ecef;
    border-bottom-left-radius: 6px;
    margin-right: 20%;
  }

  .message-content {
    margin-bottom: 4px;
    line-height: 1.4;
  }

  .message-header {
    margin-bottom: 6px;
  }

  .sender-name {
    font-weight: 600;
    font-size: 0.75rem;
    opacity: 0.9;
  }

  .user-message .sender-name {
    color: rgba(255, 255, 255, 0.9);
  }

  .receiver-message .sender-name {
    color: #007bff;
  }

  .message-time {
    font-size: 0.75rem;
    opacity: 0.8;
    text-align: right;
  }

  .receiver-message .message-time {
    color: #6c757d;
    text-align: left;
  }

  .empty-state {
    padding: 3rem 1rem;
  }

  .card {
    border: none;
    border-radius: 12px;
  }

  .card-header {
    border-radius: 12px 12px 0 0 !important;
    border: none;
  }

  .input-group .form-control:focus {
    border-color: #007bff;
    box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
  }

  .btn:disabled {
    cursor: not-allowed;
  }

  /* Custom scrollbar for messages container */
  .messages-container::-webkit-scrollbar {
    width: 6px;
  }

  .messages-container::-webkit-scrollbar-track {
    background: #f1f1f1;
    border-radius: 10px;
  }

  .messages-container::-webkit-scrollbar-thumb {
    background: #c1c1c1;
    border-radius: 10px;
  }

  .messages-container::-webkit-scrollbar-thumb:hover {
    background: #a8a8a8;
  }

  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  /* Responsive adjustments */
  @media (max-width: 768px) {
    .message-bubble {
      max-width: 85%;
    }
    
    .user-message {
      margin-left: 10%;
    }
    
    .receiver-message {
      margin-right: 10%;
    }
  }
</style>