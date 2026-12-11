using System;

class Program
{
    static bool Exo1PalindromeDeuxIndex(string mot)
    {
        if (string.IsNullOrEmpty(mot)) return false;

        int i = 0;
        int j = mot.Length - 1;
        while (i < j)
        {
            if (mot[i] != mot[j]) return false;
            i++;
            j--;
        }
        return true;
    }

    static bool Exo1PalindromeUnIndex(string mot)
    {
        if (string.IsNullOrEmpty(mot)) return false;

        for (int i = 0; i < mot.Length / 2; i++)
        {
            if (mot[i] != mot[mot.Length - 1 - i]) return false;
        }
        return true;
    }

    static int[] Exo2NouveauTableauInverse(int[] tableau)
    {
        if (tableau == null) return null;

        int[] inverse = new int[tableau.Length];
        for (int i = 0; i < tableau.Length; i++)
        {
            inverse[i] = tableau[tableau.Length - 1 - i];
        }
        return inverse;
    }

    static void AfficherTableau(int[] tableau)
    {
        if (tableau == null)
        {
            Console.WriteLine("null");
            return;
        }

        for (int i = 0; i < tableau.Length; i++)
        {
            Console.Write(tableau[i]);
            if (i < tableau.Length - 1) Console.Write(" ; ");
        }
        Console.WriteLine();
    }

    static void Exo3InverserTableau(int[] tableau)
    {
        if (tableau == null) return;

        int n = tableau.Length;
        for (int i = 0; i < n / 2; i++)
        {
            int temp = tableau[i];
            tableau[i] = tableau[n - 1 - i];
            tableau[n - 1 - i] = temp;
        }
    }

    static void Exo4AfficherEnTriangle(int[] tableau)
    {
        if (tableau == null) return;

        for (int i = 0; i < tableau.Length; i++)
        {
            for (int j = 0; j <= i; j++)
            {
                Console.Write(tableau[j]);
                if (j < i) Console.Write(" ");
            }
            Console.WriteLine();
        }
    }

    static int[] Exo5AgrandirTableau(int[] tableau, int nbSup, int valeurInit)
    {
        if (nbSup < 0) return null;

        int oldLen = (tableau == null) ? 0 : tableau.Length;
        int[] res = new int[oldLen + nbSup];

        for (int i = 0; i < oldLen; i++)
            res[i] = tableau[i];

        for (int i = oldLen; i < res.Length; i++)
            res[i] = valeurInit;

        return res;
    }

    static int[] Exo6GenererTableauAleatoire(int taille, int valeurMin, int valeurMax)
    {
        if (taille < 0) return null;

        int[] tab = new int[taille];
        Random rnd = new Random();

        for (int i = 0; i < taille; i++)
        {
            tab[i] = rnd.Next(valeurMin, valeurMax + 1);
        }
        return tab;
    }

    static int Exo7PositionMaximum(int[] tableau)
    {
        if (tableau == null || tableau.Length == 0) return -1;

        int pos = 0;
        for (int i = 1; i < tableau.Length; i++)
        {
            if (tableau[i] > tableau[pos]) pos = i;
        }
        return pos;
    }

    static bool Exo8EstPresent(int[] tableau, int valeur)
    {
        if (tableau == null) return false;

        for (int i = 0; i < tableau.Length; i++)
        {
            if (tableau[i] == valeur) return true;
        }
        return false;
    }

    static int Exo9NombreOccurrences(int[] tableau, int valeur)
    {
        if (tableau == null) return -1;

        int cpt = 0;
        for (int i = 0; i < tableau.Length; i++)
        {
            if (tableau[i] == valeur) cpt++;
        }
        return cpt;
    }

    static bool Exo10AdditionnerValeur(int[] tableau, int valeur)
    {
        if (tableau == null) return false;

        for (int i = 0; i < tableau.Length; i++)
        {
            tableau[i] += valeur;
        }
        return true;
    }

    static void Main()
    {
        int[] tab = { 1, 23, 45, 6, 7, 89 };

        Console.WriteLine("Avant :");
        AfficherTableau(tab);

        bool ok = Exo10AdditionnerValeur(tab, 10);

        Console.WriteLine("Retour (true/false) : " + ok);
        Console.WriteLine("Après :");
        AfficherTableau(tab);

        Console.ReadKey();
    }
}
