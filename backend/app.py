from flask import Flask, request, jsonify
from flask_cors import CORS
from config import Config
from database import db
from auth import generate_token, verify_token, token_required, USERS
import json

app = Flask(__name__)
app.config.from_object(Config)
# Enable CORS with multiple origins
CORS(app, 
     resources={r"/api/*": {"origins": ["http://localhost:5000", "http://localhost:3000", "http://127.0.0.1:3000", "http://127.0.0.1:5500", "http://127.0.0.1:5000"], "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS"]}},
     supports_credentials=True,
     allow_headers=["Content-Type", "Authorization"])

# ==================== AUTHENTICATION ====================

@app.route('/api/auth/login', methods=['POST', 'OPTIONS'])
def login():
    """Login endpoint"""
    if request.method == 'OPTIONS':
        return '', 200
        
    data = request.get_json()
    print(f"DEBUG: Received data: {data}")
    print(f"DEBUG: USERS dict: {USERS}")
    
    if data is None:
        return jsonify({'message': 'Invalid JSON'}), 400
    
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()
    
    print(f"DEBUG: username={username}, password={password}")
    
    if not username or not password:
        return jsonify({'message': 'Username and password required'}), 400
    
    if username in USERS and USERS[username] == password:
        token = generate_token(username)
        print(f"DEBUG: Login successful for {username}")
        return jsonify({
            'token': token,
            'username': username,
            'message': 'Login successful'
        }), 200
    
    print(f"DEBUG: Login failed - Invalid credentials")
    return jsonify({'message': 'Invalid credentials'}), 401

@app.route('/api/auth/logout', methods=['POST', 'OPTIONS'])
def logout_endpoint():
    """Logout endpoint - no token required"""
    if request.method == 'OPTIONS':
        return '', 200
    return jsonify({'message': 'Logout successful'}), 200

@app.route('/api/auth/verify', methods=['GET'])
@token_required
def verify(payload):
    """Verify token is valid"""
    return jsonify({'message': 'Token is valid', 'username': payload.get('username')}), 200

# ==================== VIDEOGIOCHI (GIOCHI) ====================

