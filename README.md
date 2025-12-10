# 🎮 SPA Gestione Torneo E-Sports - Torneo Calcetto Virtuale

Sistema completo per la gestione di tornei E-Sports a eliminazione diretta con backend API REST e frontend SPA moderno.

## 📋 Caratteristiche Principali

✅ **Autenticazione JWT** - Sistema login sicuro con token  
✅ **CRUD Completo** - Tutte le operazioni su tutte le entità  
✅ **Connessione Aiven MySQL** - Database remoto configurabile  
✅ **Responsive Design** - Funziona su desktop/tablet/mobile  
✅ **Validazioni** - Client-side e server-side  
✅ **Tabellone Interattivo** - Visualizza torneo per round  
✅ **Zero Framework** - JavaScript vanilla (niente npm/webpack)  
✅ **REST API** - 30+ endpoint well-documented  

## 🚀 Quick Start (5 minuti)

### Prerequisiti
- Python 3.8+
- Browser moderno
- Credenziali Aiven MySQL

### 1. Setup Backend

```bash
cd backend

# Creare virtual env
python -m venv .venv

# Attivare (Windows PowerShell)
.venv\Scripts\activate

# Installare dipendenze
pip install -r requirements.txt
```

### 2. Configurare Aiven

Modificare `backend/.env`:
```env
DB_HOST=your-host.aivencloud.com
DB_PORT=3306
DB_USER=avnadmin
DB_PASSWORD=your-password
DB_NAME=your-database
SECRET_KEY=your-secret-key
DEBUG=False
CORS_ORIGINS=http://localhost:3000,http://localhost:5000
```

**IMPORTANTE**: Le tabelle SQL devono essere già create nel database Aiven (vedi `ml.md`)

### 3. Avviare Backend

```bash
python app.py
```

Output atteso:
```
* Running on http://127.0.0.1:5000
```

### 4. Servire Frontend

**Opzione A** (Consigliato):
```bash
cd frontend
python -m http.server 3000
```

**Opzione B** (VSCode Live Server):
- Cliccare destro su `frontend/index.html` → "Open with Live Server"

### 5. Accedere all'App

```
http://localhost:3000
```

**Login**:
- Username: `admin`
- Password: `admin123`

---

## 📁 Struttura Progetto

```
giochi/
│
├── backend/                      # API REST Flask
│   ├── app.py                   # Server principale + 30+ endpoint
│   ├── database.py              # Classe Database (CRUD MySQL)
│   ├── config.py                # Configurazione (variabili d'ambiente)
│   ├── auth.py                  # Autenticazione JWT
│   ├── requirements.txt          # Dipendenze: Flask, MySQL, JWT
│   └── .env                     # [Confidenziale] Credenziali Aiven
│
├── frontend/                     # SPA JavaScript vanilla
│   ├── index.html               # HTML (login + 6 pagine + 5 modali)
│   ├── js/
│   │   ├── api.js              # Wrapper API (17 funzioni)
│   │   └── app.js              # Logica app (60+ funzioni)
│   └── css/
│       └── styles.css           # Responsive design (600+ linee)
│
├── ml.md                        # Schema database SQL
├── consegna.md                  # Specifiche richieste
├── README_APP.md                # Istruzioni deployment
├── DOCUMENTATION.md             # Documentazione completa
├── ARCHITECTURE.md              # Architettura tecnica
├── test_data.sql                # Dati di prova SQL
└── README.md                    # Questo file
```

---

## 🗄️ Database - Tabelle

Dal file `ml.md`:

| Tabella | Descrizione | Righe |
|---------|-----------|-------|
| **Giochi** | Videogiochi (FIFA, LoL, CS2, Valorant, RL) | 5 |
| **Studenti** | Giocatori e commentatori | 35+ |
| **Docenti** | Supervisori partite | 5 |
| **Squadre** | Composizioni squadre | 8 |
| **Partecipa** | Relazione studenti-squadre | 40+ |
| **Partite** | Partite del torneo | 6+ |

