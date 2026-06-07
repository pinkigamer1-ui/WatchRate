<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-md" style="color: #1a1a2e">
      <q-icon name="group" class="q-mr-sm" color="orange" />
      Korisnici
    </div>

    <q-table
      :rows="korisnici"
      :columns="columns"
      row-key="id"
      :loading="loading"
      flat
      bordered
      separator="horizontal"
    >
      <template v-slot:body-cell-kreiran="props">
        <q-td :props="props">
          {{ formatDate(props.row.kreiran) }}
        </q-td>
      </template>

      <template v-slot:body-cell-akcije="props">
        <q-td :props="props">
          <q-btn
            flat
            round
            icon="delete"
            color="red"
            @click="potvrdiiBrisanje(props.row)"
          >
            <q-tooltip>Obriši korisnika</q-tooltip>
          </q-btn>
        </q-td>
      </template>

      <template v-slot:no-data>
        <div class="full-width text-center q-pa-md text-grey">
          Nema korisnika
        </div>
      </template>
    </q-table>

    
    <q-dialog v-model="dialogOtvoren">
      <q-card style="min-width: 350px">
        <q-card-section>
          <div class="text-h6">Potvrda brisanja</div>
        </q-card-section>
        <q-card-section>
          Jesi li siguran da želiš obrisati korisnika
          <strong>{{ odabraniKorisnik?.username }}</strong>?
        </q-card-section>
        <q-card-actions align="right">
          <q-btn flat label="Odustani" v-close-popup />
          <q-btn
            flat
            label="Obriši"
            color="red"
            @click="obrisiKorisnika"
          />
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
  name: 'AdminUsers',
  setup () {
    const $q = useQuasar()
    const korisnici = ref([])
    const loading = ref(false)
    const dialogOtvoren = ref(false)
    const odabraniKorisnik = ref(null)

    const columns = [
      { name: 'username', label: 'Korisničko ime', field: 'username', align: 'left', sortable: true },
      { name: 'userId', label: 'User ID', field: 'userId', align: 'left' },
      { name: 'kreiran', label: 'Datum kreiranja', field: 'kreiran', align: 'left', sortable: true },
      { name: 'akcije', label: 'Akcije', field: 'akcije', align: 'center' }
    ]

    const dohvatiKorisnike = async () => {
      loading.value = true
      try {
        const snapshot = await getDocs(collection(db, 'Korisnici'))
        korisnici.value = snapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        }))
      } catch (error) {
        console.error('Greška pri dohvaćanju korisnika:', error)
        $q.notify({ type: 'negative', message: 'Greška pri učitavanju korisnika' })
      } finally {
        loading.value = false
      }
    }

    const potvrdiiBrisanje = (korisnik) => {
      odabraniKorisnik.value = korisnik
      dialogOtvoren.value = true
    }

    const obrisiKorisnika = async () => {
      try {
        await deleteDoc(doc(db, 'Korisnici', odabraniKorisnik.value.id))
        korisnici.value = korisnici.value.filter(k => k.id !== odabraniKorisnik.value.id)
        dialogOtvoren.value = false
        $q.notify({ type: 'positive', message: 'Korisnik uspješno obrisan' })
      } catch (error) {
        console.error('Greška pri brisanju:', error)
        $q.notify({ type: 'negative', message: 'Greška pri brisanju korisnika' })
      }
    }

    const formatDate = (timestamp) => {
      if (!timestamp) return '-'
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
      return date.toLocaleDateString('hr-HR', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      })
    }

    onMounted(dohvatiKorisnike)

    return {
      korisnici,
      columns,
      loading,
      dialogOtvoren,
      odabraniKorisnik,
      potvrdiiBrisanje,
      obrisiKorisnika,
      formatDate
    }
  }
}
</script>
