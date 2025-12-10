# Architettura Tecnica - SPA Gestione Torneo E-Sports

## 🏗️ Struttura Componenti

### BACKEND (Flask REST API)

```
backend/
├── app.py              # Server Flask principale + tutti gli endpoint
├── database.py         # Classe Database con metodi CRUD
├── config.py          # Configurazione app (variabili d'ambiente)
├── auth.py            # Autenticazione JWT + decoratore @token_required
├── requirements.txt   # Dipendenze Python
└── .env               # Variabili d'ambiente (non versionare)
```

#### app.py - Struttura

```python
# Sezioni principali:
1. Inizializzazione Flask + CORS
2. AUTH endpoints (/api/auth/login, /api/auth/logout)
3. GAMES endpoints (/api/games/*)
4. STUDENTS endpoints (/api/students/*)
5. TEACHERS endpoints (/api/teachers/*)
6. TEAMS endpoints (/api/teams/*)
7. MATCHES endpoints (/api/matches/*)
8. BRACKET endpoints (/api/bracket/*)
9. Error handlers (404, 500)
```

#### database.py - Classe Database

Metodi principali:
- `__init__()` - Carica config da Config
- `get_connection()` - Crea connessione MySQL
- `execute_query(query, params, fetch, fetch_one)` - Esegue query generica
- `insert(table, data)` - INSERT
- `select_all(table)` - SELECT *
- `select_by_id(table, id_column, id_value)` - SELECT con WHERE
- `update(table, data, where_clause, where_values)` - UPDATE
- `delete(table, where_clause, where_values)` - DELETE

#### auth.py - Autenticazione

- `generate_token(username)` - Crea JWT valido 24h
- `verify_token(token)` - Valida JWT
- `@token_required` - Decorator per protegger rotte
- `USERS` dict - In-memory user store (modificare in prod)

### FRONTEND (Single Page Application)

```
frontend/
├── index.html         # HTML structure + 6 pagine + 5 modali
├── js/
│   ├── api.js        # Wrapper per fetch API (17 funzioni)
│   └── app.js        # Logica applicazione (60+ funzioni)
└── css/
    └── styles.css    # Responsive design (600+ linee)
```

#### index.html - Struttura

```html
<!-- Login Page -->
<div id="loginPage">
  - Form login (username + password)

<!-- Main App -->
<div id="mainApp">
  - Navbar con menu navigazione
  - 6 Content Pages (dinamicamente abilitate)
  - 5 Modali per creazione/modifica

Pages:
  1. gamesPage - Tabella giochi + CRUD
  2. studentsPage - Tabella studenti + CRUD
  3. teamsPage - Tabella squadre + CRUD
  4. teachersPage - Tabella docenti + CRUD
  5. matchesPage - Tabella partite + CRUD
  6. bracketPage - Visualizzazione tabellone

Modals:
  1. gameModal - Nuovo/Modifica gioco
  2. studentModal - Nuovo/Modifica studente
  3. teacherModal - Nuovo/Modifica docente
  4. teamModal - Nuovo/Modifica squadra
  5. matchModal - Nuovo/Modifica partita
```

#### api.js - API Client

```javascript
// Configurazione
- API_BASE_URL
- authToken (localStorage)

// Funzioni Helper
- apiCall(endpoint, method, data) - Wrapper fetch con auth

// Autenticazione
- login(username, password)
- logout()

// CRUD Functions (17 totali)
- getGames(), createGame(), updateGame(), deleteGame()
- getStudents(), createStudent(), updateStudent(), deleteStudent()
- getTeachers(), createTeacher(), updateTeacher(), deleteTeacher()
- getTeams(), createTeam(), updateTeam(), deleteTeam()
- getMatches(), createMatch(), updateMatch(), deleteMatch()
- getBracket(gameId)
```

#### app.js - Application Logic

```javascript
// Globali
- gamesCache, studentsCache, teamsCache, teachersCache, matchesCache
- currentEditingId, currentEditingCF

// Ciclo Vita
- DOMContentLoaded → checkAuth → showPage → loadAllData

// Navigazione (4 funzioni)
- showPage(page) - Mostra login/main
- showContentPage(pageId) - Mostra pagina contenuti
- closeModal/openModal - Gestione modali

// Per Ogni Entità (50+ funzioni):
GAMES:
  - loadGames() → displayGames() → renderTable
  - filterGames() → search
  - openGameModal() → resetForm
  - editGame(id) → populateForm
  - handleGameSubmit() → create/update
  - deleteGameConfirm() → delete

(Stesso pattern per Students, Teachers, Teams, Matches)

BRACKET:
  - loadBracketGames() → popula select
  - loadBracket(gameId) → getBracket API
  - displayBracket() → renderRounds

// Helper (3 funzioni)
- escapeHtml() - XSS protection
- updateGameSelects() - Sincronizza selects
- updateStudentSelects()
- updateTeacherSelects()
```

