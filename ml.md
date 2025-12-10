CREATE TABLE Giochi (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    NumeroGiocatoriPerSquadra INT NOT NULL,
    UNIQUE (Nome)
);

CREATE TABLE Studenti (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    CodiceFiscale VARCHAR(16) NOT NULL UNIQUE,
    Nome VARCHAR(50) NOT NULL,
    Cognome VARCHAR(50) NOT NULL,
    Classe VARCHAR(10) NOT NULL
);

CREATE TABLE Docenti (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Nome VARCHAR(50) NOT NULL,
    Cognome VARCHAR(50) NOT NULL,
    Email VARCHAR(100)
);

CREATE TABLE Squadre (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Nome VARCHAR(100) NOT NULL,
    IdGioco INT NOT NULL,
    IdCapitano INT NOT NULL,
    CONSTRAINT fk_squadre_giochi
        FOREIGN KEY (IdGioco) REFERENCES Giochi(Id),
    CONSTRAINT fk_squadre_capitano
        FOREIGN KEY (IdCapitano) REFERENCES Studenti(Id),
    CONSTRAINT uq_squadre_nome_gioco
        UNIQUE (Nome, IdGioco)
);

CREATE TABLE Partecipa (
    IdStudente INT NOT NULL,
    IdSquadra INT NOT NULL,
    PRIMARY KEY (IdStudente, IdSquadra),
    CONSTRAINT fk_partecipa_studente
        FOREIGN KEY (IdStudente) REFERENCES Studenti(Id),
    CONSTRAINT fk_partecipa_squadra
        FOREIGN KEY (IdSquadra) REFERENCES Squadre(Id)
);

CREATE TABLE Partite (
    Id INT AUTO_INCREMENT PRIMARY KEY,
    Data DATE NOT NULL,
    Ora TIME NOT NULL,
    Turno VARCHAR(20) NOT NULL,                -- Sedicesimi, Ottavi, Quarti, ecc.
    PunteggioFinale VARCHAR(20),               -- es. "2-1", "3-0"
    IdDocente INT NOT NULL,
    IdSquadra1 INT NOT NULL,
    IdSquadra2 INT NOT NULL,
    IdSquadraVincente INT,
    IdGioco INT NOT NULL,
    IdCommentatore INT,
    IdPartitaPrecedente1 INT,
    IdPartitaPrecedente2 INT,
    CONSTRAINT fk_partite_docente
        FOREIGN KEY (IdDocente) REFERENCES Docenti(Id),
    CONSTRAINT fk_partite_sq1
        FOREIGN KEY (IdSquadra1) REFERENCES Squadre(Id),
    CONSTRAINT fk_partite_sq2
        FOREIGN KEY (IdSquadra2) REFERENCES Squadre(Id),
    CONSTRAINT fk_partite_sq_vinc
        FOREIGN KEY (IdSquadraVincente) REFERENCES Squadre(Id),
    CONSTRAINT fk_partite_gioco
        FOREIGN KEY (IdGioco) REFERENCES Giochi(Id),
    CONSTRAINT fk_partite_commentatore
        FOREIGN KEY (IdCommentatore) REFERENCES Studenti(Id),
    CONSTRAINT fk_partite_prev1
        FOREIGN KEY (IdPartitaPrecedente1) REFERENCES Partite(Id),
    CONSTRAINT fk_partite_prev2
        FOREIGN KEY (IdPartitaPrecedente2) REFERENCES Partite(Id)
);