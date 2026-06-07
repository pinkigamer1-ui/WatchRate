<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-md" style="color: #1a1a2e">
      <q-icon name="movie" class="q-mr-sm" color="orange" />
      Filmovi po ocjenama
    </div>

    <q-table
      :rows="filmovi"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      bordered
      separator="horizontal"
    >
      <template v-slot:body-cell-ocjena="props">
        <q-td :props="props">
          <div class="row items-center no-wrap">
            <q-icon
              v-for="n in 5"
              :key="n"
              :name="n <= props.row.ocjena ? 'star' : 'star_border'"
              :color="n <= props.row.ocjena ? 'orange' : 'grey-4'"
              size="18px"
            />
            <span class="q-ml-xs text-grey-7">({{ props.row.ocjena }}/5)</span>
          </div>
        </q-td>
      </template>

      <template v-slot:body-cell-uneseno="props">
        <q-td :props="props">
          {{ formatDate(props.row.uneseno) }}
        </q-td>
      </template>

      <template v-slot:no-data>
        <div class="full-width text-center q-pa-md text-grey">
          Nema filmova
        </div>
      </template>
      <template v-slot:body-cell-akcije="props">
  <q-td :props="props">
    <q-btn flat round icon="delete" color="red" @click="potvrdiiBrisanje(props.row)">
      <q-tooltip>Obriši film</q-tooltip>
    </q-btn>
  </q-td>
</template>
    </q-table>
    <q-dialog v-model="dialogOtvoren">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">Potvrda brisanja</div>
        </q-card-section>
        <q-card-section>
          Jesi li siguran da želiš obrisati film
          <strong>{{ odabraniFilm?.naslov }}</strong>?
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Odustani" v-close-popup />
          <q-btn flat label="Obriši" color="red" @click="obrisiFilm" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { ref, onMounted } from 'vue'
import { collection, getDocs } from 'firebase/firestore'
import { db } from 'boot/DigitalniDnevnikSetup'
import { useQuasar } from 'quasar'
import { doc, deleteDoc } from 'firebase/firestore'

export default {
  name: 'AdminMovies',
  setup () {
    const $q = useQuasar()
    const filmovi = ref([])
    const loading = ref(false)
    const dialogOtvoren = ref(false)
const odabraniFilm = ref(null)

    const columns = [
      { name: 'naslov', label: 'Naslov', field: 'naslov', align: 'left', sortable: true },
      { name: 'ocjena', label: 'Ocjena', field: 'ocjena', align: 'left', sortable: true },
      { name: 'recenzija', label: 'Recenzija', field: 'recenzija', align: 'left' },
      { name: 'uneseno', label: 'Datum unosa', field: 'uneseno', align: 'left', sortable: true },
      { name: 'akcije', label: 'Akcije', field: 'akcije', align: 'center' }
    ]

    const potvrdiiBrisanje = (film) => {
  odabraniFilm.value = film
  dialogOtvoren.value = true
}
const obrisiFilm = async () => {
  try {
    await deleteDoc(doc(db, 'entries', odabraniFilm.value.id))
    filmovi.value = filmovi.value.filter(f => f.id !== odabraniFilm.value.id)
    dialogOtvoren.value = false
    $q.notify({ type: 'positive', message: 'Film uspješno obrisan' })
  } catch (error) {
    console.error('Greška pri brisanju:', error)
    $q.notify({ type: 'negative', message: 'Greška pri brisanju filma' })
  }
}

    const dohvatiFilmove = async () => {
  loading.value = true
  try {
    const snapshot = await getDocs(collection(db, 'entries'))
    const svi = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
    filmovi.value = svi
      .filter(e => {
        const vrsta = e.vrsta
        if (typeof vrsta === 'string') return vrsta === 'film'
        if (typeof vrsta === 'object') return vrsta?.value === 'film'
        return false
      })
      .sort((a, b) => b.ocjena - a.ocjena)
  } catch (error) {
    console.error('Greška:', error)
    $q.notify({ type: 'negative', message: 'Greška pri učitavanju filmova' })
  } finally {
    loading.value = false
  }
}

    const formatDate = (timestamp) => {
      if (!timestamp) return '-'
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
      return date.toLocaleDateString('hr-HR', {
        day: '2-digit', month: '2-digit', year: 'numeric'
      })
    }

    onMounted(dohvatiFilmove)

    return { filmovi, columns, loading, formatDate, dialogOtvoren, odabraniFilm, potvrdiiBrisanje, obrisiFilm }
  }
}
</script>