**No SQLAlchemy** ✅ - Utilizziamo `mysql.connector` direttamente

---

## 🎯 Funzionalità

### 📺 Menu Principale
1. **Videogiochi** - Gestisci giochi del torneo
2. **Studenti** - Anagrafe giocatori e commentatori
3. **Docenti** - Supervisori e arbitri
4. **Squadre** - Composizioni e capitani
5. **Partite** - Pianificazione e risultati
6. **Tabellone** - Visualizza torneo per round

### 🎮 Operazioni per Entità

**GIOCHI**:
- ➕ Aggiungi nuovo gioco
- 📋 Visualizza tutti
- ✏️ Modifica nome/giocatori
- 🗑️ Elimina (se no squadre)

**STUDENTI**:
- ➕ Nuovo studente
- 🔍 Ricerca per nome/CF
- ✏️ Modifica anagrafe
- 🗑️ Elimina (se non in team)

**SQUADRE**:
- ➕ Nuova squadra (validate N. giocatori)
- 👥 Assegna giocatori e capitano
- ✏️ Modifica composizione
- 🗑️ Elimina (se non in partite)

**PARTITE**:
- ➕ Pianifica nuova partita
- 📊 Inserisci risultati
- 🏆 Assegna vincitore
- 🎙️ Assegna commentatore

**TABELLONE**:
- 📊 Visualizza per round
- 🎯 Mostra progressione squadre
- 🏆 Evidenzia vincitori

---

## 📡 API REST

### Autenticazione
```
POST   /api/auth/login           # Ottieni token JWT
POST   /api/auth/logout          # Revoca sessione
```

### Videogiochi
```
GET    /api/games                # Elenco
POST   /api/games                # Crea
GET    /api/games/{id}           # Dettaglio
PUT    /api/games/{id}           # Modifica
DELETE /api/games/{id}           # Elimina
```

### Studenti
```
GET    /api/students             # Elenco
POST   /api/students             # Crea
GET    /api/students/{cf}        # Dettaglio (CF = Codice Fiscale)
PUT    /api/students/{cf}        # Modifica
DELETE /api/students/{cf}        # Elimina
```

### Docenti
```
GET    /api/teachers             # Elenco
POST   /api/teachers             # Crea
GET    /api/teachers/{id}        # Dettaglio
PUT    /api/teachers/{id}        # Modifica
DELETE /api/teachers/{id}        # Elimina
```

### Squadre
```
GET    /api/teams                # Elenco (con member count)
POST   /api/teams                # Crea (con array members)
GET    /api/teams/{id}           # Dettaglio (con lista membri)
PUT    /api/teams/{id}           # Modifica
DELETE /api/teams/{id}           # Elimina
```

### Partite
```
GET    /api/matches              # Elenco
POST   /api/matches              # Crea
GET    /api/matches/{id}         # Dettaglio
PUT    /api/matches/{id}         # Modifica/Risultati
DELETE /api/matches/{id}         # Elimina
```

### Tabellone
```
GET    /api/bracket/{game_id}    # Partite per gioco
```

---

## 💾 Dati di Prova

File `test_data.sql` contiene:
- 5 giochi (FIFA, LoL, CS2, Valorant, RL)
- 35 studenti
- 5 docenti
- 8 squadre
- 6 partite pianificate

**Per caricare**:
```bash
# Su Aiven MySQL console o client
mysql -h host -u user -p database < test_data.sql
```

---

## 🔐 Sicurezza

### Token JWT
```
- Generato da Flask con SECRET_KEY
- Valido per 24 ore
- Incluso in header Authorization: Bearer <token>
- Validato in ogni richiesta protetta
```

### Protezione SQL Injection
```
✅ SEMPRE parametri (no string concat)
❌ MAI string formatting diretto
```

### Protezione XSS
```
✅ escapeHtml() su tutti i dati user
✅ Niente innerHTML con dati
```

