<template>
  <q-page class="q-pa-lg">

    <div class="row justify-center">
      <div class="col-12 col-md-8">

        <q-card class="q-pa-lg">

          <div class="row items-center justify-between">

  <div class="row items-center q-col-gutter-md">

    <q-avatar
      size="130px"
      color="primary"
      text-color="white"
    >
      <q-icon
        name="person"
        size="110px"
      />
    </q-avatar>

    <div>
      <div class="text-h5">Moj profil</div>

      <div class="text-subtitle1 text-grey">
        {{ userEmail }}
      </div>
    </div>

  </div>

  <q-btn
    round
    flat
    color="negative"
    icon="delete"
    @click="showDeleteDialog = true"
  />

</div>

          <q-separator class="q-my-lg" />

          <div class="text-h6 q-mb-md">
            Statistika
          </div>

          <q-list bordered>

            <q-item>
              <q-item-section>
                <q-item-label>
                  Broj zapisa u dnevniku
                </q-item-label>
              </q-item-section>

              <q-item-section side>
                {{ brojZapisa }}
              </q-item-section>
            </q-item>

            <q-item>
              <q-item-section>
                <q-item-label>
                  Prosječna ocjena
                </q-item-label>
              </q-item-section>

              <q-item-section side>
                {{ prosjecnaOcjena }}
              </q-item-section>
            </q-item>

            <q-item v-if="najdraziFilm">
              <q-item-section>
                <q-item-label>
                  Najviše vam se svidio
                </q-item-label>
              </q-item-section>

              <q-item-section side>
                {{ najdraziFilm.naslov }}
                ({{ najdraziFilm.ocjena }}/5)
              </q-item-section>
            </q-item>

          </q-list>

        </q-card>

      </div>
    </div>

    <q-dialog v-model="showDeleteDialog">
  <q-card style="min-width: 350px">

    <q-card-section class="row items-center q-col-gutter-md">

      <q-icon
        name="warning"
        color="negative"
        size="40px"
      />

      <div>
        <div class="text-h6">
          Brisanje računa
        </div>

        <div>
          Jeste li sigurni da želite obrisati svoj račun?
        </div>
      </div>

    </q-card-section>

    <q-card-actions align="right">

      <q-btn
        flat
        label="Odustani"
        v-close-popup
      />

      <q-btn
        color="negative"
        label="Obriši račun"
        @click="deleteProfile"
      />

    </q-card-actions>

  </q-card>
</q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { getAuth, deleteUser } from 'firebase/auth'

const showDeleteDialog = ref(false)

const api = axios.create({
  baseURL: 'http://localhost:3000'
})

const userEmail = ref('')
const dnevnik = ref([])

async function loadProfile () {
  const auth = getAuth()
  const user = auth.currentUser

  if (!user) {
    return
  }

  userEmail.value = user.email

  const response = await api.get('/getDnevnik', {
    params: {
      email: user.email
    }
  })

  dnevnik.value = response.data || []
}

const brojZapisa = computed(() => dnevnik.value.length)

const prosjecnaOcjena = computed(() => {
  if (!dnevnik.value.length) {
    return '0.00'
  }

  const suma = dnevnik.value.reduce(
    (sum, item) => sum + Number(item.data.ocjena || 0),
    0
  )

  return (suma / dnevnik.value.length).toFixed(2)
})

const najdraziFilm = computed(() => {
  if (!dnevnik.value.length) {
    return null
  }

  return dnevnik.value
    .map(item => item.data)
    .sort((a, b) => Number(b.ocjena) - Number(a.ocjena))[0]
})

async function deleteProfile () {
  try {
    const auth = getAuth()

    if (!auth.currentUser) {
      return
    }

    await deleteUser(auth.currentUser)

    window.location.href = '/login'
  }
  catch (error) {
    console.error(error)

    alert(
      'Radi sigurnosti Firebase traži ponovnu prijavu prije brisanja računa.'
    )
  }
}

onMounted(loadProfile)
</script>