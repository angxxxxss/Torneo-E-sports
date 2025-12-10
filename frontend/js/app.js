// ==================== INITIALIZATION ====================

// Cache for data
let gamesCache = [];
let studentsCache = [];
let teamsCache = [];
let teachersCache = [];
let matchesCache = [];
let currentEditingId = null;
let currentEditingCF = null;

// Initialize app
window.addEventListener('DOMContentLoaded', async () => {
    // Check if logged in
    if (!authToken) {
        showPage('login');
        return;
    }

    // Verify token is still valid
    const isTokenValid = await verifyToken();
    if (!isTokenValid) {
        console.log('Token expired or invalid, logging out');
        await logout();
        showPage('login');
        return;
    }

    // Token is valid, load app
    showPage('main');
    await loadAllData();
});

// ==================== PAGE NAVIGATION ====================

function showPage(page) {
    if (page === 'login') {
        document.getElementById('loginPage').classList.add('active');
        document.getElementById('mainApp').classList.remove('active');
    } else if (page === 'main') {
        document.getElementById('loginPage').classList.remove('active');
        document.getElementById('mainApp').classList.add('active');
        showContentPage('gamesPage');
    } else {
        showContentPage(page + 'Page');
    }
}

function showContentPage(pageId) {
    // Hide all content pages
    document.querySelectorAll('.content-page').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');

        // Load data for specific pages
        if (pageId === 'gamesPage') loadGames();
        else if (pageId === 'studentsPage') loadStudents();
        else if (pageId === 'teamsPage') loadTeams();
        else if (pageId === 'teachersPage') loadTeachers();
        else if (pageId === 'matchesPage') loadMatches();
        else if (pageId === 'bracketPage') loadBracketGames();
    }
}

// ==================== LOAD ALL DATA ====================

