<template>
  <q-page class="q-pa-md">
    <div class="text-h5 q-mb-lg" style="color: #1a1a2e">
      <q-icon name="bar_chart" class="q-mr-sm" color="orange" />
      Statistika
    </div>

    <div v-if="loading" class="flex flex-center q-pa-xl">
      <q-spinner-dots color="orange" size="50px" />
    </div>

    <div v-else>
      
      <div class="row q-col-gutter-md q-mb-lg">
        <div class="col-12 col-sm-4">
          <q-card flat bordered>
            <q-card-section class="row items-center">
              <q-icon name="group" size="48px" color="blue" class="q-mr-md" />
              <div>
                <div class="text-h3 text-bold">{{ stat.ukupnoKorisnika }}</div>
                <div class="text-grey-7">Ukupno korisnika</div>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-4">
          <q-card flat bordered>
            <q-card-section class="row items-center">
              <q-icon name="movie" size="48px" color="purple" class="q-mr-md" />
              <div>
                <div class="text-h3 text-bold">{{ stat.ukupnoFilmova }}</div>
                <div class="text-grey-7">Ukupno filmova</div>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-4">
          <q-card flat bordered>
            <q-card-section class="row items-center">
              <q-icon name="live_tv" size="48px" color="teal" class="q-mr-md" />
              <div>
                <div class="text-h3 text-bold">{{ stat.ukupnoSerija }}</div>
                <div class="text-grey-7">Ukupno serija</div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      
      <div class="row q-col-gutter-md q-mb-lg">
        <div class="col-12 col-sm-6">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1 text-grey-7 q-mb-sm">Prosječna ocjena filmova</div>
              <div class="row items-center">
                <div class="text-h4 text-bold text-orange q-mr-sm">{{ stat.prosjecnaOcjenaFilmova }}</div>
                <div class="row">
                  <q-icon
                    v-for="n in 5"
                    :key="n"
                    :name="n <= Math.round(stat.prosjecnaOcjenaFilmova) ? 'star' : 'star_border'"
                    color="orange"
                    size="24px"
                  />
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>

        <div class="col-12 col-sm-6">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-subtitle1 text-grey-7 q-mb-sm">Prosječna ocjena serija</div>
              <div class="row items-center">
                <div class="text-h4 text-bold text-teal q-mr-sm">{{ stat.prosjecnaOcjenaSerija }}</div>
                <div class="row">
                  <q-icon
                    v-for="n in 5"
                    :key="n"
                    :name="n <= Math.round(stat.prosjecnaOcjenaSerija) ? 'star' : 'star_border'"
                    color="teal"
                    size="24px"
                  />
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </div>

      
      <div class="row q-col-gutter-md">
        <div class="col-12 col-sm-6">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6 q-mb-md">
                <q-icon name="emoji_events" color="orange" class="q-mr-xs" />
                Top 3 filma
              </div>
              <q-list separator>
                <q-item v-for="(film, index) in stat.top3Filmova" :key="film.id">
                  <q-item-section avatar>
                    <q-avatar
                      :color="index === 0 ? 'amber' : index === 1 ? 'grey-5' : 'brown-4'"
                      text-color="white"
                      size="32px"
                    >
                      {{ index + 1 }}
                    </q-avatar>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{ film.naslov }}</q-item-label>
                    <q-item-label caption>{{ film.recenzija }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <div class="row items-center">
                      <q-icon name="star" color="orange" size="16px" />
                      <span class="q-ml-xs text-bold">{{ film.ocjena }}</span>
                    </div>
                  </q-item-section>
                </q-item>
                <q-item v-if="stat.top3Filmova.length === 0">
                  <q-item-section class="text-grey">Nema podataka</q-item-section>
                </q-item>
              </q-list>
            </q-card-section>
          </q-card>
        </div>

        
        <div class="col-12 col-sm-6">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6 q-mb-md">
                <q-icon name="emoji_events" color="teal" class="q-mr-xs" />
                Top 3 serije
              </div>
              <q-list separator>
                <q-item v-for="(serija, index) in stat.top3Serija" :key="serija.id">
                  <q-item-section avatar>
                    <q-avatar
                      :color="index === 0 ? 'amber' : index === 1 ? 'grey-5' : 'brown-4'"
                      text-color="white"
                      size="32px"
                    >
                      {{ index + 1 }}
                    </q-avatar>
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>{{ serija.naslov }}</q-item-label>
                    <q-item-label caption>{{ serija.recenzija }}</q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <div class="row items-center">
                      <q-icon name="star" color="teal" size="16px" />
                      <span class="q-ml-xs text-bold">{{ serija.ocjena }}</span>
                    </div>
                  </q-item-section>
                </q-item>
                <q-item v-if="stat.top3Serija.length === 0">
                  <q-item-section class="text-grey">Nema podataka</q-item-section>
                </q-item>
              </q-list>
            </q-card-section>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
import { ref, onMounted } from 'vue'
import { collection, getDocs } from 'firebase/firestore'
import { db } from 'boot/DigitalniDnevnikSetup'

export default {
  name: 'AdminStats',
  setup () {
    const loading = ref(true)
    const stat = ref({
      ukupnoKorisnika: 0,
      ukupnoFilmova: 0,
      ukupnoSerija: 0,
      prosjecnaOcjenaFilmova: 0,
      prosjecnaOcjenaSerija: 0,
      top3Filmova: [],
      top3Serija: []
    })

    const dohvatiStatistiku = async () => {
  loading.value = true
  try {
    const korisnici = await getDocs(collection(db, 'Korisnici'))
    stat.value.ukupnoKorisnika = korisnici.size

    const snapshot = await getDocs(collection(db, 'entries'))
    const svi = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))

    const getVrsta = (e) => {
      if (typeof e.vrsta === 'string') return e.vrsta
      if (typeof e.vrsta === 'object') return e.vrsta?.value
      return ''
    }

    const sviFilmovi = svi.filter(e => getVrsta(e) === 'film')
    stat.value.ukupnoFilmova = sviFilmovi.length

    if (sviFilmovi.length > 0) {
      const sum = sviFilmovi.reduce((acc, f) => acc + (f.ocjena || 0), 0)
      stat.value.prosjecnaOcjenaFilmova = (sum / sviFilmovi.length).toFixed(1)
      stat.value.top3Filmova = [...sviFilmovi]
        .sort((a, b) => b.ocjena - a.ocjena)
        .slice(0, 3)
    }

    const sveSerije = svi.filter(e => getVrsta(e) === 'serija')
    stat.value.ukupnoSerija = sveSerije.length

    if (sveSerije.length > 0) {
      const sum = sveSerije.reduce((acc, s) => acc + (s.ocjena || 0), 0)
      stat.value.prosjecnaOcjenaSerija = (sum / sveSerije.length).toFixed(1)
      stat.value.top3Serija = [...sveSerije]
        .sort((a, b) => b.ocjena - a.ocjena)
        .slice(0, 3)
    }
  } catch (error) {
    console.error('Greška pri dohvaćanju statistike:', error)
  } finally {
    loading.value = false
  }
}

    onMounted(dohvatiStatistiku)

    return { stat, loading }
  }
}
</script>
