<template>
  <q-page class="flex flex-center">
    <q-card style="width: 400px">
      <q-card-section>
        <div class="text-h6">
          Prijava
        </div>
      </q-card-section>
      <q-card-section>
        <q-input
          v-model="email"
          label="E-mail"
          type="email"
        />
        <q-input
          v-model="password"
          label="Lozinka"
          type="password"
          class="q-mt-md"
        />
      </q-card-section>
      <q-card-actions align="right">
        <q-btn
          color="primary"
          label="Prijava"
          @click="login"
        />
      </q-card-actions>
    </q-card>
  </q-page>
</template>

<script>
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from 'boot/DigitalniDnevnikSetup'
import { ADMIN_EMAILS } from 'src/config/admin'


export default {
  name: 'LoginIndex',
  data () {
    return {
      email: '',
      password: ''
    }
  },
  methods: {
  async login () {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      this.email,
      this.password
    )
    console.log('Prijavljeni email:', userCredential.user.email)
    console.log('Admin email:', ADMIN_EMAILS)
    console.log('Jesu li isti:', userCredential.user.email === ADMIN_EMAILS)

    if (userCredential.user.email === ADMIN_EMAILS) {
      this.$router.push('/Admin')
    } else {
      this.$router.push('/')
    }
  } catch (error) {
    alert('Neuspješna prijava!')
    console.error(error)
  }
}
  }
}
</script>
