<template>
  <q-page class="q-pa-md">

    <div class="text-h5 q-mb-md">
      Ovo vam se najviše svidjelo 
    </div>

    <q-list bordered separator>

      <q-item
        v-for="item in favoriti"
        :key="item.id"
      >
        <q-item-section>
          {{ item.naslov }}
        </q-item-section>

        <q-item-section side>
          <q-btn
            flat
            round
            icon="star"
            color="warning"
            @click="toggleFavorit(item)"
          />
        </q-item-section>
      </q-item>

      <q-item v-if="favoriti.length === 0">
        <q-item-section>
          Nemate favorita.
        </q-item-section>
      </q-item>

    </q-list>

  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { getAuth } from 'firebase/auth'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const api = axios.create({ baseURL: 'http://localhost:3000' })

const favoriti = ref([])

async function loadFavoriti () {
  try {
    const auth = getAuth()
    const user = auth.currentUser

    if (!user) return

    const response = await api.get('/getFavoriti', {
      params: {
        email: user.email
      }
    })

    favoriti.value = response.data.map(item => ({
      id: item.id,
      ...item.data
    }))
  }
  catch (error) {
    console.error(error)
  }
}

async function toggleFavorit (row) {
  try {
    await api.put(`/toggleFavorit/${encodeURIComponent(row.naslov)}`, {
      favorit: false
    })

    await loadFavoriti()

    $q.notify({
      type: 'positive',
      message: 'Uklonjeno iz favorita.'
    })
  }
  catch (error) {
    console.error(error)

    $q.notify({
      type: 'negative',
      message: 'Greška.'
    })
  }
}

onMounted(loadFavoriti)
</script>