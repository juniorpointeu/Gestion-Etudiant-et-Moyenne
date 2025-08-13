// ================================
// Variables globales et constantes
// ================================
let etudiants = []; // Tableau principal

// Récupération des éléments DOM
const formAjout = document.getElementById('form-ajout-etudiant');
const tableEtudiants = document.querySelector('#table-etudiants tbody');
const selectEtudiant = document.getElementById('select-etudiant');
const btnEnregistrerNotes = document.getElementById('btn-enregistrer-notes');

// ================================
// Fonctions Utilitaires
// ================================

// Sauvegarde dans localStorage
function sauvegarderEtudiants() {
    localStorage.setItem('etudiants', JSON.stringify(etudiants));
}

// Chargement depuis localStorage
function chargerEtudiants() {
    const data = localStorage.getItem('etudiants');
    if (data) {
        etudiants = JSON.parse(data);
        afficherEtudiants();
        peuplerSelectEtudiant();
    }
}

// ================================
// Fonctions CRUD Étudiants
// ================================

// Ajouter un étudiant
function ajouterEtudiant(event) {
    event.preventDefault();

    // Récupération des valeurs du formulaire
    const nom = document.getElementById('nom').value.trim();
    const prenom = document.getElementById('prenom').value.trim();
    const numero = document.getElementById('numero').value.trim();
    const email = document.getElementById('email').value.trim();

    // Validation basique
    if (!nom || !prenom || !numero || !email) {
        alert("Veuillez remplir tous les champs.");
        return;
    }

    // Création de l'objet étudiant
    const nouvelEtudiant = {
        id: Date.now(), // ID unique
        nom,
        prenom,
        numeroEtudiant: numero,
        email,
        notes: {} // Stockera les notes par matière
    };

    // Ajout au tableau
    etudiants.push(nouvelEtudiant);

    // Mise à jour du stockage
    sauvegarderEtudiants();

    // Rafraîchir l'affichage
    afficherEtudiants();
    peuplerSelectEtudiant();

    // Reset du formulaire
    formAjout.reset();

    showToast("Étudiant ajouté avec succès ✅", "success");
}

// Afficher la liste des étudiants avec option de filtre
function afficherEtudiants(filtre = "") {
    tableEtudiants.innerHTML = "";

    etudiants
        .filter(etudiant => {
            const texteRecherche = filtre.toLowerCase();
            return (
                etudiant.nom.toLowerCase().includes(texteRecherche) ||
                etudiant.prenom.toLowerCase().includes(texteRecherche) ||
                etudiant.numeroEtudiant.toLowerCase().includes(texteRecherche)
            );
        })
        .forEach(etudiant => {
            const ligne = document.createElement('tr');

            ligne.innerHTML = `
                <td>${etudiant.nom}</td>
                <td>${etudiant.prenom}</td>
                <td>${etudiant.numeroEtudiant}</td>
                <td>${etudiant.email}</td>
                <td>
                    <button class="btn-supprimer" onclick="supprimerEtudiant(${etudiant.id})">
                        Supprimer
                    </button>
                </td>
            `;

            tableEtudiants.appendChild(ligne);
        });
}

// Événement recherche
document.getElementById('recherche-etudiant').addEventListener('input', (e) => {
    afficherEtudiants(e.target.value);
});


// Supprimer un étudiant
function supprimerEtudiant(id) {
    if (confirm("Voulez-vous vraiment supprimer cet étudiant ?")) {
        etudiants = etudiants.filter(e => e.id !== id);
        sauvegarderEtudiants();
        afficherEtudiants();
        peuplerSelectEtudiant();
        showToast("Étudiant supprimé ❌", "error");

    }
}

// ================================
// Fonctions Gestion des Notes
// ================================

// Remplir le select des étudiants
function peuplerSelectEtudiant() {
    selectEtudiant.innerHTML = `<option value="">-- Choisir --</option>`;
    etudiants.forEach(etudiant => {
        const option = document.createElement('option');
        option.value = etudiant.id;
        option.textContent = `${etudiant.prenom} ${etudiant.nom}`;
        selectEtudiant.appendChild(option);
    });
}

