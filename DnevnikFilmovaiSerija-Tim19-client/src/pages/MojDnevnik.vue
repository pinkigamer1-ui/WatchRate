<template>
  <q-page class="q-pa-md">
    <div class="row items-start q-col-gutter-md">
      <div class="col-12 col-md-8">
        <q-card flat bordered class="bg-white q-pa-md">
          <div class="row items-center justify-between q-col-gutter-sm q-mb-md">
            <div>
              <div class="text-h6 q-mb-xs">WatchRate - upravljanje filmovima i serijama</div>
              <div class="text-subtitle2 text-grey">Dodaj, pregledaj, izmijeni i obriši stavke.</div>
            </div>
            <q-btn color="primary" label="Dodaj stavku" icon="add" @click="openCreateDialog" />
          </div>

          <div class="row q-col-gutter-md q-mb-md items-center">
            <div class="col-12 col-sm-12">
              <q-btn-toggle
                v-model="viewMode"
                :options="viewModeOptions"
                unelevated
                color="secondary"
                glossy
                toggle-color="primary"
              />
            </div>
          </div>

          <q-banner dense class="bg-grey-2 text-black q-mb-md">
            <div class="text-body2 q-mb-xs">Ukupno stavki: <strong>{{ entries.length }}</strong> | Filmova: <strong>{{ filmCount }}</strong> | Serija: <strong>{{ seriesCount }}</strong> | Prosječna ocjena: <strong>{{ averageRating }}</strong></div>
            <div class="text-caption">Podaci se učitavaju iz backend API-ja. Ako nema prikaza, provjeri da server radi na <strong>http://localhost:3000</strong>.</div>
          </q-banner>

          <div v-if="isLoading" class="row justify-center q-my-xl">
            <q-spinner color="primary" size="42px" />
          </div>

          <div v-else>
            <q-expansion-item v-if="viewMode === 'table'" label="Zajednički prikaz" expand-icon="expand_more" default-opened>
              <q-table
                :rows="tableItems"
                :columns="tableColumns"
                row-key="id"
                flat
                dense
                no-data-label="Nema podataka"
                wrap-cells
              >
                <template #body-cell-actions="props">
                  <q-td align="right">
                    <q-btn flat dense round icon="edit" color="primary" @click="openEditDialog(props.row)" />
                    <q-btn flat dense round icon="delete" color="negative" @click="openDeleteDialog(props.row)" />
                  </q-td>
                </template>
                <template #body-cell-recenzija="props">
                  <q-td>
                    <div class="text-caption q-mb-xs">{{ props.row.recenzija }}</div>
                  </q-td>
                </template>
                <template #body-cell-slikaUrl="props">
                  <q-td align="center">
                    <div v-if="props.row.slikaUrl">
                      <q-img :src="props.row.slikaUrl" style="max-width: 100px; max-height: 80px;" ratio="1" />
                    </div>
                    <div v-else class="text-caption text-grey">Nema slike</div>
                  </q-td>
                </template>
                <template #body-cell-favorit="props">
                  <q-td align="center">
                    <q-btn
                    flat
                    round
                    size="sm"
                    :icon="props.row.favorit ? 'star' : 'star_outline'"
                    :color="props.row.favorit ? 'warning' : 'grey'"
                    @click="toggleFavorit(props.row)"
                    />
                    </q-td>
                </template>
              </q-table>
            </q-expansion-item>

            <q-expansion-item v-if="viewMode === 'list'" label="Moji zapisi">
              <q-list>
                <q-item-label header>{{ filmsHeader }}</q-item-label>
                <q-item v-for="item in films" :key="item.id" clickable>
                  <q-item-section side class="q-pa-none" style="max-width: 80px;">
                    <q-img
                      v-if="item.slikaUrl"
                      :src="item.slikaUrl"
                      style="width: 72px; height: 72px; object-fit: cover;"
                      ratio="1"
                    />
                    <div v-else class="text-caption text-grey q-pa-sm" style="width: 72px; height: 72px; display: flex; align-items: center; justify-content: center;">
                      Nema slike
                    </div>
                  </q-item-section>
                  <q-item-section>
                    <div class="text-subtitle1">{{ item.naslov }}</div>
                    <div class="text-caption text-grey">Ocjena: {{ item.ocjena }} · {{ item.recenzija }}</div>
                  </q-item-section>
                  <q-item-section side>
                    <q-btn dense flat icon="edit" color="primary" @click.stop="openEditDialog(item)" />
                    <q-btn dense flat icon="delete" color="negative" @click.stop="openDeleteDialog(item)" />
                  </q-item-section>
                </q-item>
                <q-item v-if="films.length === 0">
                  <q-item-section class="text-grey">Nema filmova za prikaz.</q-item-section>
                </q-item>
              </q-list>
            </q-expansion-item>

            
          </div>
        </q-card>
      </div>

      <div class="col-12 col-md-4">
        <q-card class="bg-white q-pa-md">
          <div class="text-h6 q-mb-md">Brzi pregled</div>
          <q-separator />


          <div class="q-mt-md">
            <div class="text-subtitle2 q-mb-xs">Ukupno filmova</div>
            <div class="text-body1">{{ filmCount }}</div>
          </div>

          <div class="q-mt-md">
            <div class="text-subtitle2 q-mb-xs">Ukupno serija</div>
            <div class="text-body1">{{ seriesCount }}</div>
          </div>

          <div class="q-mt-md">
            <div class="text-subtitle2 q-mb-xs">Najbolje ocijenjeni</div>
            <div class="text-body1" v-if="topRated">{{ topRated.naslov }} ({{ topRated.ocjena }})</div>
            <div class="text-body1 text-grey" v-else>Nema podataka</div>
          </div>
        </q-card>
      </div>
    </div>

    <q-dialog v-model="showFormDialog" persistent>
      <q-card style="min-width: 350px; max-width: 520px;">
        <q-card-section>
          <div class="text-h6">{{ formMode }} stavku</div>
        </q-card-section>

        <q-card-section>
          <q-form @submit.prevent="submitForm" ref="entryFormRef">
            <q-input v-model="entryForm.naslov" label="Naslov" outlined dense required />
            <q-input
                v-model="entryForm.bilješke"
                type="textarea"
                label="Bilješke"
                outlined
                dense
                class="q-mt-md"
                autogrow
                counter
       /> 
            <q-input
              v-model="entryForm.slikaUrl"
              label="URL slike"
              type="url"
              outlined
              dense
              class="q-mt-md"
              placeholder="https://..."
            />
            <q-input
              v-model.number="entryForm.ocjena"
              type="number"
              label="Ocjena (1-5)"
              min="1"
              max="5"
              outlined
              dense
              class="q-mt-md"
              required
            />
            <q-input
              v-model="entryForm.recenzija"
              type="textarea"
              label="Recenzija"
              outlined
              dense
              class="q-mt-md"
              autogrow
              counter
            />
          </q-form>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Odustani" color="secondary" v-close-popup @click="resetForm" :disable="isSubmitting" />
          <q-btn unelevated label="Spremi" color="orange" style="color: #fff !important" @click="submitForm" :loading="isSubmitting" :disable="isSubmitting" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showDeleteDialog" persistent>
      <q-card>
        <q-card-section class="row items-center q-col-gutter-sm">
          <q-icon name="warning" color="negative" size="32px" />
          <div>
            <div class="text-h6">Potvrda brisanja</div>
            <div>Jeste li sigurni da želite izbrisati <strong>{{ deleteTarget?.naslov }}</strong>?</div>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Odustani" color="secondary" v-close-popup @click="cancelDelete" :disable="isDeleting" />
          <q-btn unelevated label="Obriši" color="negative" @click="confirmDelete" :loading="isDeleting" :disable="isDeleting" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import axios from 'axios'