### Validazioni
```
Frontend: required, pattern, lunghezza
Backend: tipo, constraints DB, integrità referenziale
```

---

## ⚙️ Configurazione

### Modificare Credenziali Login

File: `backend/auth.py`

```python
USERS = {
    'admin': 'admin123'  # ← Cambiare password
}
```

### Modificare Port Backend

File: `backend/app.py` riga finale

```python
if __name__ == '__main__':
    app.run(debug=True, port=5000)  # ← Cambiare port
```

### Modificare Port Frontend

Terminale:
```bash
python -m http.server 8000  # ← Port diverso
```

---

## 🐛 Troubleshooting

| Problema | Soluzione |
|----------|-----------|
| Port 5000 in uso | `app.run(port=5001)` |
| Port 3000 in uso | `http.server 8000` |
| Errore DB connect | Verificar credenziali `.env` |
| CORS error | Check `CORS_ORIGINS` in `.env` |
| Token invalido | Effettuare login nuovamente |
| Tabella non trovata | Verificare nomi in `ml.md` |

---

## 📚 Documentazione

- **README_APP.md** - Quick start e comandi utili
- **DOCUMENTATION.md** - Documentazione API completa
- **ARCHITECTURE.md** - Architettura tecnica dettagliata
- **ml.md** - Schema database SQL
- **consegna.md** - Specifiche richieste originali

---

## 🛠️ Stack Tecnologie

### Backend
- **Python 3.8+**
- **Flask 2.3.3** - Web framework
- **mysql-connector-python 8.1.0** - Driver MySQL
- **PyJWT 2.8.0** - Token JWT
- **python-dotenv 1.0.0** - Env variables

### Frontend
- **HTML5** - Markup structure
- **CSS3** - Responsive design
- **JavaScript Vanilla** - No frameworks
- **Fetch API** - HTTP requests
- **localStorage** - Client-side storage

### Database
- **MySQL 8.0** - Relational DB
- **Aiven** - Hosting cloud

---

## 📈 Estensibilità

### Aggiungere Nuova Entità

1. Creare tabella in Aiven (via SQL)
2. Aggiungere endpoint Flask (5 metodi)
3. Aggiungere funzioni API JavaScript
4. Aggiungere pagina HTML + modale
5. Aggiungere logica in app.js

Vedi `ARCHITECTURE.md` per dettagli.

---

## 📊 Performance

- Cache dati in memoria JS
- Filter/search su cache (no API call)
- Lazy load select options
- Minimal database queries

Per 1000+ record, aggiungere paginazione.

---

## ✅ Testing

### Test CRUD
```bash
# Terminal 1: Backend
cd backend && python app.py

# Terminal 2: Frontend
cd frontend && python -m http.server 3000

# Terminal 3: Browser
http://localhost:3000

# Test: crea/modifica/elimina gioco, studente, squadra, partita
```

### Test Vincoli
```
- Prova eliminare gioco con squadre → Errore ✅
- Prova studente duplicato in squadra → Errore ✅
- Prova nome squadra duplicato → Errore ✅
- Prova N. giocatori != richiesto → Errore ✅
```

---

## 🎓 Note Importanti

✅ **Non usa SQLAlchemy** - mysql.connector diretto  
✅ **No creazione DB** - Database già presente su Aiven  
✅ **Nomi tabelle esatti** - Come da ml.md  
✅ **JWT Authentication** - Token-based security  
✅ **REST API completa** - Tutti gli endpoint  
✅ **CRUD totale** - Create, Read, Update, Delete  
✅ **Vincoli rispettati** - Foreign keys, unique, etc  
✅ **Responsive design** - Mobile friendly  

---

## 👨‍💻 Autore

Progetto realizzato per Gestione Torneo E-Sports  
**Data**: Dicembre 2024  
**Versione**: 1.0  

---

## 📝 Licenza

Codice educativo. Modificare liberamente per uso scolastico.

---

**Pronto a iniziare?** Leggi **README_APP.md** per il quick start! 🚀