#### styles.css - Design System

```css
Sezioni:
1. Reset + General (0-50 linee)
2. Login Page (50-100)
3. Forms (100-150)
4. Buttons (150-210)
5. Navbar (210-270)
6. Container Layout (270-320)
7. Search/Filter (320-340)
8. Tables (340-400)
9. Modals (400-450)
10. Animations (450-480)
11. Messages (480-510)
12. Bracket (510-560)
13. Responsive Media Queries (560-620)

Color Scheme:
- Primary: #667eea (Indigo)
- Secondary: #764ba2 (Purple)
- Danger: #d32f2f (Red)
- Warning: #f57c00 (Orange)
- Background: #f5f5f5 (Light Gray)
```

---

## 🔄 Flussi Dati

### Login Flow
```
User Input (username, password)
    ↓
handleLogin() [app.js]
    ↓
login() [api.js]
    ↓
POST /api/auth/login [Flask]
    ↓
Verify credentials → generate_token()
    ↓
Return JWT token
    ↓
localStorage.setItem('authToken', token)
    ↓
showPage('main') → loadAllData()
```

### CRUD Flow Example (Games)

**CREATE**:
```
openGameModal() → resetForm
    ↓
User fills form → handleGameSubmit()
    ↓
createGame(gameData) [api.js]
    ↓
POST /api/games (with token in header)
    ↓
app.py → db.insert('Giochi', data)
    ↓
MySQL INSERT
    ↓
Success response
    ↓
closeModal() → loadGames() → displayGames()
```

**READ**:
```
showContentPage('gamesPage')
    ↓
loadGames() [app.js]
    ↓
getGames() [api.js]
    ↓
GET /api/games (with token)
    ↓
app.py → db.select_all('Giochi')
    ↓
MySQL SELECT *
    ↓
Return JSON array
    ↓
displayGames(games) → render table rows
```

**UPDATE**:
```
editGame(id) → populateForm with current data
    ↓
User modifies → handleGameSubmit()
    ↓
updateGame(id, data) [api.js]
    ↓
PUT /api/games/{id} (with token)
    ↓
app.py → db.update('Giochi', data, 'Id = %s', (id,))
    ↓
MySQL UPDATE
    ↓
Success → closeModal() → loadGames()
```

**DELETE**:
```
deleteGameConfirm(id) → window.confirm()
    ↓
deleteGame(id) [api.js]
    ↓
DELETE /api/games/{id} (with token)
    ↓
app.py → Check constraints → db.delete()
    ↓
MySQL DELETE
    ↓
Success → loadGames()
```

---

## 🔐 Sicurezza

### Token Management
```
1. Token generato da Flask con SECRET_KEY
2. Salvato in localStorage (XSS protection via escapeHtml)
3. Incluso in header Authorization: Bearer <token>
4. Validato in ogni richiesta POST/PUT/DELETE
5. Scade dopo 24 ore (richiede nuovo login)
```

### SQL Injection Prevention
```
database.py usa SEMPRE parametri:
- execute_query(query, params)
- query.format() NO ❌
- f-string NO ❌
- String concat NO ❌
- Parametri placeholders %s ✅
```

### XSS Prevention
```
escapeHtml(text) funzione:
- & → &amp;
- < → &lt;
- > → &gt;
- " → &quot;
- ' → &#039;

Usata su tutti i dati user-generated:
- Nomi, cognomi
- Stringhe da API
- Parametri URL
```

### Validazioni
```
Frontend:
- Campo required
- Pattern validation
- Lunghezza stringhe
- Tipo numerico

Backend:
- Controllo presenza parametri
- Type checking
- Constraint database (UNIQUE, FK)
- Error handling + rollback
```

---

## 📊 Caching Strategy

### Data Caching
```javascript
// Cache variables globali
gamesCache = [];
studentsCache = [];
// etc...

Flow:
1. Load from API → cache
2. Display from cache (immediato)
3. Filter/search su cache (no re-query)
4. Su modifica → API call → refresh cache → redisplay
```

### Select Updates
```javascript
updateGameSelects(gamesCache)
  ↓
Sync select options quando gamesCache cambia
  ↓
Mantiene current value se ancora valido
```

---

## ⚙️ Configurazione

