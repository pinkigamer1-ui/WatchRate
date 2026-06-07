const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
var admin = require("firebase-admin");
var serviceAccount = require("./dnevnikfilmovaiserija-firebase-adminsdk-fbsvc-ee67573d24.json");
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
const db = admin.firestore();
app.get('/getUser', async (req, res) => {
  try {
    const snapshot = await db.collection('Korisnici').get();
    const korisnici = snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() }));
    res.status(200).json(korisnici);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/createUser', async (req, res) => {
  try {
    const { userId, username } = req.body;
    const noviKorisnik = {
      userId,
      username,
      kreiran: admin.firestore.Timestamp.now()
    };
    const docRef = await db.collection('Korisnici').add(noviKorisnik);
    res.status(201).json({ id: docRef.id, data: noviKorisnik });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/updateUser', async (req, res) => {
  try {
    const { userId, username } = req.body;
    const snapshot = await db.collection('Korisnici')
      .where('userId', '==', userId)
      .get();
    if (snapshot.empty) {
      return res.status(404).json({ message: 'Korisnik nije pronađen' });
    }
    const doc = snapshot.docs[0];
    await db.collection('Korisnici').doc(doc.id).update({ username });
    res.status(200).json({ message: 'Korisnik ažuriran', id: doc.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.delete('/deleteUser', async (req, res) => {
  try {
    const { userId, username } = req.body;
    const snapshot = await db.collection('Korisnici')
      .where('userId', '==', userId)
      .where('username', '==', username)
      .get();
    if (snapshot.empty) {
      return res.status(404).json({ message: 'Korisnik nije pronađen' });
    }
    const doc = snapshot.docs[0];
    await db.collection('Korisnici').doc(doc.id).delete();
    res.status(200).json({ message: 'Korisnik obrisan', id: doc.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get('/getEntries', async (req, res) => {
  try {
    const snapshot = await db.collection('entries').get();
    const entries = snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() }));
    res.status(200).json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get('/getEntries/sortirano', async (req, res) => {
  try {
    const snapshot = await db.collection('entries')
      .orderBy('ocjena', 'desc')  
      .get();
    const entries = snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() }));
    res.status(200).json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get('/getEntries/filtrirano', async (req, res) => {
  try {
    const { vrsta } = req.query; 
    const snapshot = await db.collection('entries')
      .where('vrsta', '==', vrsta)
      .get();
    const entries = snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() }));
    res.status(200).json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/createEntries', async (req, res) => {
  try {
    const { naslov, ocjena, recenzija, email, vrsta } = req.body;

    if (!naslov || !vrsta || ocjena === undefined || ocjena === null) {
      return res.status(400).json({ error: 'Naslov, vrsta i ocjena su obavezni.' });
    }

    const noviEntry = {
      naslov,
      ocjena,
      recenzija,
      vrsta,
      uneseno: admin.firestore.Timestamp.now()
    };

    if (email) {
      noviEntry.email = email;
    }

    const docRef = await db.collection('entries').add(noviEntry);
    res.status(201).json({ id: docRef.id, data: noviEntry });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/updateEntries/:naslov', async (req, res) => {
  try {
    const { naslov } = req.params;
    const { naslov: noviNaslov, ocjena, recenzija, vrsta } = req.body;
    const snapshot = await db.collection('entries')
      .where('naslov', '==', naslov)
      .get();
    if (snapshot.empty) {
      return res.status(404).json({ message: 'Entry nije pronađen' });
    }
    const doc = snapshot.docs[0];
    await db.collection('entries').doc(doc.id).update({
      naslov: noviNaslov || naslov,
      ocjena,
      recenzija,
      vrsta
    });
    res.status(200).json({ message: 'Entry ažuriran', id: doc.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.delete('/deleteEntries/:naslov', async (req, res) => {
  try {
    const { naslov } = req.params;
    const snapshot = await db.collection('entries')
      .where('naslov', '==', naslov)
      .get();
    if (snapshot.empty) {
      return res.status(404).json({ message: 'Entry nije pronađen' });
    }
    const doc = snapshot.docs[0];
    await db.collection('entries').doc(doc.id).delete();
    res.status(200).json({ message: 'Entry obrisan', naslov });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get('/getDnevnik', async (req, res) => {
  try {
    const { email } = req.query;
    const snapshot = await db.collection('Dnevnik')
      .where('email', '==', email)
      .get();
    const dnevnik = snapshot.docs.map(doc => ({
      id: doc.id,
      data: doc.data()
    }));
    res.status(200).json(dnevnik);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.post('/createDnevnik', async (req, res) => {
  try {
    const {
      naslov,
      bilješke,
      slikaUrl,
      ocjena,
      recenzija,
      email
    } = req.body;
    const novi = {
      naslov,
      bilješke,
      slikaUrl: slikaUrl || '',
      ocjena,
      recenzija,
      email,
      favorit: false,
      vrijeme: admin.firestore.Timestamp.now()
    };
    const docRef = await db.collection('Dnevnik').add(novi);
    res.status(201).json({
      id: docRef.id,
      data: novi
    });
  }
  catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/updateDnevnik/:naslov', async (req, res) => {
  try {
    const { naslov } = req.params;
    const { naslov: noviNaslov, bilješke, slikaUrl, ocjena, recenzija } = req.body;
    const snapshot = await db.collection('Dnevnik')
      .where('naslov', '==', naslov)
      .get();
    if (snapshot.empty) {
      return res.status(404).json({ message: 'Entry nije pronađen' });
    }
    const doc = snapshot.docs[0];
    await db.collection('Dnevnik').doc(doc.id).update({
      naslov: noviNaslov || naslov,
      bilješke,
      slikaUrl: slikaUrl !== undefined ? slikaUrl : doc.data().slikaUrl || '',
      ocjena,
      recenzija
    });
    res.status(200).json({ message: 'Entry ažuriran', id: doc.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.put('/toggleFavorit/:naslov', async (req, res) => {
  try {
    const { naslov } = req.params
    const { favorit } = req.body
    const snapshot = await db.collection('Dnevnik')
      .where('naslov', '==', naslov)
      .get()
    if (snapshot.empty) {
      return res.status(404).json({
        message: 'Dokument nije pronađen'
      })
    }
    const doc = snapshot.docs[0]
    await db.collection('Dnevnik')
      .doc(doc.id)
      .update({
        favorit
      })
    res.status(200).json({
      message: 'Favorit ažuriran'
    })
  }
  catch (error) {
    res.status(500).json({
      error: error.message
    })
  }
})
app.delete('/deleteDnevnik/:naslov', async (req, res) => {
  try {
    const { naslov } = req.params;
    const snapshot = await db.collection('Dnevnik')
      .where('naslov', '==', naslov)
      .get();
    if (snapshot.empty) {
      return res.status(404).json({ message: 'Entry nije pronađen' });
    }
    const doc = snapshot.docs[0];
    await db.collection('Dnevnik').doc(doc.id).delete();
    res.status(200).json({ message: 'Entry obrisan', naslov });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
app.get('/getFavoriti', async (req, res) => {
  try {
    const { email } = req.query
    const snapshot = await db.collection('Dnevnik')
      .where('email', '==', email)
      .where('favorit', '==', true)
      .get()
    const favoriti = snapshot.docs.map(doc => ({
      id: doc.id,
      data: doc.data()
    }))
    res.status(200).json(favoriti)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})
app.listen(3000, () => console.log('Server radi na portu 3000'));
