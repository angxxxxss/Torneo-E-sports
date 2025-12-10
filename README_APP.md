# 🚀 Quick Start - Avvio Rapido

## Pre-requisiti
- Python 3.8+
- Credenziali Aiven MySQL
- Browser moderno

## Avvio in 5 Minuti

### 1️⃣ Setup Backend

```bash
# Dalla root del progetto
cd backend

# Creare virtual env
python -m venv .venv

# Attivare (Windows)
.venv\Scripts\activate

# Installare dipendenze
pip install -r requirements.txt
```

### 2️⃣ Configurare .env

Creare/modificare `backend/.env`:
```env
DB_HOST=your-aiven-host.aivencloud.com
DB_PORT=3306
DB_USER=avnadmin
DB_PASSWORD=your-password
DB_NAME=your-database
SECRET_KEY=change-in-production
DEBUG=False
```

### 3️⃣ Avviare Backend

```bash
cd backend
python app.py
```

**Output atteso**: 
```
* Running on http://127.0.0.1:5000
```

### 4️⃣ Servire Frontend

**Opzione A - Python (più semplice)**:
```bash
cd frontend
python -m http.server 3000
```

**Opzione B - VSCode Live Server**:
- Cliccare destro su `frontend/index.html`
- Selezionare "Open with Live Server"

### 5️⃣ Accedere all'App

Aprire browser:
```
http://localhost:3000
```

**Login con**:
- Username: `admin`
- Password: `admin123`

---

## ✅ Test Rapido

1. ➕ **Aggiungi Gioco**
   - Nome: "Test Game"
   - Giocatori: 3
   - Immagine: (opzionale)

2. ➕ **Aggiungi Studenti** (almeno 3)
   - CF: RSSMRA80A01H501Z
   - Nome: Mario
   - Cognome: Rossi
   - Classe: 4A

3. ➕ **Aggiungi Squadra**
   - Nome: Team Test
   - Gioco: Test Game
   - Capitano: Mario Rossi
   - Giocatori: seleziona 3

4. ➕ **Aggiungi Docente**
   - Nome: Giovanni
   - Cognome: Bianchi

5. ➕ **Aggiungi Partita**
   - Gioco: Test Game
   - Turno: Finale
   - Squadre: seleziona 2
   - Data/Ora: oggi a 14:30

6. 📊 **Visualizza Tabellone**
   - Seleziona "Test Game" dal menu

---

## 🔧 Comandi Utili

```bash
# Verificare sintassi Python backend
python -m py_compile backend/app.py backend/database.py backend/auth.py backend/config.py

# Testare API (da cmd/powershell)
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin123\"}"

# Fermare server Flask
# CTRL+C nel terminale dove è in esecuzione

# Disattivare venv
deactivate
```

---

## 🐛 Se non funziona...

| Problema | Soluzione |
|----------|-----------|
| Port 5000 in uso | Cambiare `app.run(port=5000)` in `app.run(port=5001)` |
| Port 3000 in uso | Usare `python -m http.server 8000` |
| Errore DB connection | Verificare credenziali `.env` |
| CORS error | Verificare `CORS_ORIGINS` in `.env` |
| Pagina bianca | Aprire DevTools (F12) e controllare console |

---

## 📝 File Modificati da Config

- `backend/.env` - ⚠️ Fondamentale! Non scaricare nel repo
- `backend/auth.py` - Cambiare password "admin123" in produzione
- `frontend/js/api.js` - Se cambiate porta del backend (riga API_BASE_URL)

---

## 🎓 Prossimi Passi

Dopo il test rapido:

1. Leggere `DOCUMENTATION.md` per dettagli completi
2. Testare tutti gli endpoint con Postman/Insomnia (opzionale)
3. Customizzare login credentials
4. Aggiungere più studenti/docenti/giochi
5. Pianificare torneo completo

---

**Pronto? Torniamo al Step 1! 🚀**
