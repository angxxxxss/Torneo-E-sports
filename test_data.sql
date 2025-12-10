-- ======================================================
-- Script SQL di Test - Dati di Prova per SPA Torneo
-- ======================================================
-- IMPORTANTE: Eseguire su Aiven MySQL dopo aver creato
-- le tabelle da ml.md

-- Pulire dati precedenti (opzionale - ATTENZIONE: cancella tutto!)
-- DELETE FROM Partite;
-- DELETE FROM Partecipa;
-- DELETE FROM Squadre;
-- DELETE FROM Studenti;
-- DELETE FROM Docenti;
-- DELETE FROM Giochi;

-- ======================================================
-- 1. INSERIRE VIDEOGIOCHI
-- ======================================================

INSERT INTO Giochi (Nome, NumeroGiocatoriPerSquadra) VALUES
('FIFA 2024', 1),
('League of Legends', 5),
('Counter-Strike 2', 5),
('Valorant', 5),
('Rocket League', 3);

-- ======================================================
-- 2. INSERIRE DOCENTI (Supervisori)
-- ======================================================

INSERT INTO Docenti (Nome, Cognome, Email) VALUES
('Giovanni', 'Rossi', 'giovanni.rossi@scuola.it'),
('Maria', 'Bianchi', 'maria.bianchi@scuola.it'),
('Marco', 'Verdi', 'marco.verdi@scuola.it'),
('Laura', 'Ferrari', 'laura.ferrari@scuola.it'),
('Paolo', 'Gallo', 'paolo.gallo@scuola.it');

-- ======================================================
-- 3. INSERIRE STUDENTI (Giocatori e Commentatori)
-- ======================================================

INSERT INTO Studenti (CodiceFiscale, Nome, Cognome, Classe) VALUES
-- FIFA Players
('RSSMRA80A01H501Z', 'Mario', 'Rossi', '4A'),
('BNCNTN85B02F839K', 'Antonio', 'Bianchi', '4A'),
('VRDALX90C03L219P', 'Alessandro', 'Verdi', '4B'),

-- League of Legends Team 1
('FRRNDR88D04M423L', 'Andrea', 'Ferrari', '3A'),
('GLLPLA92E05N567M', 'Paola', 'Gallo', '3A'),
('RZZCCL87F06O789N', 'Cecilia', 'Rizzo', '3A'),
('DLDVLT91G07P012O', 'Valter', 'Del Duca', '3B'),
('MNHSTE89H08Q345P', 'Stefano', 'Monti', '3B'),

-- League of Legends Team 2
('PTRSTR93I09R678Q', 'Roberto', 'Petri', '2A'),
('SLVMRK85J10S901R', 'Marco', 'Silva', '2A'),
('BRNGNZ92K11T234S', 'Gianfranco', 'Bernini', '2A'),
('CRSGVN88L12U567T', 'Giovanni', 'Corsini', '2B'),
('DSPLCA90M13V890U', 'Luca', 'De Spaio', '2B'),

-- Counter-Strike Team
('MLNTT86N14W123V', 'Matteo', 'Malone', '4A'),
('BNVPRS84O15X456W', 'Pierluigi', 'Bonvini', '4B'),
('FBBRNO91P16Y789X', 'Bruno', 'Fabero', '3A'),
('GBRFNZ93Q17Z012Y', 'Fabrizio', 'Gabri', '3B'),
('HMRDT87R18A345Z', 'Riccardo', 'Hammerich', '2A'),

-- Valorant Team
('LMNRCL89S19B678A', 'Riccardo', 'Leonimonti', '4A'),
('NMRCHT91T20C901B', 'Chiara', 'Nieri', '4B'),
('OPHSN85U21D234C', 'Hassan', 'Oppi', '3A'),
('PQRSTUVWX22E567D', 'Valentina', 'Prati', '3B'),
('XYZTST92V23F890E', 'Testoni', 'Xylis', '2A'),

-- Rocket League Team
('ACFGTH93W24G123F', 'Gerardo', 'Accarini', '4A'),
('BDHIJK94X25H456G', 'Ilaria', 'Baldi', '4B'),
('CEJKLM95Y26I789H', 'Jacopo', 'Celi', '3A'),

-- Commentatori aggiuntivi
('DFNOPQ96Z27J012I', 'Nadia', 'De Flon', '2A'),
('EGPQRS97A28K345J', 'Quinto', 'Egger', '2B'),
('FHQRST98B29L678K', 'Roberto', 'Fhenzia', '4C');

-- ======================================================
-- 4. CREARE SQUADRE PER FIFA
-- ======================================================

-- Team 1: Team Rossi
INSERT INTO Squadre (Nome, IdGioco, IdCapitano) VALUES
('Team Rossi', 1, 1);  -- Mario è capitano

-- Aggiungere giocatore
INSERT INTO Partecipa (IdStudente, IdSquadra) VALUES
(1, 1),
(2, 1);

-- Team 2: Team Verdi
INSERT INTO Squadre (Nome, IdGioco, IdCapitano) VALUES
('Team Verdi', 1, 3);  -- Alessandro è capitano

INSERT INTO Partecipa (IdStudente, IdSquadra) VALUES
(3, 2);

-- ======================================================
-- 5. CREARE SQUADRE PER LEAGUE OF LEGENDS
-- ======================================================

INSERT INTO Squadre (Nome, IdGioco, IdCapitano) VALUES
('Drago Blu', 2, 4),      -- Andrea capitano
('Fenice Rossa', 2, 9),   -- Roberto capitano
('Tigre Nera', 2, 14);    -- Matteo capitano (CS team leader)

