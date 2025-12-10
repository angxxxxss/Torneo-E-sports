// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
let authToken = localStorage.getItem('authToken');

// ==================== API HELPERS ====================

/**
 * Make API request with auth token
 */
async function apiCall(endpoint, method = 'GET', data = null) {
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        }
    };

    if (data && (method === 'POST' || method === 'PUT')) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, options);
        
        if (response.status === 401) {
            // Token expired or invalid
            logout();
            return null;
        }

        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.message || `HTTP Error: ${response.status}`);
        }

        return result;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// ==================== AUTHENTICATION ==================== 

async function login(username, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Login failed');
        }

        authToken = result.token;
        localStorage.setItem('authToken', authToken);
        return result;
    } catch (error) {
        console.error('Login error:', error);
        throw error;
    }
}

async function logout() {
    try {
        await apiCall('/auth/logout', 'POST');
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        authToken = null;
        localStorage.removeItem('authToken');
    }
}

async function verifyToken() {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/verify`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (!response.ok) {
            return false;
        }
        
        return true;
    } catch (error) {
        console.error('Token verification error:', error);
        return false;
    }
}

// ==================== GAMES (GIOCHI) ====================

async function getGames() {
    return apiCall('/games', 'GET');
}

async function getGame(id) {
    return apiCall(`/games/${id}`, 'GET');
}

async function createGame(gameData) {
    return apiCall('/games', 'POST', gameData);
}

async function updateGame(id, gameData) {
    return apiCall(`/games/${id}`, 'PUT', gameData);
}

async function deleteGame(id) {
    return apiCall(`/games/${id}`, 'DELETE');
}

// ==================== STUDENTS (STUDENTI) ====================

async function getStudents() {
    return apiCall('/students', 'GET');
}

async function getStudent(cf) {
    return apiCall(`/students/${cf}`, 'GET');
}

async function createStudent(studentData) {
    return apiCall('/students', 'POST', studentData);
}

async function updateStudent(cf, studentData) {
    return apiCall(`/students/${cf}`, 'PUT', studentData);
}

async function deleteStudent(cf) {
    return apiCall(`/students/${cf}`, 'DELETE');
}

// ==================== TEAMS (SQUADRE) ====================

async function getTeams() {
    return apiCall('/teams', 'GET');
}

async function getTeam(id) {
    return apiCall(`/teams/${id}`, 'GET');
}

async function createTeam(teamData) {
    return apiCall('/teams', 'POST', teamData);
}

async function updateTeam(id, teamData) {
    return apiCall(`/teams/${id}`, 'PUT', teamData);
}

async function deleteTeam(id) {
    return apiCall(`/teams/${id}`, 'DELETE');
}

// ==================== TEACHERS (DOCENTI) ====================

async function getTeachers() {
    return apiCall('/teachers', 'GET');
}

async function getTeacher(id) {
    return apiCall(`/teachers/${id}`, 'GET');
}

async function createTeacher(teacherData) {
    return apiCall('/teachers', 'POST', teacherData);
}

async function updateTeacher(id, teacherData) {
    return apiCall(`/teachers/${id}`, 'PUT', teacherData);
}

async function deleteTeacher(id) {
    return apiCall(`/teachers/${id}`, 'DELETE');
}

// ==================== MATCHES (PARTITE) ====================

async function getMatches() {
    return apiCall('/matches', 'GET');
}

async function getMatch(id) {
    return apiCall(`/matches/${id}`, 'GET');
}

async function createMatch(matchData) {
    return apiCall('/matches', 'POST', matchData);
}

async function updateMatch(id, matchData) {
    return apiCall(`/matches/${id}`, 'PUT', matchData);
}

async function deleteMatch(id) {
    return apiCall(`/matches/${id}`, 'DELETE');
}

// ==================== BRACKET ====================

async function getBracket(gameId) {
    return apiCall(`/bracket/${gameId}`, 'GET');
}
