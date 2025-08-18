// src/routes.js
import Home from './page/Home.svelte';
import Login from './page/Login.svelte';
import Register from './page/Register.svelte';
import Profile from './page/Profile.svelte';

const routes = {
  '/': Home,
  '/login': Login,
  '/register': Register,
  '/profile': Profile
};

export default routes;
