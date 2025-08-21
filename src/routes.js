// src/routes.js
import Home from './page/Home.svelte';
import Login from './page/Login.svelte';
import Register from './page/Register.svelte';
import Profile from './page/Profile.svelte';
import Youtube_Music from './page/Youtube-Music.svelte';
import Messages from './page/Messages.svelte';
import Explore from './page/Explore.svelte';

const routes = {
  '/': Home,
  '/login': Login,
  '/register': Register,
  '/profile': Profile,
  '/profile/:id': Profile,
  '/youtube-music': Youtube_Music,
  '/messages': Messages,
  '/explore': Explore
};

export default routes;