-- Team Drago Blu members
INSERT INTO Partecipa (IdStudente, IdSquadra) VALUES
(4, 3),
(5, 3),
(6, 3),
(7, 3),
(8, 3);

-- Team Fenice Rossa members
INSERT INTO Partecipa (IdStudente, IdSquadra) VALUES
(9, 4),
(10, 4),
(11, 4),
(12, 4),
(13, 4);

-- Team Tigre Nera members (mixed players)
INSERT INTO Partecipa (IdStudente, IdSquadra) VALUES
(15, 5),
(16, 5),
(17, 5),
(18, 5),
(19, 5);

-- ======================================================
-- 6. CREARE SQUADRE PER VALORANT
-- ======================================================

INSERT INTO Squadre (Nome, IdGioco, IdCapitano) VALUES
('Team Alpha', 4, 20),   -- Luca capitano
('Team Beta', 4, 23);    -- Hassan capitano

-- Team Alpha members
INSERT INTO Partecipa (IdStudente, IdSquadra) VALUES
(20, 6),
(21, 6),
(22, 6),
(23, 6),
(24, 6);

-- Team Beta members
INSERT INTO Partecipa (IdStudente, IdSquadra) VALUES
(25, 7),
(26, 7),
(27, 7),
(28, 7);

-- ======================================================
-- 7. CREARE SQUADRE PER ROCKET LEAGUE
-- ======================================================

INSERT INTO Squadre (Nome, IdGioco, IdCapitano) VALUES
('Booster Squad', 5, 29);  -- Gerardo capitano

INSERT INTO Partecipa (IdStudente, IdSquadra) VALUES
(29, 8),
(30, 8),
(31, 8);

-- ======================================================
-- 8. CREARE PARTITE - FIFA
-- ======================================================

INSERT INTO Partite (Data, Ora, Turno, IdDocente, IdSquadra1, IdSquadra2, IdGioco, PunteggioFinale, IdSquadraVincente, IdCommentatore) VALUES
('2024-12-15', '14:30', 'Finale', 1, 1, 2, 1, '3-2', 1, 32);

-- ======================================================
-- 9. CREARE PARTITE - LEAGUE OF LEGENDS
-- ======================================================

-- Sedicesimi
INSERT INTO Partite (Data, Ora, Turno, IdDocente, IdSquadra1, IdSquadra2, IdGioco, PunteggioFinale, IdSquadraVincente, IdCommentatore) VALUES
('2024-12-10', '15:00', 'Sedicesimi', 2, 3, 4, 2, '2-0', 3, 32),
('2024-12-10', '16:30', 'Sedicesimi', 3, 5, 3, 2, NULL, NULL, 33);

-- Ottavi
INSERT INTO Partite (Data, Ora, Turno, IdDocente, IdSquadra1, IdSquadra2, IdGioco, PunteggioFinale, IdSquadraVincente, IdCommentatore, IdPartitaPrecedente1, IdPartitaPrecedente2) VALUES
('2024-12-14', '14:00', 'Ottavi', 2, 3, 5, 2, '3-1', 3, 33, 1, 2);

-- ======================================================
-- 10. CREARE PARTITE - VALORANT
-- ======================================================

INSERT INTO Partite (Data, Ora, Turno, IdDocente, IdSquadra1, IdSquadra2, IdGioco, PunteggioFinale, IdSquadraVincente, IdCommentatore) VALUES
('2024-12-16', '18:00', 'Semifinale', 4, 6, 7, 4, '13-11', 6, 34);

-- ======================================================
-- 11. CREARE PARTITE - ROCKET LEAGUE
-- ======================================================

INSERT INTO Partite (Data, Ora, Turno, IdDocente, IdSquadra1, IdSquadra2, IdGioco, PunteggioFinale, IdSquadraVincente, IdCommentatore) VALUES
('2024-12-17', '17:00', 'Finale', 5, 8, 6, 5, '4-2', 8, 35);

-- ======================================================
-- VERIFY DATA
-- ======================================================

-- Controllare Giochi inseriti
SELECT 'Giochi:' as info;
SELECT * FROM Giochi;

-- Controllare Docenti
SELECT 'Docenti:' as info;
SELECT * FROM Docenti;

-- Controllare numero Studenti
SELECT 'Numero Studenti:' as info;
SELECT COUNT(*) as total FROM Studenti;

-- Controllare Squadre per gioco
SELECT 'Squadre per Gioco:' as info;
SELECT g.Nome as Gioco, COUNT(s.Id) as NumeroSquadre 
FROM Giochi g 
LEFT JOIN Squadre s ON g.Id = s.IdGioco 
GROUP BY g.Id, g.Nome;

-- Controllare Partite pianificate
SELECT 'Partite Pianificate:' as info;
SELECT 
    g.Nome as Gioco,
    p.Turno,
    p.Data,
    p.Ora,
    s1.Nome as Squadra1,
    s2.Nome as Squadra2,
    CASE WHEN p.IdSquadraVincente IS NOT NULL THEN s_win.Nome ELSE 'TBD' END as Vincitore
FROM Partite p
JOIN Giochi g ON p.IdGioco = g.Id
JOIN Squadre s1 ON p.IdSquadra1 = s1.Id
JOIN Squadre s2 ON p.IdSquadra2 = s2.Id
LEFT JOIN Squadre s_win ON p.IdSquadraVincente = s_win.Id
ORDER BY p.Data, p.Ora;

-- ======================================================
-- Fine script test
-- ======================================================
-- Creato: Dicembre 2024
-- Utilizzo: Popolare database Aiven con dati di prova
-- per testare la SPA completa
-- ======================================================
