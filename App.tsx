
import { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type CarteDepenseProps = {
  depense: Depense;
  onValider: (id: number) => void;
  onModifier: (depense: Depense) => void;
  onSupprimer: (id: number) => void;
};

function CarteDepense({
  depense,
  onValider,
  onModifier,
  onSupprimer,
}: CarteDepenseProps) {
  return (
    <View style={styles.carte}>
      <Text style={styles.titreCarte}>
        {depense.libelle} : {depense.montant} MAD
      </Text>

      <Text style={styles.info}>
        {depense.categorie} |{' '}
        {depense.validee ? 'Validée' : 'En attente'}
      </Text>

      <View style={styles.actions}>
        <Pressable
          onPress={() => onValider(depense.id)}
          style={styles.boutonClair}
        >
          <Text style={styles.texteClair}>
            {depense.validee ? 'En attente' : 'Valider'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onModifier(depense)}
          style={styles.boutonClair}
        >
          <Text style={styles.texteClair}>Modifier</Text>
        </Pressable>

        <Pressable
          onPress={() => onSupprimer(depense.id)}
          style={styles.boutonSupprimer}
        >
          <Text style={styles.texteSupprimer}>Supprimer</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');

  const [message, setMessage] = useState('');

  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const prochainId = useRef(5);

  const [idModification, setIdModification] = useState<number | null>(null);

  const [filtre, setFiltre] = useState<'Toutes' | 'En attente'>('Toutes');


  const total = depenses.reduce(
    (somme, d) => somme + d.montant,
    0
  );

  const totalValide = depenses
    .filter((d) => d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const totalAttente = depenses
    .filter((d) => !d.validee)
    .reduce((somme, d) => somme + d.montant, 0);

  const budgetRestant = 200 - total;

  const nombreDepenses = depenses.length;

  function reinitialiser() {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setIdModification(null);
  }

  function enregistrer() {
    const nom = libelle.trim();
    const montantNormalise = montant.trim().replace(',', '.');

    if (nom.length === 0) {
      setMessage('Veuillez saisir un libellé.');
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(montantNormalise)) {
      setMessage('Montant invalide : maximum deux chiffres après la virgule.');
      return;
    }

    const valeur = Number(montantNormalise);

    if (!Number.isFinite(valeur) || valeur <= 0) {
      setMessage('Le montant doit être supérieur à zéro.');
      return;
    }

    if (idModification === null) {
      const nouvelleDepense: Depense = {
        id: prochainId.current++,
        libelle: nom,
        montant: valeur,
        categorie: categorie,
        validee: false,
      };

      setDepenses((avant) => [...avant, nouvelleDepense]);
      setMessage('Dépense ajoutée avec succès.');
    } else {
      setDepenses((avant) =>
        avant.map((d) =>
          d.id === idModification
            ? {
                ...d,
                libelle: nom,
                montant: valeur,
                categorie: categorie,
              }
            : d
        )
      );

      setMessage('Dépense modifiée avec succès.');
    }

    reinitialiser();
  }

  function changerStatut(id: number) {
    setDepenses((avant) =>
      avant.map((d) =>
        d.id === id
          ? { ...d, validee: !d.validee }
          : d
      )
    );

    setMessage('Statut mis à jour.');
  }

  function commencerModification(depense: Depense) {
    setLibelle(depense.libelle);
    setMontant(String(depense.montant));
    setCategorie(depense.categorie);
    setIdModification(depense.id);
    setMessage('');
  }

  function annulerModification() {
    reinitialiser();
    setMessage('Modification annulée.');
  }

  function supprimer(id: number) {
    setDepenses((avant) =>
      avant.filter((d) => d.id !== id)
    );

    if (idModification === id) {
      reinitialiser();
    }

    setMessage('Dépense supprimée.');
  }

  const depensesVisibles =
    filtre === 'Toutes'
      ? depenses
      : depenses.filter((d) => !d.validee);

  return (
    <View style={styles.page}>
      <FlatList
        data={depensesVisibles}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <CarteDepense
            depense={item}
            onValider={changerStatut}
            onModifier={commencerModification}
            onSupprimer={supprimer}
          />
        )}
        ListHeaderComponent={
          <View>
            <Text style={styles.titre}>CampusBudget</Text>
            <Text style={styles.sousTitre}>
              Mes dépenses étudiantes
            </Text>

            {/* Statistiques */}
            <View style={styles.statistiques}>
              <Text style={styles.stat}>
                Nombre de dépenses : {nombreDepenses}
              </Text>

              <Text style={styles.stat}>
                Total : {total.toFixed(2)} MAD
              </Text>

              <Text style={styles.stat}>
                Validé : {totalValide.toFixed(2)} MAD
              </Text>

              <Text style={styles.stat}>
                En attente : {totalAttente.toFixed(2)} MAD
              </Text>

              <Text style={styles.stat}>
                {budgetRestant >= 0
                  ? `Budget restant : ${budgetRestant.toFixed(2)} MAD`
                  : `Budget dépassé de ${Math.abs(budgetRestant).toFixed(2)} MAD`}
              </Text>
            </View>

            {/* Formulaire */}
            <Text style={styles.label}>Libellé</Text>
            <TextInput
              accessibilityLabel="Libellé de la dépense"
              placeholder="Ex : Cahier"
              value={libelle}
              onChangeText={setLibelle}
              style={styles.champ}
            />

            <Text style={styles.label}>Montant (MAD)</Text>
            <TextInput
              accessibilityLabel="Montant de la dépense"
              placeholder="Ex : 35 ou 12,5"
              value={montant}
              onChangeText={setMontant}
              keyboardType="decimal-pad"
              style={styles.champ}
            />

            {/* Catégories */}
            <Text style={styles.label}>Catégorie</Text>

            <View style={styles.actions}>
              {(['Cours', 'Transport', 'Vie'] as Categorie[]).map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategorie(c)}
                  style={[
                    styles.boutonClair,
                    categorie === c && styles.selectionne,
                  ]}
                >
                  <Text style={styles.texteClair}>{c}</Text>
                </Pressable>
              ))}
            </View>

            {/* Enregistrer */}
            <Pressable
              onPress={enregistrer}
              style={styles.boutonPrincipal}
            >
              <Text style={styles.texteBouton}>
                {idModification === null ? 'Ajouter' : 'Enregistrer'}
              </Text>
            </Pressable>

            {idModification !== null && (
              <Pressable
                onPress={annulerModification}
                style={styles.boutonAnnuler}
              >
                <Text style={styles.texteClair}>Annuler</Text>
              </Pressable>
            )}

            {message.length > 0 && (
              <Text style={styles.message}>{message}</Text>
            )}

            {/* Filtres */}
            <Text style={styles.label}>Filtrer les dépenses</Text>

            <View style={styles.actions}>
              {(['Toutes', 'En attente'] as const).map((f) => (
                <Pressable
                  key={f}
                  onPress={() => setFiltre(f)}
                  style={[
                    styles.boutonClair,
                    filtre === f && styles.selectionne,
                  ]}
                >
                  <Text style={styles.texteClair}>{f}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Liste des dépenses</Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.vide}>
            Aucune dépense pour le moment.
          </Text>
        }
        contentContainerStyle={styles.contenu}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#F2F7FD',
    paddingTop: 45,
  },
  contenu: {
    paddingHorizontal: 18,
    paddingBottom: 32,
  },
  titre: {
    fontSize: 29,
    fontWeight: '700',
    color: '#00235C',
    /*textAlign: 'center',kount ba4i ndir had cmd bach t tcentre titre dail app me ma9rinahach☺️😉*/
  },
  sousTitre: {
    fontSize: 15,
    color: '#566278',
    marginBottom: 15,
  },
  statistiques: {
    backgroundColor: '#DDEBFF',
    padding: 13,
    borderRadius: 10,
    marginBottom: 18,
  },
  stat: {
    fontSize: 14,
    color: '#00235C',
    fontWeight: '600',
    marginBottom: 5,
  },
  label: {
    color: '#00235C',
    fontWeight: '700',
    marginBottom: 7,
    marginTop: 10,
  },
  champ: {
    borderWidth: 1,
    borderColor: '#B8CEE8',
    borderRadius: 9,
    backgroundColor: 'white',
    paddingHorizontal: 13,
    paddingVertical: 12,
    fontSize: 16,
    color: '#00235C',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  boutonPrincipal: {
    backgroundColor: '#003796',
    borderRadius: 9,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 5,
  },
  texteBouton: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  boutonClair: {
    backgroundColor: '#E7F0FF',
    borderRadius: 7,
    paddingHorizontal: 11,
    paddingVertical: 9,
    marginRight: 8,
    marginBottom: 5,
  },
  selectionne: {
    backgroundColor: '#B8D4FF',
    borderWidth: 1,
    borderColor: '#003796',
  },
  texteClair: {
    color: '#003796',
    fontWeight: '600',
  },
  boutonSupprimer: {
    backgroundColor: '#FCE8E8',
    borderRadius: 7,
    paddingHorizontal: 11,
    paddingVertical: 9,
    marginRight: 8,
    marginBottom: 5,
  },
  texteSupprimer: {
    color: '#B42318',
    fontWeight: '600',
  },
  boutonAnnuler: {
    backgroundColor: '#E7F0FF',
    borderRadius: 9,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  carte: {
    backgroundColor: 'white',
    borderRadius: 11,
    padding: 14,
    marginBottom: 11,
    borderWidth: 1,
    borderColor: '#DAE6F5',
  },
  titreCarte: {
    fontSize: 17,
    color: '#00235C',
    fontWeight: '700',
    marginBottom: 5,
  },
  info: {
    color: '#566278',
    marginBottom: 10,
  },
  message: {
    color: '#8C4D00',
    marginTop: 8,
    fontSize: 13,
  },
  vide: {
    textAlign: 'center',
    color: '#566278',
    marginTop: 25,
  },
});
