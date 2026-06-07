import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: 'AIzaSyDMPDiTTnEFnv_RfvSmvQj65SpkGhX9-tE',
  authDomain: 'dnevnikfilmovaiserija.firebaseapp.com',
  projectId: 'dnevnikfilmovaiserija',
  storageBucket: 'dnevnikfilmovaiserija.firebasestorage.app',
  messagingSenderId: '319187161242',
  appId: '1:319187161242:web:cd08c4ef315e38fb520f23',
  measurementId: 'G-MLHMF0MHBH'
}

const firebaseApp = initializeApp(firebaseConfig)
const auth = getAuth(firebaseApp)
const db = getFirestore(firebaseApp)
const storage = getStorage(firebaseApp)

export {
  firebaseApp,
  auth,
  db,
  storage
}