@app.route('/api/games', methods=['GET'])
@token_required
def get_games(payload):
    """Get all games"""
    try:
        result = db.select_all('Giochi')
        if result is None:
            return jsonify({'message': 'Error fetching games'}), 500
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/games/<int:game_id>', methods=['GET'])
@token_required
def get_game(payload, game_id):
    """Get a specific game"""
    try:
        result = db.select_by_id('Giochi', 'Id', game_id)
        if not result:
            return jsonify({'message': 'Game not found'}), 404
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/games', methods=['POST'])
@token_required
def create_game(payload):
    """Create a new game"""
    data = request.get_json()
    
    if not data.get('Nome') or data.get('NumeroGiocatoriPerSquadra') is None:
        return jsonify({'message': 'Nome and NumeroGiocatoriPerSquadra are required'}), 400
    
    try:
        game_data = {
            'Nome': data['Nome'],
            'NumeroGiocatoriPerSquadra': data['NumeroGiocatoriPerSquadra']
        }
        
        db.insert('Giochi', game_data)
        return jsonify({'message': 'Game created successfully'}), 201
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/games/<int:game_id>', methods=['PUT'])
@token_required
def update_game(payload, game_id):
    """Update a game"""
    data = request.get_json()
    
    try:
        update_data = {}
        if 'Nome' in data:
            update_data['Nome'] = data['Nome']
        if 'NumeroGiocatoriPerSquadra' in data:
            update_data['NumeroGiocatoriPerSquadra'] = data['NumeroGiocatoriPerSquadra']
        
        if not update_data:
            return jsonify({'message': 'No fields to update'}), 400
        
        db.update('Giochi', update_data, 'Id = %s', (game_id,))
        return jsonify({'message': 'Game updated successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/games/<int:game_id>', methods=['DELETE'])
@token_required
def delete_game(payload, game_id):
    """Delete a game (only if no teams exist)"""
    try:
        # Check if game has teams
        teams = db.execute_query(
            "SELECT COUNT(*) as count FROM Squadre WHERE IdGioco = %s",
            (game_id,),
            fetch_one=True
        )
        
        if teams and teams['count'] > 0:
            return jsonify({'message': 'Cannot delete game with existing teams'}), 400
        
        db.delete('Giochi', 'Id = %s', (game_id,))
        return jsonify({'message': 'Game deleted successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# ==================== STUDENTI ====================

@app.route('/api/students', methods=['GET'])
@token_required
def get_students(payload):
    """Get all students"""
    try:
        result = db.select_all('Studenti')
        if result is None:
            return jsonify({'message': 'Error fetching students'}), 500
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/students/<cf>', methods=['GET'])
@token_required
def get_student(payload, cf):
    """Get a specific student"""
    try:
        result = db.select_by_id('Studenti', 'CodiceFiscale', cf)
        if not result:
            return jsonify({'message': 'Student not found'}), 404
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/students', methods=['POST'])
@token_required
def create_student(payload):
    """Create a new student"""
    data = request.get_json()
    
    required_fields = ['CodiceFiscale', 'Nome', 'Cognome', 'Classe']
    if not all(field in data for field in required_fields):
        return jsonify({'message': f'Required fields: {", ".join(required_fields)}'}), 400
    
    try:
        student_data = {
            'CodiceFiscale': data['CodiceFiscale'],
            'Nome': data['Nome'],
            'Cognome': data['Cognome'],
            'Classe': data['Classe']
        }
        db.insert('Studenti', student_data)
        return jsonify({'message': 'Student created successfully'}), 201
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/students/<cf>', methods=['PUT'])
@token_required
def update_student(payload, cf):
    """Update a student"""
    data = request.get_json()
    
    try:
        update_data = {}
        if 'Nome' in data:
            update_data['Nome'] = data['Nome']
        if 'Cognome' in data:
            update_data['Cognome'] = data['Cognome']
        if 'Classe' in data:
            update_data['Classe'] = data['Classe']
        
        if not update_data:
            return jsonify({'message': 'No fields to update'}), 400
        
        db.update('Studenti', update_data, 'CodiceFiscale = %s', (cf,))
        return jsonify({'message': 'Student updated successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/students/<cf>', methods=['DELETE'])
@token_required
def delete_student(payload, cf):
    """Delete a student (only if not in teams or as commentator)"""
    try:
        # Check if student is in any team
        in_team = db.execute_query(
            "SELECT COUNT(*) as count FROM Partecipa WHERE IdStudente = (SELECT Id FROM Studenti WHERE CodiceFiscale = %s)",
            (cf,),
            fetch_one=True
        )
        
        # Check if student is commentator or captain
        as_commentator = db.execute_query(
            "SELECT COUNT(*) as count FROM Partite WHERE IdCommentatore = (SELECT Id FROM Studenti WHERE CodiceFiscale = %s)",
            (cf,),
            fetch_one=True
        )
        
        as_captain = db.execute_query(
            "SELECT COUNT(*) as count FROM Squadre WHERE IdCapitano = (SELECT Id FROM Studenti WHERE CodiceFiscale = %s)",
            (cf,),
            fetch_one=True
        )
        
        if (in_team and in_team['count'] > 0) or (as_commentator and as_commentator['count'] > 0) or (as_captain and as_captain['count'] > 0):
            return jsonify({'message': 'Cannot delete student - involved in teams or matches'}), 400
        
        db.delete('Studenti', 'CodiceFiscale = %s', (cf,))
        return jsonify({'message': 'Student deleted successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# ==================== DOCENTI ====================

@app.route('/api/teachers', methods=['GET'])
@token_required
def get_teachers(payload):
    """Get all teachers"""
    try:
        result = db.select_all('Docenti')
        if result is None:
            return jsonify({'message': 'Error fetching teachers'}), 500
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/teachers/<int:teacher_id>', methods=['GET'])
@token_required
def get_teacher(payload, teacher_id):
    """Get a specific teacher"""
    try:
        result = db.select_by_id('Docenti', 'Id', teacher_id)
        if not result:
            return jsonify({'message': 'Teacher not found'}), 404
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/teachers', methods=['POST'])
@token_required
def create_teacher(payload):
    """Create a new teacher"""
    data = request.get_json()
    
    if not data.get('Nome') or not data.get('Cognome'):
        return jsonify({'message': 'Nome and Cognome are required'}), 400
    
    try:
        teacher_data = {
            'Nome': data['Nome'],
            'Cognome': data['Cognome']
        }
        if 'Email' in data:
            teacher_data['Email'] = data['Email']
        
        db.insert('Docenti', teacher_data)
        return jsonify({'message': 'Teacher created successfully'}), 201
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/teachers/<int:teacher_id>', methods=['PUT'])
@token_required
def update_teacher(payload, teacher_id):
    """Update a teacher"""
    data = request.get_json()
    
    try:
        update_data = {}
        if 'Nome' in data:
            update_data['Nome'] = data['Nome']
        if 'Cognome' in data:
            update_data['Cognome'] = data['Cognome']
        if 'Email' in data:
            update_data['Email'] = data['Email']
        
        if not update_data:
            return jsonify({'message': 'No fields to update'}), 400
        
        db.update('Docenti', update_data, 'Id = %s', (teacher_id,))
        return jsonify({'message': 'Teacher updated successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/teachers/<int:teacher_id>', methods=['DELETE'])
@token_required
def delete_teacher(payload, teacher_id):
    """Delete a teacher (only if not assigned to matches)"""
    try:
        # Check if teacher is assigned to any match
        matches = db.execute_query(
            "SELECT COUNT(*) as count FROM Partite WHERE IdDocente = %s",
            (teacher_id,),
            fetch_one=True
        )
        
        if matches and matches['count'] > 0:
            return jsonify({'message': 'Cannot delete teacher - assigned to matches'}), 400
        
        db.delete('Docenti', 'Id = %s', (teacher_id,))
        return jsonify({'message': 'Teacher deleted successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# ==================== SQUADRE ====================

@app.route('/api/teams', methods=['GET'])
@token_required
def get_teams(payload):
    """Get all teams"""
    try:
        result = db.select_all('Squadre')
        if result is None:
            return jsonify({'message': 'Error fetching teams'}), 500
        
        # Add member count to each team
        for team in result:
            members = db.execute_query(
                "SELECT COUNT(*) as count FROM Partecipa WHERE IdSquadra = %s",
                (team['Id'],),
                fetch_one=True
            )
            team['membersCount'] = members['count'] if members else 0
        
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/teams/<int:team_id>', methods=['GET'])
@token_required
def get_team(payload, team_id):
    """Get a specific team with members"""
    try:
        team = db.select_by_id('Squadre', 'Id', team_id)
        if not team:
            return jsonify({'message': 'Team not found'}), 404
        
        # Get team members
        members = db.execute_query(
            """SELECT s.* FROM Studenti s 
               JOIN Partecipa p ON s.Id = p.IdStudente 
               WHERE p.IdSquadra = %s""",
            (team_id,),
            fetch=True
        )
        
        team['members'] = members if members else []
        return jsonify(team), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/teams', methods=['POST'])
@token_required
def create_team(payload):
    """Create a new team"""
    data = request.get_json()
    
    required_fields = ['Nome', 'IdGioco', 'IdCapitano', 'members']
    if not all(field in data for field in required_fields):
        return jsonify({'message': f'Required fields: {", ".join(required_fields)}'}), 400
    
    try:
        # Get game info
        game = db.select_by_id('Giochi', 'Id', data['IdGioco'])
        if not game:
            return jsonify({'message': 'Game not found'}), 404
        
        # Check team size
        members = data['members']
        if len(members) != game['NumeroGiocatoriPerSquadra']:
            return jsonify({
                'message': f"Team must have exactly {game['NumeroGiocatoriPerSquadra']} players"
            }), 400
        
        # Create team
        team_data = {
            'Nome': data['Nome'],
            'IdGioco': data['IdGioco'],
            'IdCapitano': data['IdCapitano']
        }
        db.insert('Squadre', team_data)
        
        # Get inserted team ID
        inserted_team = db.execute_query(
            "SELECT Id FROM Squadre WHERE Nome = %s AND IdGioco = %s",
            (data['Nome'], data['IdGioco']),
            fetch_one=True
        )
        
        # Add members
        team_id = inserted_team['Id']
        for student_id in members:
            db.insert('Partecipa', {
                'IdStudente': student_id,
                'IdSquadra': team_id
            })
        
        return jsonify({'message': 'Team created successfully', 'team_id': team_id}), 201
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/teams/<int:team_id>', methods=['PUT'])
@token_required
def update_team(payload, team_id):
    """Update a team"""
    data = request.get_json()
    
    try:
        team = db.select_by_id('Squadre', 'Id', team_id)
        if not team:
            return jsonify({'message': 'Team not found'}), 404
        
        update_data = {}
        if 'Nome' in data:
            update_data['Nome'] = data['Nome']
        if 'IdCapitano' in data:
            update_data['IdCapitano'] = data['IdCapitano']
        
        if update_data:
            db.update('Squadre', update_data, 'Id = %s', (team_id,))
        
        # Update members if provided
        if 'members' in data:
            game = db.select_by_id('Giochi', 'Id', team['IdGioco'])
            if len(data['members']) != game['NumeroGiocatoriPerSquadra']:
                return jsonify({
                    'message': f"Team must have exactly {game['NumeroGiocatoriPerSquadra']} players"
                }), 400
            
            # Remove old members
            db.delete('Partecipa', 'IdSquadra = %s', (team_id,))
            
            # Add new members
            for student_id in data['members']:
                db.insert('Partecipa', {
                    'IdStudente': student_id,
                    'IdSquadra': team_id
                })
        
        return jsonify({'message': 'Team updated successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/teams/<int:team_id>', methods=['DELETE'])
@token_required
def delete_team(payload, team_id):
    """Delete a team (only if not in matches)"""
    try:
        # Check if team is in any match
        in_match = db.execute_query(
            "SELECT COUNT(*) as count FROM Partite WHERE IdSquadra1 = %s OR IdSquadra2 = %s",
            (team_id, team_id),
            fetch_one=True
        )
        
        if in_match and in_match['count'] > 0:
            return jsonify({'message': 'Cannot delete team - already in matches'}), 400
        
        # Delete team members
        db.delete('Partecipa', 'IdSquadra = %s', (team_id,))
        
        # Delete team
        db.delete('Squadre', 'Id = %s', (team_id,))
        return jsonify({'message': 'Team deleted successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# ==================== PARTITE ====================

@app.route('/api/matches', methods=['GET'])
@token_required
def get_matches(payload):
    """Get all matches"""
    try:
        result = db.select_all('Partite')
        if result is None:
            return jsonify({'message': 'Error fetching matches'}), 500
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/matches/<int:match_id>', methods=['GET'])
@token_required
def get_match(payload, match_id):
    """Get a specific match"""
    try:
        result = db.select_by_id('Partite', 'Id', match_id)
        if not result:
            return jsonify({'message': 'Match not found'}), 404
        return jsonify(result), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/matches', methods=['POST'])
@token_required
def create_match(payload):
    """Create a new match"""
    data = request.get_json()
    
    required_fields = ['Data', 'Ora', 'Turno', 'IdDocente', 'IdSquadra1', 'IdSquadra2', 'IdGioco']
    if not all(field in data for field in required_fields):
        return jsonify({'message': f'Required fields: {", ".join(required_fields)}'}), 400
    
    try:
        match_data = {
            'Data': data['Data'],
            'Ora': data['Ora'],
            'Turno': data['Turno'],
            'IdDocente': data['IdDocente'],
            'IdSquadra1': data['IdSquadra1'],
            'IdSquadra2': data['IdSquadra2'],
            'IdGioco': data['IdGioco']
        }
        
        # Optional fields
        if 'PunteggioFinale' in data:
            match_data['PunteggioFinale'] = data['PunteggioFinale']
        if 'IdSquadraVincente' in data:
            match_data['IdSquadraVincente'] = data['IdSquadraVincente']
        if 'IdCommentatore' in data:
            match_data['IdCommentatore'] = data['IdCommentatore']
        if 'IdPartitaPrecedente1' in data:
            match_data['IdPartitaPrecedente1'] = data['IdPartitaPrecedente1']
        if 'IdPartitaPrecedente2' in data:
            match_data['IdPartitaPrecedente2'] = data['IdPartitaPrecedente2']
        
        db.insert('Partite', match_data)
        return jsonify({'message': 'Match created successfully'}), 201
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/matches/<int:match_id>', methods=['PUT'])
@token_required
def update_match(payload, match_id):
    """Update a match"""
    data = request.get_json()
    
    try:
        match = db.select_by_id('Partite', 'Id', match_id)
        if not match:
            return jsonify({'message': 'Match not found'}), 404
        
        update_data = {}
        if 'Data' in data:
            update_data['Data'] = data['Data']
        if 'Ora' in data:
            update_data['Ora'] = data['Ora']
        if 'Turno' in data:
            update_data['Turno'] = data['Turno']
        if 'PunteggioFinale' in data:
            update_data['PunteggioFinale'] = data['PunteggioFinale']
        if 'IdDocente' in data:
            update_data['IdDocente'] = data['IdDocente']
        if 'IdSquadra1' in data:
            update_data['IdSquadra1'] = data['IdSquadra1']
        if 'IdSquadra2' in data:
            update_data['IdSquadra2'] = data['IdSquadra2']
        if 'IdSquadraVincente' in data:
            update_data['IdSquadraVincente'] = data['IdSquadraVincente']
        if 'IdGioco' in data:
            update_data['IdGioco'] = data['IdGioco']
        if 'IdCommentatore' in data:
            update_data['IdCommentatore'] = data['IdCommentatore']
        if 'IdPartitaPrecedente1' in data:
            update_data['IdPartitaPrecedente1'] = data['IdPartitaPrecedente1']
        if 'IdPartitaPrecedente2' in data:
            update_data['IdPartitaPrecedente2'] = data['IdPartitaPrecedente2']
        
        if not update_data:
            return jsonify({'message': 'No fields to update'}), 400
        
        db.update('Partite', update_data, 'Id = %s', (match_id,))
        return jsonify({'message': 'Match updated successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

@app.route('/api/matches/<int:match_id>', methods=['DELETE'])
@token_required
def delete_match(payload, match_id):
    """Delete a match"""
    try:
        db.delete('Partite', 'Id = %s', (match_id,))
        return jsonify({'message': 'Match deleted successfully'}), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# ==================== TABELLONE (BRACKET) ====================

@app.route('/api/bracket/<int:game_id>', methods=['GET'])
@token_required
def get_bracket(payload, game_id):
    """Get tournament bracket for a game"""
    try:
        matches = db.execute_query(
            """SELECT * FROM Partite WHERE IdGioco = %s ORDER BY 
               FIELD(Turno, 'Sedicesimi', 'Ottavi', 'Quarti', 'Semifinale', 'Finale'),
               Data, Ora""",
            (game_id,),
            fetch=True
        )
        
        if not matches:
            matches = []
        
        return jsonify({
            'game_id': game_id,
            'matches': matches
        }), 200
    except Exception as e:
        return jsonify({'message': str(e)}), 500

# ==================== ERROR HANDLERS ====================

@app.errorhandler(404)
def not_found(error):
    return jsonify({'message': 'Endpoint not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'message': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
