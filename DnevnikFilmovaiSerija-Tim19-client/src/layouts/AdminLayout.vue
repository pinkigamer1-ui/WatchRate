<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated style="background-color: #1a1a2e">
      <q-toolbar>
        <q-btn
          flat dense round
          icon="menu"
          aria-label="Menu"
          @click="leftDrawerOpen = !leftDrawerOpen"
        />
        <q-toolbar-title>
          WatchRate Admin
        </q-toolbar-title>
       
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      style="background-color: #16213e"
    >
      <q-list dark>
        <q-item-label header style="color: #e0e0e0">Admin panel</q-item-label>

        <q-item clickable to="/AdminUsers" active-class="admin-active">
          <q-item-section avatar>
            <q-icon name="group" color="orange" />
          </q-item-section>
          <q-item-section>
            <q-item-label style="color: #e0e0e0">Korisnici</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/AdminMovies" active-class="admin-active">
          <q-item-section avatar>
            <q-icon name="movie" color="orange" />
          </q-item-section>
          <q-item-section>
            <q-item-label style="color: #e0e0e0">Filmovi</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/AdminSeries" active-class="admin-active">
          <q-item-section avatar>
            <q-icon name="live_tv" color="orange" />
          </q-item-section>
          <q-item-section>
            <q-item-label style="color: #e0e0e0">Serije</q-item-label>
          </q-item-section>
        </q-item>

        <q-item clickable to="/AdminStats" active-class="admin-active">
          <q-item-section avatar>
            <q-icon name="bar_chart" color="orange" />
          </q-item-section>
          <q-item-section>
            <q-item-label style="color: #e0e0e0">Statistika</q-item-label>
          </q-item-section>
        </q-item>

        <q-separator dark class="q-my-sm" />

        <q-item clickable @click="home">
          <q-item-section avatar>
            <q-icon name="home" color="grey-4" />
          </q-item-section>
          <q-item-section>
            <q-item-label style="color: #e0e0e0">Home</q-item-label>
          </q-item-section>
        </q-item>

        <q-separator dark class="q-my-sm" />

        <q-item clickable @click="logout">
          <q-item-section avatar>
            <q-icon name="logout" color="red-4" />
          </q-item-section>
          <q-item-section>
            <q-item-label style="color: #e74c3c">Odjava</q-item-label>
          </q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from 'boot/DigitalniDnevnikSetup'

export default {
  name: 'AdminLayout',
  setup () {
    const leftDrawerOpen = ref(false)
    const router = useRouter()

    const logout = () => {
      auth.signOut().then(() => {
        router.push('/Login')
      })
    }

    const home = () => {
      router.push('/')
    }

    return {
      leftDrawerOpen,
      logout,
      home
    }
  }
}
</script>

<style>
.admin-active {
  background-color: rgba(255, 165, 0, 0.15) !important;
  border-left: 3px solid orange;
}
</style>
