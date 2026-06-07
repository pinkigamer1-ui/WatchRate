<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated style="background-color: #1a1a2e">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
        />
        <q-toolbar-title style="color: #e0e0e0">
          WatchRate - Digitalni dnevnik filmova i serija
        </q-toolbar-title>
        <div style="color: #c0c0c0">v{{ $q.version }}</div>
      </q-toolbar>
    </q-header>

    <q-drawer
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      style="background-color: #16213e"
    >
      <q-list dark>
        <q-item clickable to="/" exact active-class="admin-active">
          <q-item-section avatar>
            <q-icon name="home" />
          </q-item-section>
          <q-item-section>
            <span style="color: #e0e0e0">Početna</span>
          </q-item-section>
        </q-item>


        <q-item clickable to="/favoriti" active-class="admin-active">
          <q-item-section avatar>
            <q-icon name="star" />
          </q-item-section>
          <q-item-section>
            <span style="color: #e0e0e0">Favoriti</span>
          </q-item-section>
        </q-item>

        <q-item clickable to="/dnevnik" active-class="admin-active">
          <q-item-section avatar>
            <q-icon name="book" />
          </q-item-section>
          <q-item-section>
            <span style="color: #e0e0e0">Moj dnevnik</span>
          </q-item-section>
        </q-item>

        <q-item clickable to="/profil" active-class="admin-active">
          <q-item-section avatar>
            <q-icon name="person" />
          </q-item-section>
          <q-item-section>
            <span style="color: #e0e0e0">Profil</span>
          </q-item-section>
        </q-item>

        <q-separator />

        <q-item clickable @click="logout">
          <q-item-section avatar>
            <q-icon name="logout" color="red" />
          </q-item-section>
          <q-item-section>
            <span style="color: #e74c3c">Odjava</span>
          </q-item-section>
        </q-item>
        <q-separator/>
        <q-item v-if="isAdmin" clickable to="/admin">
  <q-item-section avatar>
    <q-icon name="admin_panel_settings" />
  </q-item-section>

  <q-item-section>
    <span style="color: #e0e0e0">Admin panel</span>
  </q-item-section>
</q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { auth } from 'boot/DigitalniDnevnikSetup'
import { getAuth } from 'firebase/auth'
import { ADMIN_EMAILS } from 'src/config/admin'

const leftDrawerOpen = ref(false)
const router = useRouter()

function toggleLeftDrawer () {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

async function logout () {
  await auth.signOut()
  router.push('/login')
}
const isAdmin = ref(false)

onMounted(() => {
  const auth = getAuth()

  auth.onAuthStateChanged((user) => {
    if (user) {
      isAdmin.value = ADMIN_EMAILS.includes(user.email)
    }
  })
})
</script>

<style>
.admin-active {
  background-color: rgba(255, 165, 0, 0.15) !important;
  border-left: 3px solid orange;
}
</style>