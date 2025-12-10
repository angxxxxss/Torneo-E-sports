# SPA Gestione Torneo E-Sports - Documentazione Completa

## 📋 Panoramica Progetto

Sistema web completo per la gestione di tornei E-Sports a eliminazione diretta con:
- **Backend API REST** in Flask con connessione MySQL Aiven
- **Frontend SPA** in HTML/CSS/JavaScript vanilla
- Autenticazione JWT
- Gestione completa di Giochi, Studenti, Docenti, Squadre, Partite e Tabellone

## 🗂️ Struttura del Progetto

```
giochi/
├── backend/
│   ├── app.py                 # API Flask principale
│   ├── database.py           # Gestione connessione MySQL
│   ├── config.py             # Configurazione app
│   ├── auth.py               # Autenticazione JWT
│   ├── requirements.txt       # Dipendenze Python
│   └── .env                  # Variabili d'ambiente (non versionare)
├── frontend/
│   ├── index.html            # Pagina principale SPA
│   ├── js/
│   │   ├── api.js           # Wrapper API calls
│   │   └── app.js           # Logica applicazione
│   └── css/
│       └── styles.css        # Stili responsive
├── consegna.md              # Specifica richieste
├── ml.md                    # Schema database
└── README_APP.md            # Istruzioni deployment
```

## 🗄️ Database - Tabelle Utilizzate

Dal file `ml.md`, le tabelle utilizzate sono:

| Tabella | Descrizione |
|---------|-----------|
| **Giochi** | Videogiochi del torneo |
| **Studenti** | Partecipanti ai tornei |
| **Docenti** | Supervisori partite |
| **Squadre** | Composizione squadre |
| **Partecipa** | Relazione studenti-squadre |
| **Partite** | Partite del torneo |

## 🚀 Guida di Setup

### 1. Preparazione Ambiente Backend

```bash
# Entrare nella directory backend
cd backend

# Creare ambiente virtuale
python -m venv .venv

# Attivare ambiente (Windows)
.venv\Scripts\activate

# Installare dipendenze
pip install -r requirements.txt
```

### 2. Configurare Connessione Aiven

Modificare il file `.env` con i dati Aiven:

```env
DB_HOST=your-aiven-host.aivencloud.com
DB_PORT=3306
DB_USER=avnadmin
DB_PASSWORD=your-password
DB_NAME=your-database

SECRET_KEY=your-secret-key
DEBUG=False
CORS_ORIGINS=http://localhost:3000,http://localhost:5000
```

**⚠️ Importante**: Le tabelle devono già esistere nel database Aiven!

### 3. Avviare Backend

```bash
python app.py
```

L'API sarà disponibile su: **http://localhost:5000**

### 4. Servire Frontend

```bash
# Opzione 1: Python built-in server (dalla root del progetto)
cd frontend
python -m http.server 3000

# Opzione 2: VSCode Live Server
# Cliccare destro su index.html > "Open with Live Server"

# Opzione 3: Node.js http-server
npx http-server frontend -p 3000
```

L'applicazione sarà disponibile su: **http://localhost:3000**

## 🔐 Autenticazione

### Credenziali di Default (da modificare in produzione!)

```
Username: admin
Password: admin123
```

Modifica in: `backend/auth.py` nella variabile `USERS`

### Flusso Autenticazione

1. User inserisce credenziali → POST `/api/auth/login`
2. Backend genera token JWT
3. Token salvato in `localStorage` lato client
4. Token incluso in header `Authorization: Bearer <token>` per ogni richiesta
5. Backend valida token su ogni endpoint protetto

## 📡 API REST Endpoints

### Autenticazione
```
POST   /api/auth/login              # Login (no token required)
POST   /api/auth/logout             # Logout (token required)
```

### Videogiochi
```
GET    /api/games                   # Elenco tutti
POST   /api/games                   # Crea nuovo
GET    /api/games/{id}              # Dettaglio
PUT    /api/games/{id}              # Modifica
DELETE /api/games/{id}              # Elimina
```

### Studenti
```
GET    /api/students                # Elenco
POST   /api/students                # Crea
GET    /api/students/{cf}           # Dettaglio (CF = Codice Fiscale)
PUT    /api/students/{cf}           # Modifica
DELETE /api/students/{cf}           # Elimina
```

### Docenti
```
GET    /api/teachers                # Elenco
POST   /api/teachers                # Crea
GET    /api/teachers/{id}           # Dettaglio
PUT    /api/teachers/{id}           # Modifica
DELETE /api/teachers/{id}           # Elimina
```

### Squadre
```
GET    /api/teams                   # Elenco
POST   /api/teams                   # Crea
GET    /api/teams/{id}              # Dettaglio (con membri)
PUT    /api/teams/{id}              # Modifica
DELETE /api/teams/{id}              # Elimina
```

### Partite
```
GET    /api/matches                 # Elenco
POST   /api/matches                 # Crea
GET    /api/matches/{id}            # Dettaglio
PUT    /api/matches/{id}            # Modifica
DELETE /api/matches/{id}            # Elimina
```

