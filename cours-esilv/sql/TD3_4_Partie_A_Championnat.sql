-- TD3-4 : Conception de bases de donnees
-- PARTIE A - Championnat
-- Base sur les commandes du cours CMO3.
-- IMPORTANT : executer ce script une seule fois sur une base Championnat vide.
-- Les tests provoquant volontairement une erreur sont en commentaires.

-- QUESTION 1 : Creation de la base de donnees et des tables
CREATE DATABASE IF NOT EXISTS Championnat;
USE Championnat;

CREATE TABLE Stade (
    idStade INTEGER PRIMARY KEY,
    ville VARCHAR(20) NOT NULL,
    nom VARCHAR(40) NOT NULL,
    nbPlaces INTEGER,
    prixBillet FLOAT
);

CREATE TABLE Equipe (
    idEquipe INTEGER PRIMARY KEY,
    nomEquipe VARCHAR(40),
    ville VARCHAR(20),
    siteWeb VARCHAR(50),
    entraineur VARCHAR(25)
);

CREATE TABLE Joueur (
    idJoueur INTEGER PRIMARY KEY,
    idEquipe INTEGER,
    nom VARCHAR(25),
    prenom VARCHAR(25),
    dateNaissance DATE,
    FOREIGN KEY (idEquipe) REFERENCES Equipe(idEquipe)
);

CREATE TABLE Matchs (
    idMatch INTEGER PRIMARY KEY,
    idStade INTEGER NOT NULL,
    dateMatch DATE,
    idEquipe1 INTEGER NOT NULL,
    idEquipe2 INTEGER NOT NULL,
    scoreEquipe1 INTEGER,
    scoreEquipe2 INTEGER,
    nbBilletsVendus INTEGER,
    FOREIGN KEY (idStade) REFERENCES Stade(idStade),
    FOREIGN KEY (idEquipe1) REFERENCES Equipe(idEquipe),
    FOREIGN KEY (idEquipe2) REFERENCES Equipe(idEquipe)
);

-- QUESTION 2 : Insertions dans le bon ordre et verifications
INSERT INTO Stade (idStade, ville, nom, nbPlaces, prixBillet)
VALUES (1, 'Paris', 'Parc des Princes', 48000, 75.0);
SELECT * FROM Stade;

INSERT INTO Equipe (idEquipe, nomEquipe, ville, siteWeb, entraineur)
VALUES (1, 'Paris SG', 'Paris', 'www.psg.fr', 'Luis Enrique');
SELECT * FROM Equipe;

INSERT INTO Joueur (idJoueur, idEquipe, nom, prenom, dateNaissance)
VALUES (1, 1, 'Mbappé', 'Kylian', '1998-12-20');
SELECT * FROM Joueur;

-- TEST D'ERREUR QUESTION 2 : selectionner l'instruction ci-dessous
-- (sans les --), puis l'executer AVANT d'inserer l'equipe 3.
-- INSERT INTO Matchs (idMatch, idStade, dateMatch, idEquipe1,
--                     idEquipe2, scoreEquipe1, scoreEquipe2, nbBilletsVendus)
-- VALUES (1, 1, '2025-08-12', 1, 3, 2, 1, 47000);
-- Explication : erreur de cle etrangere car l'equipe d'idEquipe = 3
-- n'existe pas encore dans Equipe. La table Matchs reference Equipe.

-- QUESTION 3 : Ajouter l'equipe manquante puis reessayer
INSERT INTO Equipe (idEquipe, nomEquipe, ville, siteWeb, entraineur)
VALUES (3, 'Olympique de Marseille', 'Marseille', 'www.om.fr', 'Gennaro Gattuso');
SELECT * FROM Equipe;

INSERT INTO Matchs (idMatch, idStade, dateMatch, idEquipe1,
                    idEquipe2, scoreEquipe1, scoreEquipe2, nbBilletsVendus)
VALUES (1, 1, '2025-08-12', 1, 3, 2, 1, 47000);
SELECT * FROM Matchs;
-- Cette fois, l'insertion reussit : les equipes 1 et 3 et le stade 1 existent.

-- QUESTION 4 : Contrainte UNIQUE sur le nom de l'equipe
ALTER TABLE Equipe
ADD CONSTRAINT uq_nomEquipe UNIQUE (nomEquipe);

-- TEST D'ERREUR : executer separement sans les -- ; l'insertion doit echouer.
-- INSERT INTO Equipe (idEquipe, nomEquipe, ville, siteWeb, entraineur)
-- VALUES (4, 'Paris SG', 'Paris', 'www.exemple.fr', 'Autre entraineur');
-- Explication : UNIQUE interdit deux lignes avec le meme nomEquipe non NULL.
SELECT * FROM Equipe;

-- QUESTION 5 : Ajouter nombreButs avec valeur par defaut 0
ALTER TABLE Joueur
ADD nombreButs INTEGER DEFAULT 0;

-- Test : nombreButs est absent de la liste des colonnes de l'INSERT.
INSERT INTO Joueur (idJoueur, idEquipe, nom, prenom, dateNaissance)
VALUES (2, 3, 'Test', 'Joueur', '2000-01-01');
SELECT * FROM Joueur;
-- Pour le joueur 2, nombreButs vaut automatiquement 0.

-- QUESTION 6 : Verifier que le prix du billet est strictement superieur a 10
ALTER TABLE Stade
ADD CONSTRAINT chk_prixBillet CHECK (prixBillet > 10);

-- TEST D'ERREUR : executer separement sans les -- ; l'insertion doit echouer.
-- INSERT INTO Stade (idStade, ville, nom, nbPlaces, prixBillet)
-- VALUES (2, 'Lyon', 'Stade test', 30000, 8.0);
-- Explication : 8 n'est pas strictement superieur a 10.

-- Test VALIDE : 20 > 10, donc cette insertion reussit.
INSERT INTO Stade (idStade, ville, nom, nbPlaces, prixBillet)
VALUES (2, 'Lyon', 'Stade test', 30000, 20.0);
SELECT * FROM Stade;