import { useQuasar } from 'quasar'
import { getAuth } from 'firebase/auth'
const $q = useQuasar()
const api = axios.create({ baseURL: 'http://localhost:3000' })

const entries = ref([])
const viewMode = ref('table')
const isLoading = ref(false)
const showFormDialog = ref(false)
const showDeleteDialog = ref(false)
const entryFormRef = ref(null)
const deleteTarget = ref(null)
const editMode = ref(false)
const editEntryId = ref(null)
const editOriginalTitle = ref(null)
const isSubmitting = ref(false)
const isDeleting = ref(false)

const entryForm = ref({
  naslov: '',
  bilješke: '',
  recenzija: '',
  slikaUrl: '',
  ocjena: 3,
})

const viewModeOptions = [
  { label: 'Tablica', value: 'table' },
  { label: 'Lista', value: 'list' }
]



const tableColumns = [
  {name: 'favorit', label: '★', field: 'favorit', align: 'center'},
  { name: 'naslov', label: 'Naslov', field: 'naslov', align: 'left', sortable: true },
  { name: 'slikaUrl', label: 'Slika', field: 'slikaUrl', align: 'center' },
  { name: 'Bilješke', label: 'Bilješke', field: 'bilješke', align: 'left' },
  { name: 'ocjena', label: 'Ocjena', field: 'ocjena', align: 'left', sortable: true },
  { name: 'recenzija', label: 'Recenzija', field: 'recenzija', align: 'left' },
]

const baseItems = computed(() => entries.value.map(item => ({ id: item.id, ...item.data })))

const tableItems = computed(() => {
  let items = baseItems.value.slice()
  items.sort((a, b) => Number(b.ocjena || 0) - Number(a.ocjena || 0))

  return items
})