### Config.py
```python
DB_HOST = os.getenv('DB_HOST')      # Aiven host
DB_PORT = int(os.getenv('DB_PORT')) # 3306
DB_USER = os.getenv('DB_USER')      # avnadmin
DB_PASSWORD = os.getenv('DB_PASSWORD')
DB_NAME = os.getenv('DB_NAME')
SECRET_KEY = os.getenv('SECRET_KEY')
DEBUG = os.getenv('DEBUG')
CORS_ORIGINS = os.getenv('CORS_ORIGINS')
```

### .env Example
```env
DB_HOST=mysql-abc123.aivencloud.com
DB_PORT=3306
DB_USER=avnadmin
DB_PASSWORD=p@ssw0rd
DB_NAME=gamedb
SECRET_KEY=your-secret-key-here
DEBUG=False
CORS_ORIGINS=http://localhost:3000,http://localhost:5000
```

---

## 🚦 Error Handling

### Backend
```python
try:
    # Business logic
    result = db.select_all('Giochi')
except Exception as e:
    return jsonify({'message': str(e)}), 500
    
# Vincoli violati → messaggio specifico
# FK constraint → "Cannot delete game with teams"
# Unique constraint → "Name already exists"
```

### Frontend
```javascript
try:
    result = await apiCall(endpoint, method, data)
    // Success
    alert('Successo!');
} catch (error) {
    // Mostra errore
    errorDiv.textContent = error.message;
}
```

---

## 📱 Responsive Design

### Breakpoints CSS
```css
Mobile (< 480px)
  - 1 colonna
  - Menu verticale
  - Pulsanti full-width

Tablet (480-768px)
  - 2 colonne
  - Menu wrapper

Desktop (> 768px)
  - Layout completo
  - Menu orizzontale
```

---

## 🔧 Estensibilità

### Aggiungere Nuova Entità

1. **Database**: Creare table su Aiven
2. **Backend**:
   ```python
   @app.route('/api/items', methods=['GET'])
   def get_items():
       return jsonify(db.select_all('Items')), 200
   # Repeat per POST/PUT/DELETE
   ```
3. **Frontend - api.js**:
   ```javascript
   async function getItems() {
       return apiCall('/items', 'GET');
   }
   ```
4. **Frontend - app.js**:
   ```javascript
   async function loadItems() {
       itemsCache = await getItems();
       displayItems(itemsCache);
   }
   ```
5. **Frontend - index.html**:
   ```html
   <div id="itemsPage" class="content-page">...</div>
   <div id="itemModal" class="modal">...</div>
   ```

---

## 📚 Naming Conventions

### Database (SQL)
```
- Tabelle: PascalCase (Giochi, Studenti)
- Colonne: PascalCase con prefisso Id (IdGioco, IdStudente)
- Chiavi primarie: Id
- Chiavi esterne: Id<Entità>
- Vincoli: fk_<table>_<column>, uq_<table>_<column>
```

### Backend (Python)
```
- Funzioni: snake_case (get_games, create_game)
- Variabili: snake_case (game_data, team_members)
- Classi: PascalCase (Database, Config)
- Costanti: UPPER_CASE (USERS)
```

### Frontend (JavaScript)
```
- Funzioni: camelCase (loadGames, handleSubmit)
- Variabili: camelCase (gamesCache, currentEditingId)
- Costanti: UPPER_CASE (API_BASE_URL)
- HTML IDs: camelCase (gamesPage, gameForm)
- CSS classes: kebab-case (btn-primary, form-error)
```

---

## 🎯 Performance

### Ottimizzazioni
- Cache dati in memoria JS
- Lazy load select options
- Filter su cache (no API call)
- Minimal API calls
- No N+1 queries (join quando possibile)

### Miglioramenti Futuri
- Pagination tabelle (50+ righe)
- Infinite scroll bracket
- Search backend-side per largo dataset
- IndexDB per offline support
- Service Workers per caching HTTP

---

## ✅ Testing Manuale

### Test CRUD per Entità

**Games**:
```
1. GET /api/games → lista vuota
2. POST /api/games → crea "FIFA"
3. GET /api/games → lista con FIFA
4. PUT /api/games/1 → modifica "FIFA 24"
5. DELETE /api/games/1 → cancella
```

**Squadre** (dipende da Games + Students):
```
1. Crea Game
2. Crea 3+ Students
3. POST /api/teams → alloca 3 members
4. Verifica counts
5. PUT /teams/1 → modifica capitano
6. DELETE /teams/1 → rimuovi
```

### Test Vincoli
```
1. Prova eliminare Game con Squadre → errore ✅
2. Prova Studente duplicato in Squadra → errore ✅
3. Prova Nome Squadra duplicato per Gioco → errore ✅
4. Prova N. giocatori != richiesto → errore ✅
```

---

**Versione**: 1.0  
**Ultimo Aggiornamento**: Dicembre 2024
