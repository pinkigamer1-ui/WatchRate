<template>
  <q-layout view="hHh lpR fFf">

    <q-header elevated style="background-color: #1a1a2e">
      <q-toolbar>
        <q-toolbar-title style="color: #e0e0e0">
          Digitalni dnevnik filmova i serija
        </q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>

  </q-layout>
</template>

<script>
export default {
  name: 'LoginPageLayout'
}
</script>

<style>
q-page-container { background-color: #0f1724; }
</style>