// Saisir les notes
function saisirNotes() {
    const id = parseInt(selectEtudiant.value);
    if (!id) {
        alert("Veuillez sélectionner un étudiant.");
        return;
    }

    // Récupération des notes
    const noteAnalyse = parseFloat(document.getElementById('note-analyse').value);
    const notePoo = parseFloat(document.getElementById('note-poo').value);
    const noteBdd = parseFloat(document.getElementById('note-bdd').value);
    const noteGp = parseFloat(document.getElementById('note-gp').value);
    const noteTql = parseFloat(document.getElementById('note-tql').value);

    // Validation des notes
    const toutesNotes = [noteAnalyse, notePoo, noteBdd, noteGp, noteTql];
    if (toutesNotes.some(n => isNaN(n) || n < 0 || n > 20)) {
        alert("Veuillez entrer des notes valides (0 à 20).");
        return;
    }

    // Trouver l'étudiant
    const etudiant = etudiants.find(e => e.id === id);
    if (!etudiant) {
        alert("Étudiant introuvable.");
        return;
    }

    // Sauvegarde des notes
    etudiant.notes = {
        "Analyse et Conception": noteAnalyse,
        "Programmation Orientée Objet": notePoo,
        "Base de Données": noteBdd,
        "Gestion de Projet": noteGp,
        "Tests et Qualité Logicielle": noteTql
    };

    // Mise à jour du stockage
    sauvegarderEtudiants();

    alert("Notes enregistrées avec succès !");

    showToast("Notes enregistrées 📚", "success");
}

// ================================
// Événements
// ================================
formAjout.addEventListener('submit', ajouterEtudiant);
btnEnregistrerNotes.addEventListener('click', saisirNotes);

// Charger les données au démarrage
window.addEventListener('load', chargerEtudiants);


// ================================
// Coefficients des matières
// ================================
const coefficients = {
    "Analyse et Conception": 3,
    "Programmation Orientée Objet": 2,
    "Base de Données": 2,
    "Gestion de Projet": 2,
    "Tests et Qualité Logicielle": 1
};

// ================================
// Calcul et affichage des moyennes
// ================================
function calculerMoyennes() {
    const tableMoyennes = document.querySelector('#table-moyennes tbody');
    tableMoyennes.innerHTML = "";

    etudiants.forEach(etudiant => {
        const ligne = document.createElement('tr');
        let moyenne = "Non calculable";

        if (etudiant.notes && Object.keys(etudiant.notes).length === Object.keys(coefficients).length) {
            // Vérifier que toutes les notes existent et sont valides
            const notesCompletes = Object.values(etudiant.notes).every(
                note => typeof note === "number" && note >= 0 && note <= 20
            );

            if (notesCompletes) {
                let total = 0;
                let sommeCoef = 0;
                for (let matiere in coefficients) {
                    total += etudiant.notes[matiere] * coefficients[matiere];
                    sommeCoef += coefficients[matiere];
                }
                moyenne = Math.round((total / sommeCoef) * 100) / 100; // Arrondi 2 décimales
            }
        }

        ligne.innerHTML = `
            <td>${etudiant.nom}</td>
            <td>${etudiant.prenom}</td>
            <td>${moyenne}</td>
        `;

        tableMoyennes.appendChild(ligne);
    });

    showToast("Moyennes calculées 📊", "info");
}

// ================================
// Événement bouton calcul
// ================================
document.getElementById('btn-calculer-moyennes')
    .addEventListener('click', calculerMoyennes);


    // ================================
// Fonction Toast Notification
// ================================
function showToast(message, type = "info") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    // Forcer reflow pour activer l'animation
    setTimeout(() => {
        toast.classList.add('show');
    }, 10);

    // Retirer le toast après 3 secondes
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => container.removeChild(toast), 400);
    }, 3000);
}


// ================================
// Export CSV
// ================================
function exporterCSV() {
    if (etudiants.length === 0) {
        showToast("Aucun étudiant à exporter ❗", "error");
        return;
    }

    // Entêtes du CSV
    let csvContent = "Nom,Prénom,Moyenne\n";

    etudiants.forEach(etudiant => {
        let moyenne = "Non calculable";

        if (etudiant.notes && Object.keys(etudiant.notes).length === Object.keys(coefficients).length) {
            const notesCompletes = Object.values(etudiant.notes).every(
                note => typeof note === "number" && note >= 0 && note <= 20
            );
            if (notesCompletes) {
                let total = 0;
                let sommeCoef = 0;
                for (let matiere in coefficients) {
                    total += etudiant.notes[matiere] * coefficients[matiere];
                    sommeCoef += coefficients[matiere];
                }
                moyenne = Math.round((total / sommeCoef) * 100) / 100;
            }
        }

        csvContent += `${etudiant.nom},${etudiant.prenom},${moyenne}\n`;
    });

    // Création du blob et téléchargement
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "etudiants_moyennes.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Fichier CSV exporté 📂", "success");
}

document.getElementById('btn-export-csv')
    .addEventListener('click', exporterCSV);