async function loadAllData() {
    try {
        await loadGames();
        await loadStudents();
        await loadTeachers();
        await loadTeams();
        await loadMatches();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// ==================== AUTHENTICATION ====================

async function handleLogin(event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('loginError');

    try {
        errorDiv.classList.remove('show');
        errorDiv.textContent = '';

        await login(username, password);
        showPage('main');
        await loadAllData();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    }
}

async function handleLogout() {
    await logout();
    showPage('login');
    document.getElementById('loginForm').reset();
}

// ==================== MODAL HELPERS ====================

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Close modal when clicking outside
window.addEventListener('click', (event) => {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
});

// ==================== GAMES (GIOCHI) ====================

async function loadGames() {
    try {
        gamesCache = await getGames();
        displayGames(gamesCache);

        // Update game selectors in other modals
        updateGameSelects(gamesCache);
    } catch (error) {
        console.error('Error loading games:', error);
        alert('Errore nel caricamento dei giochi');
    }
}

function displayGames(games) {
    const tbody = document.getElementById('gamesTableBody');
    tbody.innerHTML = '';

    if (!games || games.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center">Nessun gioco disponibile</td></tr>';
        return;
    }

    games.forEach(game => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${escapeHtml(game.Nome)}</td>
            <td>${game.NumeroGiocatoriPerSquadra}</td>
            <td>N/A</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-small" onclick="editGame(${game.Id})">Modifica</button>
                    <button class="btn btn-danger btn-small" onclick="deleteGameConfirm(${game.Id})">Elimina</button>
                </div>
            </td>
        `;
    });
}

function filterGames() {
    const search = document.getElementById('gameSearch').value.toLowerCase();
    const filtered = gamesCache.filter(game =>
        game.Nome.toLowerCase().includes(search)
    );
    displayGames(filtered);
}

function openGameModal() {
    currentEditingId = null;
    document.getElementById('gameModalTitle').textContent = 'Nuovo Gioco';
    document.getElementById('gameForm').reset();
    document.getElementById('gameFormError').textContent = '';
    openModal('gameModal');
}

function editGame(id) {
    const game = gamesCache.find(g => g.Id === id);
    if (!game) return;

    currentEditingId = id;
    document.getElementById('gameModalTitle').textContent = 'Modifica Gioco';
    document.getElementById('gameName').value = game.Nome;
    document.getElementById('gamePlayerCount').value = game.NumeroGiocatoriPerSquadra;
    document.getElementById('gameFormError').textContent = '';
    openModal('gameModal');
}

async function handleGameSubmit(event) {
    event.preventDefault();
    const errorDiv = document.getElementById('gameFormError');
    errorDiv.textContent = '';

    const gameData = {
        Nome: document.getElementById('gameName').value,
        NumeroGiocatoriPerSquadra: parseInt(document.getElementById('gamePlayerCount').value)
    };

    try {
        if (currentEditingId) {
            await updateGame(currentEditingId, gameData);
            alert('Gioco modificato con successo!');
        } else {
            await createGame(gameData);
            alert('Gioco creato con successo!');
        }

        closeModal('gameModal');
        await loadGames();
    } catch (error) {
        errorDiv.textContent = error.message;
    }
}

async function deleteGameConfirm(id) {
    if (confirm('Sei sicuro di voler eliminare questo gioco?')) {
        try {
            await deleteGame(id);
            alert('Gioco eliminato con successo!');
            await loadGames();
        } catch (error) {
            alert('Errore: ' + error.message);
        }
    }
}

// ==================== STUDENTS (STUDENTI) ====================

async function loadStudents() {
    try {
        studentsCache = await getStudents();
        displayStudents(studentsCache);

        // Update student selectors
        updateStudentSelects(studentsCache);
    } catch (error) {
        console.error('Error loading students:', error);
        alert('Errore nel caricamento degli studenti');
    }
}

function displayStudents(students) {
    const tbody = document.getElementById('studentsTableBody');
    tbody.innerHTML = '';

    if (!students || students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Nessuno studente disponibile</td></tr>';
        return;
    }

    students.forEach(student => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${escapeHtml(student.CodiceFiscale)}</td>
            <td>${escapeHtml(student.Nome)}</td>
            <td>${escapeHtml(student.Cognome)}</td>
            <td>${escapeHtml(student.Classe)}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-small" onclick="editStudent('${escapeHtml(student.CodiceFiscale)}')">Modifica</button>
                    <button class="btn btn-danger btn-small" onclick="deleteStudentConfirm('${escapeHtml(student.CodiceFiscale)}')">Elimina</button>
                </div>
            </td>
        `;
    });
}

function filterStudents() {
    const search = document.getElementById('studentSearch').value.toLowerCase();
    const filtered = studentsCache.filter(student =>
        student.Nome.toLowerCase().includes(search) ||
        student.Cognome.toLowerCase().includes(search) ||
        student.CodiceFiscale.toLowerCase().includes(search)
    );
    displayStudents(filtered);
}

function openStudentModal() {
    currentEditingCF = null;
    document.getElementById('studentModalTitle').textContent = 'Nuovo Studente';
    document.getElementById('studentForm').reset();
    document.getElementById('studentFormError').textContent = '';
    openModal('studentModal');
}

function editStudent(cf) {
    const student = studentsCache.find(s => s.CodiceFiscale === cf);
    if (!student) return;

    currentEditingCF = cf;
    document.getElementById('studentModalTitle').textContent = 'Modifica Studente';
    document.getElementById('studentCF').value = student.CodiceFiscale;
    document.getElementById('studentCF').disabled = true;
    document.getElementById('studentName').value = student.Nome;
    document.getElementById('studentSurname').value = student.Cognome;
    document.getElementById('studentClass').value = student.Classe;
    document.getElementById('studentFormError').textContent = '';
    openModal('studentModal');
}

async function handleStudentSubmit(event) {
    event.preventDefault();
    const errorDiv = document.getElementById('studentFormError');
    errorDiv.textContent = '';

    const studentData = {
        CodiceFiscale: document.getElementById('studentCF').value,
        Nome: document.getElementById('studentName').value,
        Cognome: document.getElementById('studentSurname').value,
        Classe: document.getElementById('studentClass').value
    };

    try {
        if (currentEditingCF) {
            await updateStudent(currentEditingCF, studentData);
            alert('Studente modificato con successo!');
        } else {
            await createStudent(studentData);
            alert('Studente creato con successo!');
        }

        closeModal('studentModal');
        document.getElementById('studentCF').disabled = false;
        await loadStudents();
    } catch (error) {
        errorDiv.textContent = error.message;
    }
}

async function deleteStudentConfirm(cf) {
    if (confirm('Sei sicuro di voler eliminare questo studente?')) {
        try {
            await deleteStudent(cf);
            alert('Studente eliminato con successo!');
            await loadStudents();
        } catch (error) {
            alert('Errore: ' + error.message);
        }
    }
}

// ==================== TEACHERS (DOCENTI) ====================

async function loadTeachers() {
    try {
        teachersCache = await getTeachers();
        displayTeachers(teachersCache);

        // Update teacher selectors
        updateTeacherSelects(teachersCache);
    } catch (error) {
        console.error('Error loading teachers:', error);
        alert('Errore nel caricamento dei docenti');
    }
}

function displayTeachers(teachers) {
    const tbody = document.getElementById('teachersTableBody');
    tbody.innerHTML = '';

    if (!teachers || teachers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center">Nessuno docente disponibile</td></tr>';
        return;
    }

    teachers.forEach(teacher => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${escapeHtml(teacher.Nome)}</td>
            <td>${escapeHtml(teacher.Cognome)}</td>
            <td>${teacher.Email ? escapeHtml(teacher.Email) : 'N/A'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-small" onclick="editTeacher(${teacher.Id})">Modifica</button>
                    <button class="btn btn-danger btn-small" onclick="deleteTeacherConfirm(${teacher.Id})">Elimina</button>
                </div>
            </td>
        `;
    });
}

function filterTeachers() {
    const search = document.getElementById('teacherSearch').value.toLowerCase();
    const filtered = teachersCache.filter(teacher =>
        teacher.Nome.toLowerCase().includes(search) ||
        teacher.Cognome.toLowerCase().includes(search)
    );
    displayTeachers(filtered);
}

function openTeacherModal() {
    currentEditingId = null;
    document.getElementById('teacherModalTitle').textContent = 'Nuovo Docente';
    document.getElementById('teacherForm').reset();
    document.getElementById('teacherFormError').textContent = '';
    openModal('teacherModal');
}

function editTeacher(id) {
    const teacher = teachersCache.find(t => t.Id === id);
    if (!teacher) return;

    currentEditingId = id;
    document.getElementById('teacherModalTitle').textContent = 'Modifica Docente';
    document.getElementById('teacherName').value = teacher.Nome;
    document.getElementById('teacherSurname').value = teacher.Cognome;
    document.getElementById('teacherEmail').value = teacher.Email || '';
    document.getElementById('teacherFormError').textContent = '';
    openModal('teacherModal');
}

async function handleTeacherSubmit(event) {
    event.preventDefault();
    const errorDiv = document.getElementById('teacherFormError');
    errorDiv.textContent = '';

    const teacherData = {
        Nome: document.getElementById('teacherName').value,
        Cognome: document.getElementById('teacherSurname').value,
        Email: document.getElementById('teacherEmail').value || null
    };

    try {
        if (currentEditingId) {
            await updateTeacher(currentEditingId, teacherData);
            alert('Docente modificato con successo!');
        } else {
            await createTeacher(teacherData);
            alert('Docente creato con successo!');
        }

        closeModal('teacherModal');
        await loadTeachers();
    } catch (error) {
        errorDiv.textContent = error.message;
    }
}

async function deleteTeacherConfirm(id) {
    if (confirm('Sei sicuro di voler eliminare questo docente?')) {
        try {
            await deleteTeacher(id);
            alert('Docente eliminato con successo!');
            await loadTeachers();
        } catch (error) {
            alert('Errore: ' + error.message);
        }
    }
}

// ==================== TEAMS (SQUADRE) ====================

async function loadTeams() {
    try {
        teamsCache = await getTeams();
        displayTeams(teamsCache);
    } catch (error) {
        console.error('Error loading teams:', error);
        alert('Errore nel caricamento delle squadre');
    }
}

function displayTeams(teams) {
    const tbody = document.getElementById('teamsTableBody');
    tbody.innerHTML = '';

    if (!teams || teams.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center">Nessuna squadra disponibile</td></tr>';
        return;
    }

    teams.forEach(team => {
        const game = gamesCache.find(g => g.Id === team.IdGioco);
        const gameName = game ? game.Nome : 'Unknown';
        const captain = studentsCache.find(s => s.Id === team.IdCapitano);
        const captainName = captain ? `${captain.Nome} ${captain.Cognome}` : 'Unknown';

        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${escapeHtml(team.Nome)}</td>
            <td>${escapeHtml(gameName)}</td>
            <td>${escapeHtml(captainName)}</td>
            <td>${team.membersCount || 0}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-small" onclick="editTeam(${team.Id})">Modifica</button>
                    <button class="btn btn-danger btn-small" onclick="deleteTeamConfirm(${team.Id})">Elimina</button>
                </div>
            </td>
        `;
    });
}

function filterTeams() {
    const search = document.getElementById('teamSearch').value.toLowerCase();
    const filtered = teamsCache.filter(team =>
        team.Nome.toLowerCase().includes(search)
    );
    displayTeams(filtered);
}

function openTeamModal() {
    currentEditingId = null;
    document.getElementById('teamModalTitle').textContent = 'Nuova Squadra';
    document.getElementById('teamForm').reset();
    document.getElementById('teamFormError').textContent = '';
    document.getElementById('teamMemberSlots').innerHTML = '';
    openModal('teamModal');
}

function updateTeamMemberSlots() {
    const gameId = parseInt(document.getElementById('teamGame').value);
    if (!gameId) return;

    const game = gamesCache.find(g => g.Id === gameId);
    if (!game) return;

    const container = document.getElementById('teamMemberSlots');
    container.innerHTML = '';

    for (let i = 0; i < game.NumeroGiocatoriPerSquadra; i++) {
        const select = document.createElement('select');
        select.name = `member${i}`;
        select.className = 'member-select';
        select.required = true;
        select.innerHTML = '<option value="">Selezionare uno studente...</option>';

        studentsCache.forEach(student => {
            const option = document.createElement('option');
            option.value = student.Id;
            option.textContent = `${student.Nome} ${student.Cognome}`;
            select.appendChild(option);
        });

        container.appendChild(select);
        const label = document.createElement('label');
        label.textContent = `Giocatore ${i + 1}`;
        label.style.display = 'block';
        label.style.marginTop = '10px';
        label.style.marginBottom = '5px';
        container.insertBefore(label, select);
    }
}

function editTeam(id) {
    currentEditingId = id;
    const team = teamsCache.find(t => t.Id === id);
    if (!team) return;

    document.getElementById('teamModalTitle').textContent = 'Modifica Squadra';
    document.getElementById('teamName').value = team.Nome;
    document.getElementById('teamGame').value = team.IdGioco;
    document.getElementById('teamCaptain').value = team.IdCapitano;

    updateTeamMemberSlots();
    document.getElementById('teamFormError').textContent = '';
    openModal('teamModal');
}

async function handleTeamSubmit(event) {
    event.preventDefault();
    const errorDiv = document.getElementById('teamFormError');
    errorDiv.textContent = '';

    const gameId = parseInt(document.getElementById('teamGame').value);
    const members = Array.from(document.querySelectorAll('.member-select')).map(select =>
        parseInt(select.value)
    );

    // Check for duplicates
    if (new Set(members).size !== members.length) {
        errorDiv.textContent = 'Non puoi assegnare lo stesso studente due volte!';
        return;
    }

    const teamData = {
        Nome: document.getElementById('teamName').value,
        IdGioco: gameId,
        IdCapitano: parseInt(document.getElementById('teamCaptain').value),
        members: members
    };

    try {
        if (currentEditingId) {
            await updateTeam(currentEditingId, teamData);
            alert('Squadra modificata con successo!');
        } else {
            await createTeam(teamData);
            alert('Squadra creata con successo!');
        }

        closeModal('teamModal');
        await loadTeams();
    } catch (error) {
        errorDiv.textContent = error.message;
    }
}

async function deleteTeamConfirm(id) {
    if (confirm('Sei sicuro di voler eliminare questa squadra?')) {
        try {
            await deleteTeam(id);
            alert('Squadra eliminata con successo!');
            await loadTeams();
        } catch (error) {
            alert('Errore: ' + error.message);
        }
    }
}

// ==================== MATCHES (PARTITE) ====================

async function loadMatches() {
    try {
        matchesCache = await getMatches();
        displayMatches(matchesCache);
    } catch (error) {
        console.error('Error loading matches:', error);
        alert('Errore nel caricamento delle partite');
    }
}

function displayMatches(matches) {
    const tbody = document.getElementById('matchesTableBody');
    tbody.innerHTML = '';

    if (!matches || matches.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center">Nessuna partita disponibile</td></tr>';
        return;
    }

    matches.forEach(match => {
        const game = gamesCache.find(g => g.Id === match.IdGioco);
        const team1 = teamsCache.find(t => t.Id === match.IdSquadra1);
        const team2 = teamsCache.find(t => t.Id === match.IdSquadra2);
        const winner = teamsCache.find(t => t.Id === match.IdSquadraVincente);

        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${game ? escapeHtml(game.Nome) : 'Unknown'}</td>
            <td>${escapeHtml(match.Turno)}</td>
            <td>${match.Data}</td>
            <td>${match.Ora}</td>
            <td>${team1 ? escapeHtml(team1.Nome) : 'Unknown'}</td>
            <td>${team2 ? escapeHtml(team2.Nome) : 'Unknown'}</td>
            <td>${match.PunteggioFinale || 'Pending'}</td>
            <td>${winner ? escapeHtml(winner.Nome) : '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-warning btn-small" onclick="editMatch(${match.Id})">Modifica</button>
                    <button class="btn btn-danger btn-small" onclick="deleteMatchConfirm(${match.Id})">Elimina</button>
                </div>
            </td>
        `;
    });
}

function filterMatches() {
    const search = document.getElementById('matchSearch').value.toLowerCase();
    const filtered = matchesCache.filter(match =>
        match.Turno.toLowerCase().includes(search)
    );
    displayMatches(filtered);
}

function openMatchModal() {
    currentEditingId = null;
    document.getElementById('matchModalTitle').textContent = 'Nuova Partita';
    document.getElementById('matchForm').reset();
    document.getElementById('matchFormError').textContent = '';
    openModal('matchModal');
}

function updateTeamsForMatch() {
    const gameId = parseInt(document.getElementById('matchGame').value);
    const select1 = document.getElementById('matchTeam1');
    const select2 = document.getElementById('matchTeam2');

    select1.innerHTML = '<option value="">Selezionare...</option>';
    select2.innerHTML = '<option value="">Selezionare...</option>';

    if (!gameId) return;

    const gameTeams = teamsCache.filter(t => t.IdGioco === gameId);
    gameTeams.forEach(team => {
        const option1 = document.createElement('option');
        option1.value = team.Id;
        option1.textContent = team.Nome;
        select1.appendChild(option1);

        const option2 = document.createElement('option');
        option2.value = team.Id;
        option2.textContent = team.Nome;
        select2.appendChild(option2);
    });
}

function editMatch(id) {
    currentEditingId = id;
    const match = matchesCache.find(m => m.Id === id);
    if (!match) return;

    document.getElementById('matchModalTitle').textContent = 'Modifica Partita';
    document.getElementById('matchGame').value = match.IdGioco;
    updateTeamsForMatch();

    document.getElementById('matchRound').value = match.Turno;
    document.getElementById('matchTeam1').value = match.IdSquadra1;
    document.getElementById('matchTeam2').value = match.IdSquadra2;
    document.getElementById('matchDate').value = match.Data;
    document.getElementById('matchTime').value = match.Ora;
    document.getElementById('matchTeacher').value = match.IdDocente;
    document.getElementById('matchCommentator').value = match.IdCommentatore || '';
    document.getElementById('matchScore').value = match.PunteggioFinale || '';
    document.getElementById('matchWinner').value = match.IdSquadraVincente || '';
    document.getElementById('matchFormError').textContent = '';

    openModal('matchModal');
}

async function handleMatchSubmit(event) {
    event.preventDefault();
    const errorDiv = document.getElementById('matchFormError');
    errorDiv.textContent = '';

    const matchData = {
        Data: document.getElementById('matchDate').value,
        Ora: document.getElementById('matchTime').value,
        Turno: document.getElementById('matchRound').value,
        IdDocente: parseInt(document.getElementById('matchTeacher').value),
        IdSquadra1: parseInt(document.getElementById('matchTeam1').value),
        IdSquadra2: parseInt(document.getElementById('matchTeam2').value),
        IdGioco: parseInt(document.getElementById('matchGame').value),
        PunteggioFinale: document.getElementById('matchScore').value || null,
        IdSquadraVincente: document.getElementById('matchWinner').value ? parseInt(document.getElementById('matchWinner').value) : null,
        IdCommentatore: document.getElementById('matchCommentator').value ? parseInt(document.getElementById('matchCommentator').value) : null
    };

    try {
        if (currentEditingId) {
            await updateMatch(currentEditingId, matchData);
            alert('Partita modificata con successo!');
        } else {
            await createMatch(matchData);
            alert('Partita creata con successo!');
        }

        closeModal('matchModal');
        await loadMatches();
    } catch (error) {
        errorDiv.textContent = error.message;
    }
}

async function deleteMatchConfirm(id) {
    if (confirm('Sei sicuro di voler eliminare questa partita?')) {
        try {
            await deleteMatch(id);
            alert('Partita eliminata con successo!');
            await loadMatches();
        } catch (error) {
            alert('Errore: ' + error.message);
        }
    }
}

// ==================== BRACKET ====================

async function loadBracketGames() {
    const select = document.getElementById('bracketGameFilter');
    select.innerHTML = '<option value="">Selezionare un gioco...</option>';

    gamesCache.forEach(game => {
        const option = document.createElement('option');
        option.value = game.Id;
        option.textContent = game.Nome;
        select.appendChild(option);
    });
}

async function loadBracket() {
    const gameId = parseInt(document.getElementById('bracketGameFilter').value);
    if (!gameId) {
        document.getElementById('bracketContent').innerHTML = '';
        return;
    }

    try {
        const bracket = await getBracket(gameId);
        displayBracket(bracket);
    } catch (error) {
        console.error('Error loading bracket:', error);
        alert('Errore nel caricamento del tabellone');
    }
}

function displayBracket(bracket) {
    const content = document.getElementById('bracketContent');

    if (!bracket.matches || bracket.matches.length === 0) {
        content.innerHTML = '<p style="text-align:center; color:#999;">Nessuna partita disponibile per questo gioco</p>';
        return;
    }

    const rounds = {};
    bracket.matches.forEach(match => {
        if (!rounds[match.Turno]) {
            rounds[match.Turno] = [];
        }
        rounds[match.Turno].push(match);
    });

    const roundOrder = ['Sedicesimi', 'Ottavi', 'Quarti', 'Semifinale', 'Finale'];
    let html = '<div class="bracket-rounds">';

    roundOrder.forEach(roundName => {
        if (rounds[roundName]) {
            html += `<div class="bracket-round">
                <h3>${roundName}</h3>`;

            rounds[roundName].forEach(match => {
                const team1 = teamsCache.find(t => t.Id === match.IdSquadra1);
                const team2 = teamsCache.find(t => t.Id === match.IdSquadra2);

                const team1Class = match.IdSquadraVincente === match.IdSquadra1 ? 'winner' : '';
                const team2Class = match.IdSquadraVincente === match.IdSquadra2 ? 'winner' : '';

                html += `<div class="bracket-match">
                    <div class="bracket-match-team ${team1Class}">
                        ${team1 ? escapeHtml(team1.Nome) : 'TBD'}
                    </div>
                    <div style="text-align:center; font-weight:bold; font-size:10px; padding:3px 0;">
                        ${match.PunteggioFinale || 'vs'}
                    </div>
                    <div class="bracket-match-team ${team2Class}">
                        ${team2 ? escapeHtml(team2.Nome) : 'TBD'}
                    </div>
                    <div style="font-size:10px; color:#999; margin-top:5px;">
                        ${match.Data} ${match.Ora}
                    </div>
                </div>`;
            });

            html += '</div>';
        }
    });

    html += '</div>';
    content.innerHTML = html;
}

// ==================== HELPER FUNCTIONS ====================

function escapeHtml(text) {
    if (!text) return '';
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.toString().replace(/[&<>"']/g, m => map[m]);
}

function updateGameSelects(games) {
    const select = document.getElementById('teamGame');
    const matchSelect = document.getElementById('matchGame');

    [select, matchSelect].forEach(s => {
        const currentValue = s.value;
        s.innerHTML = '<option value="">Selezionare un gioco...</option>';
        games.forEach(game => {
            const option = document.createElement('option');
            option.value = game.Id;
            option.textContent = game.Nome;
            s.appendChild(option);
        });
        s.value = currentValue;
    });
}

function updateStudentSelects(students) {
    const captainSelect = document.getElementById('teamCaptain');
    const commentatorSelect = document.getElementById('matchCommentator');

    [captainSelect, commentatorSelect].forEach(s => {
        const currentValue = s.value;
        if (s === captainSelect) {
            s.innerHTML = '<option value="">Selezionare un capitano...</option>';
        } else {
            s.innerHTML = '<option value="">Nessuno</option>';
        }
        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.Id;
            option.textContent = `${student.Nome} ${student.Cognome}`;
            s.appendChild(option);
        });
        s.value = currentValue;
    });
}

function updateTeacherSelects(teachers) {
    const select = document.getElementById('matchTeacher');
    const currentValue = select.value;

    select.innerHTML = '<option value="">Selezionare...</option>';
    teachers.forEach(teacher => {
        const option = document.createElement('option');
        option.value = teacher.Id;
        option.textContent = `${teacher.Nome} ${teacher.Cognome}`;
        select.appendChild(option);
    });
    select.value = currentValue;
}