### Tabellone
```
GET    /api/bracket/{game_id}       # Tabellone per gioco
```

## 💾 Esempi di Payload

### POST /api/games
```json
{
  "Nome": "FIFA 2024",
  "NumeroGiocatoriPerSquadra": 2,
  "Image": "https://example.com/image.jpg"
}
```

### POST /api/students
```json
{
  "CodiceFiscale": "RSSMRA80A01H501Z",
  "Nome": "Mario",
  "Cognome": "Rossi",
  "Classe": "4A"
}
```

### POST /api/teams
```json
{
  "Nome": "Team Elite",
  "IdGioco": 1,
  "IdCapitano": 5,
  "members": [5, 6, 7]  // Array di IdStudente
}
```

### POST /api/matches
```json
{
  "Data": "2024-12-15",
  "Ora": "14:30",
  "Turno": "Semifinale",
  "IdDocente": 1,
  "IdSquadra1": 3,
  "IdSquadra2": 4,
  "IdGioco": 1,
  "PunteggioFinale": "2-1",
  "IdSquadraVincente": 3,
  "IdCommentatore": 10
}
```

## 🎯 Funzionalità Frontend

### Menu Principale
- **Videogiochi**: CRUD completo con immagini
- **Studenti**: Gestione anagrafiche
- **Docenti**: Supervisori partite
- **Squadre**: Composizione con gestione giocatori
- **Partite**: Pianificazione e risultati
- **Tabellone**: Visualizzazione torneo per round
- **Logout**: Disconnessione

### Validazioni Client-Side
✅ Numero giocatori corretti per squadra  
✅ Unicità nome squadra per gioco  
✅ Codice fiscale studente unico  
✅ Prevenzione studenti duplicati in squadra  
✅ Validazione date/orari partite  
✅ Vincoli integrità referenziale (eliminazioni protette)

## 🔒 Vincoli Database Rispettati

1. **Giochi**: Nome univoco
2. **Studenti**: Codice Fiscale univoco
3. **Squadre**: Nome univoco per gioco
4. **Partecipa**: Un studente per una sola squadra per gioco
5. **Eliminazioni protette**:
   - Non eliminare gioco con squadre associate
   - Non eliminare studente in team/commentatore
   - Non eliminare docente in partite
   - Non eliminare squadra in partite

## 📊 Visualizzazione Tabellone

Mostra partite organizzate per round:
- Sedicesimi
- Ottavi
- Quarti
- Semifinale
- Finale

Con evidenziazione squadre vincitrici e risultati.

## 🛠️ Tecnologie Utilizzate

### Backend
- **Flask** 2.3.3 - Web framework
- **Flask-CORS** - Gestione CORS
- **mysql-connector-python** - Driver MySQL
- **python-dotenv** - Variabili d'ambiente
- **PyJWT** - Token JWT

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling responsive
- **JavaScript Vanilla** - Logica app
- **Fetch API** - Chiamate HTTP

## 📝 Note Importanti

1. **Non usare SQLAlchemy** ✅ Utilizziamo mysql.connector direttamente
2. **Database Aiven** ✅ Configurato da .env
3. **Nomi tabelle esatti** ✅ Come da ml.md
4. **No creazione DB** ✅ Si usa database già presente
5. **REST API completa** ✅ Tutti gli endpoint implementati
6. **JWT Auth** ✅ Token-based security
7. **CRUD completo** ✅ Tutte le operazioni supportate

## 🐛 Troubleshooting

### Errore: "Cannot connect to database"
- Verificare credenziali in `.env`
- Controllare firewall/VPN per Aiven
- Verificare che il database esista su Aiven

### Errore CORS
- Verificare `CORS_ORIGINS` in `.env` corrisponde all'URL frontend
- Assicurarsi che Bearer token sia formato correttamente

### Token scaduto
- Token JWT scade dopo 24 ore
- Effettuare nuovamente login

### Errore "Table doesn't exist"
- Verificare che le tabelle SQL siano state create nel database Aiven
- Verificare nome esatto della tabella (case-sensitive)

## 📦 Deployment

Per deploy in produzione:

1. Cambiar `SECRET_KEY` in `.env`
2. Impostare `DEBUG=False`
3. Usare WSGI server (Gunicorn)
4. Configurare HTTPS
5. Aggiornare `CORS_ORIGINS` con domini reali
6. Utilizzare database admin diverso per credenziali

## 👨‍💻 Sviluppatore

Questo progetto implementa completamente le specifiche nel file `consegna.md` con:
- ✅ SPA completa lato client
- ✅ API REST con Flask
- ✅ Connessione MySQL Aiven
- ✅ Autenticazione JWT
- ✅ CRUD su tutte le entità
- ✅ Vincoli database rispettati
- ✅ UI responsive e intuitiva
- ✅ Validazioni complete

---

**Data Creazione**: Dicembre 2024  
**Versione**: 1.0
