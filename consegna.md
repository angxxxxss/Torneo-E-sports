Specifica delle Richieste per la Realizzazione della SPA Amministrativa
Gestione Torneo di E-Sports a Eliminazione Diretta
1. Obiettivo della SPA
La SPA deve consentire al personale autorizzato (amministratori) di gestire in modo completo i dati relativi al torneo di E-Sports.
 L’applicazione deve interfacciarsi tramite chiamate HTTP a un server API REST sviluppato separatamente.
 Il server API gestisce tutte le operazioni CRUD sul database MySQL progettato dagli studenti.
La SPA deve essere completamente client-side, sviluppata con JavaScript o un framework scelto dalla classe (es. Angular, React, Vue).

2. Funzionalità Richieste
2.1 Autenticazione Amministratori
Sistema di login per gli amministratori (username + password).


Gestione della sessione lato client (token JWT o sessione gestita dal backend).


Logout.


(Le tabelle utenti e la logica di autenticazione sono esterne al modello progettato dagli studenti, ma necessarie per l’applicazione.)

2.2 Gestione Videogiochi
Gli amministratori devono poter:
Inserire un nuovo videogioco con il numero esatto di giocatori per squadra.


Visualizzare la lista dei videogiochi.


Modificare un videogioco esistente (es. nome, numero giocatori).


Eliminare un videogioco (solo se non ci sono squadre collegate).



2.3 Gestione Studenti Partecipanti
Funzionalità:
Inserimento studente (codice fiscale, nome, cognome, classe).


Ricerca e visualizzazione elenco studenti.


Modifica dei dati anagrafici.


Eliminazione studente (solo se non partecipa come giocatore o commentatore).



2.4 Gestione Squadre
La SPA deve permettere:
Creazione squadra con:


nome squadra (unico per videogioco)


gioco di appartenenza


elenco degli studenti membri


nomina del capitano


Visualizzazione elenco squadre per videogioco.


Dettaglio squadra (componenti + capitano).


Modifica dei componenti o del capitano.


Eliminazione squadra (solo se non è ancora stata inserita in partite).


Vincoli da rispettare lato client e segnalare in UI:
Numero di giocatori = numero richiesto dal videogioco.


Uno studente può partecipare a una sola squadra per videogioco.


Nome squadra unico all’interno del videogioco.



2.5 Gestione Docenti Supervisori
Funzionalità richieste:
Inserimento docente (nome, cognome).


Elenco e ricerca.


Modifica dati.


Eliminazione docente (solo se non assegnato a partite già registrate).



2.6 Gestione Partite del Torneo
Questa è la parte più complessa della SPA.
La SPA deve permettere di:
A. Pianificare una partita
Selezione del videogioco.


Selezione del round (Sedicesimi, Ottavi, Quarti, Semifinale, Finale).


Scelta delle due squadre che si affrontano.


Selezione data e ora.


Assegnazione:


docente supervisore


eventuale studente commentatore


Registrazione partite da cui provengono le due squadre
 (solo se round successivo al primo turno).


B. Gestione dei Risultati
Inserire o modificare il punteggio finale.


Indicare la squadra vincitrice.


Aggiornare automaticamente la coerenza del tabellone (es. impedire di assegnare vincitori incoerenti).


C. Visualizzazione Tabellone
La SPA deve includere:
Un componente che mostri il tabellone del torneo per gioco,
 visualizzando round e progressioni.


Collegamenti alle schede delle partite.



2.7 Collegamenti Tra Partite
La SPA deve prevedere un’interfaccia per:
Indicare da quali partite del turno precedente derivano le due squadre (se non determinate automaticamente dal risultato).


Navigare avanti e indietro nel percorso di una squadra fino alla finale.



3. Struttura delle API Che la SPA Deve Utilizzare
La SPA non implementa l’API ma deve utilizzarla.
 Si richiede quindi lo svoluppo di un server API REST che fornisca i seguenti endpoint RESTful:
Videogiochi
GET /games


POST /games


GET /games/{id}


PUT /games/{id}


DELETE /games/{id}


Studenti
GET /students


POST /students


PUT /students/{cf}


DELETE /students/{cf}


Squadre
GET /teams


POST /teams


GET /teams/{id}


PUT /teams/{id}


DELETE /teams/{id}


Docenti
GET /teachers


POST /teachers


PUT /teachers/{id}


DELETE /teachers/{id}


Partite
GET /matches


POST /matches


GET /matches/{id}


PUT /matches/{id}


DELETE /matches/{id}


Tabellone
GET /bracket/{game_id}


Autenticazione
POST /auth/login


POST /auth/logout


(Le rotte possono essere modificate se il gruppo sviluppatore decide convenzioni diverse.)

4. Requisiti Tecnici della SPA
4.1 Generali
Applicazione a pagina singola (SPA).


Interfaccia responsive.


Validazione dei dati lato client.


Gestione errori server con messaggi chiari (es. violazioni vincoli).


4.2 Tecnologie
A scelta degli studenti per quanto riguarda il frontend, Flask per quanto riguarda il backend.
4.3 Sicurezza
Gestione token di autenticazione.


Blocco funzioni ad utenti non loggati.


Evitare invio di dati sensibili non necessari.



5. Requisiti di Usabilità
Menu di navigazione chiaro:


Videogiochi


Studenti


Squadre


Docenti


Partite


Tabellone


Logout


Tabelle filtrabili e ordinabili.


Moduli con messaggi di validazione immediati.


Componenti di selezione (dropdown, combo, searchbox) con gestione di elenchi lunghi.


Visualizzazioni grafiche intuitive per tabellone e round.



6. Requisiti di Coerenza con il Modello Relazionale
La SPA deve rispettare i vincoli del modello progettato:
Coerenza tra round e partite precedenti.


Coerenza tra squadre e videogioco.


Unicità di nome squadra per ogni videogioco.


Consistenza dei punteggi e vincitori.


Cardinalità rispettate in tutte le operazioni CRUD.



7. Requisiti per la Consegna del Lavoro
Gli studenti devono consegnare:
Codice sorgente della SPA.
Codice sorgente server API


File di configurazione (package.json, ecc.).


Documentazione minima con:


architettura componenti


elenco API utilizzate


flusso di autenticazione


screenshot principali


Eventuale script SQL per dati di prova (non parte del progetto logico, ma utile alla SPA).

quando si carica l'elenco dei giochi, carichiamo anche un immagine del gioco