const films = computed(() =>
  [...tableItems.value].sort((a, b) =>
    a.naslov.localeCompare(b.naslov)
  )
)

const filmCount = computed(() => films.value.length)
const averageRating = computed(() => {
  if (!tableItems.value.length) return '0.00'
  const avg = tableItems.value.reduce((sum, item) => sum + Number(item.ocjena || 0), 0) / tableItems.value.length
  return avg.toFixed(2)
})
const topRated = computed(() => tableItems.value.slice().sort((a, b) => Number(b.ocjena || 0) - Number(a.ocjena || 0))[0] || null)
const filmsHeader = computed(() => 'Filmovi sortirani po ocjeni')
const formMode = computed(() => (editMode.value ? 'Izmijeni' : 'Dodaj'))

async function loadEntries () {
    isLoading.value = true

  try {
    const auth = getAuth()
    const user = auth.currentUser

    if (!user) {
      return
    }

    const response = await api.get('/getDnevnik', {
      params: {
        email: user.email
      }
    })

    entries.value = response.data || []
}
  catch (error) {
    console.error('Error fetching entries', error)
    const message = error?.response?.data?.error || error?.response?.data?.message || error.message || 'Nepoznata greška'
    $q.notify({ type: 'negative', message: `Greška pri dohvaćanju podataka: ${message}` })
  }
  finally {
    isLoading.value = false
  }
}

function resetForm () {
  entryForm.value = {
    naslov: '',
    bilješke: '',
    slikaUrl: '',
    ocjena: 3,
    recenzija: ''
  }
  editMode.value = false
  editEntryId.value = null
  editOriginalTitle.value = null
}

function openCreateDialog () {
  resetForm()
  showFormDialog.value = true
}

function openEditDialog (row) {
  entryForm.value = {
    naslov: row.naslov,
    bilješke: row.bilješke || '',
    slikaUrl: row.slikaUrl || '',
    ocjena: Number(row.ocjena) || 3,
    recenzija: row.recenzija || ''
  }
  editMode.value = true
  editEntryId.value = row.id
  editOriginalTitle.value = row.naslov
  showFormDialog.value = true
}

function openDeleteDialog (row) {
  deleteTarget.value = row
  showDeleteDialog.value = true
}

function cancelDelete () {
  deleteTarget.value = null
  showDeleteDialog.value = false
}

async function submitForm () {
  if (!entryForm.value.naslov || !entryForm.value.ocjena) {
    $q.notify({ type: 'warning', message: 'Ispunite naslov i ocjenu.' })
    return
  }

  isSubmitting.value = true
  try {
    if (editMode.value && editOriginalTitle.value) {
      await api.put(`/updateDnevnik/${encodeURIComponent(editOriginalTitle.value)}`, {
        naslov: entryForm.value.naslov,
        bilješke: entryForm.value.bilješke,
        slikaUrl: entryForm.value.slikaUrl,
        ocjena: entryForm.value.ocjena,
        recenzija: entryForm.value.recenzija
      })
      $q.notify({ type: 'positive', message: 'Stavka je ažurirana.' })
    }
    else {
        const auth = getAuth()
        const user = auth.currentUser

        if (!user) {
           $q.notify({
           type: 'negative',
           message: 'Niste prijavljeni.'
    })
      return
    }
      await api.post('/createDnevnik', {
        naslov: entryForm.value.naslov,
        bilješke: entryForm.value.bilješke,
        slikaUrl: entryForm.value.slikaUrl,
        ocjena: entryForm.value.ocjena,
        recenzija: entryForm.value.recenzija,
        email: user.email
    })
      $q.notify({ type: 'positive', message: 'Stavka je dodana.' })
    }
    showFormDialog.value = false
    resetForm()
    await loadEntries()
  }
  catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Greška pri spremanju stavke.' })
  }
  finally {
    isSubmitting.value = false
  }
}

async function toggleFavorit (row) {
  try {
    await api.put(`/toggleFavorit/${encodeURIComponent(row.naslov)}`, {
      favorit: !row.favorit
    })

    await loadEntries()
  }
  catch (error) {
    console.error(error)

    $q.notify({
      type: 'negative',
      message: 'Greška pri promjeni favorita.'
    })
  }
}

async function confirmDelete () {
  if (!deleteTarget.value) {
    cancelDelete()
    return
  }

  isDeleting.value = true
  try {
    await api.delete(`/deleteDnevnik/${encodeURIComponent(deleteTarget.value.naslov)}`)
    $q.notify({ type: 'positive', message: 'Stavka je obrisana.' })
    showDeleteDialog.value = false
    await loadEntries()
  }
  catch (error) {
    console.error(error)
    $q.notify({ type: 'negative', message: 'Greška pri brisanju stavke.' })
  }
  finally {
    cancelDelete()
    isDeleting.value = false
  }
}

onMounted(loadEntries)
</script>
