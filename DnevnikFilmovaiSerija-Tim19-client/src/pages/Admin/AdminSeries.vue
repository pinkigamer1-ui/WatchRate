<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-md" style="color: #1a1a2e">
      <q-icon name="live_tv" class="q-mr-sm" color="orange" />
      Serije po ocjenama
    </div>

    <q-table
      :rows="serije"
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

      <template v-slot:body-cell-akcije="props">
        <q-td :props="props">
          <q-btn flat round icon="delete" color="red" @click="potvrdiiBrisanje(props.row)">
            <q-tooltip>Obriši seriju</q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <template v-slot:no-data>
        <div class="full-width text-center q-pa-md text-grey">
          Nema serija
        </div>
      </template>
    </q-table>

    <q-dialog v-model="dialogOtvoren">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">Potvrda brisanja</div>
        </q-card-section>
        <q-card-section>
          Jesi li siguran da želiš obrisati seriju
          <strong>{{ odabranaSerija?.naslov }}</strong>?
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Odustani" v-close-popup />
          <q-btn flat label="Obriši" color="red" @click="obrisiSeriju" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script>
import { ref, onMounted } from 'vue'
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore'
import { db } from 'boot/DigitalniDnevnikSetup'
import { useQuasar } from 'quasar'

export default {
  name: 'AdminSeries',
  setup () {
    const $q = useQuasar()
    const serije = ref([])
    const loading = ref(false)
    const dialogOtvoren = ref(false)
    const odabranaSerija = ref(null)

    const columns = [
      { name: 'naslov', label: 'Naslov', field: 'naslov', align: 'left', sortable: true },
      { name: 'ocjena', label: 'Ocjena', field: 'ocjena', align: 'left', sortable: true },
      { name: 'recenzija', label: 'Recenzija', field: 'recenzija', align: 'left' },
      { name: 'uneseno', label: 'Datum unosa', field: 'uneseno', align: 'left', sortable: true },
      { name: 'akcije', label: 'Akcije', field: 'akcije', align: 'center' }
    ]

    const dohvatiSerije = async () => {
      loading.value = true
      try {
        const snapshot = await getDocs(collection(db, 'entries'))
        const svi = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
        serije.value = svi
          .filter(e => {
            const vrsta = e.vrsta
            if (typeof vrsta === 'string') return vrsta === 'serija'
            if (typeof vrsta === 'object') return vrsta?.value === 'serija'
            return false
          })
          .sort((a, b) => b.ocjena - a.ocjena)
      } catch (error) {
        console.error('Greška:', error)
        $q.notify({ type: 'negative', message: 'Greška pri učitavanju serija' })
      } finally {
        loading.value = false
      }
    }

    const potvrdiiBrisanje = (serija) => {
      odabranaSerija.value = serija
      dialogOtvoren.value = true
    }

    const obrisiSeriju = async () => {
      try {
        await deleteDoc(doc(db, 'entries', odabranaSerija.value.id))
        serije.value = serije.value.filter(s => s.id !== odabranaSerija.value.id)
        dialogOtvoren.value = false
        $q.notify({ type: 'positive', message: 'Serija uspješno obrisana' })
      } catch (error) {
        console.error('Greška pri brisanju:', error)
        $q.notify({ type: 'negative', message: 'Greška pri brisanju serije' })
      }
    }

    const formatDate = (timestamp) => {
      if (!timestamp) return '-'
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
      return date.toLocaleDateString('hr-HR', {
        day: '2-digit', month: '2-digit', year: 'numeric'
      })
    }

    onMounted(dohvatiSerije)

    return { serije, columns, loading, dialogOtvoren, odabranaSerija, potvrdiiBrisanje, obrisiSeriju, formatDate }
  }
}
</script>
