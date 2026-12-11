using System;

class Program
{
    static bool[] CreerTasAllumettes(int taille)
    {
        if (taille < 0) return null;

        bool[] tas = new bool[taille];
        for (int i = 0; i < tas.Length; i++)
        {
            tas[i] = true;
        }
        return tas;
    }

    static void AfficherTasAllumettes(bool[] tasAllumettes)
    {
        if (tasAllumettes == null || tasAllumettes.Length == 0)
        {
            Console.WriteLine("(tas vide)");
            return;
        }

        for (int i = 0; i < tasAllumettes.Length; i++)
        {
            Console.Write((i + 1) + " ");
        }
        Console.WriteLine();

        for (int i = 0; i < tasAllumettes.Length; i++)
        {
            Console.Write("--");
        }
        Console.WriteLine("-");

        for (int i = 0; i < tasAllumettes.Length; i++)
        {
            if (tasAllumettes[i])
                Console.Write("|*");
            else
                Console.Write("| ");
        }
        Console.WriteLine("|");

        for (int i = 0; i < tasAllumettes.Length; i++)
        {
            Console.Write("--");
        }
        Console.WriteLine("-");
    }

    static bool PositionValide(bool[] tableau, int index)
    {
        if (tableau == null || tableau.Length == 0) return false;
        return index >= 0 && index < tableau.Length;
    }

    static bool RetirerUneAllumette(bool[] tasAllumettes, int index)
    {
        if (!PositionValide(tasAllumettes, index)) return false;
        if (tasAllumettes[index] == false) return false;

        tasAllumettes[index] = false;
        return true;
    }

    static int NombreAllumettesRestantes(bool[] tasAllumettes)
    {
        if (tasAllumettes == null || tasAllumettes.Length == 0) return 0;

        int c = 0;
        for (int i = 0; i < tasAllumettes.Length; i++)
        {
            if (tasAllumettes[i]) c++;
        }
        return c;
    }

    static int DemanderNombreAllumettesARetirer(int max)
    {
        int n;
        do
        {
            Console.Write("Saisir un nombre entre 1 et " + max + " allumettes à retirer : ");
            n = Convert.ToInt32(Console.ReadLine());
        } while (n < 1 || n > max);

        return n;
    }

    static bool PartieGagnee(bool[] tasAllumettes)
    {
        if (tasAllumettes == null || tasAllumettes.Length == 0) return false;
        return NombreAllumettesRestantes(tasAllumettes) == 1;
    }

    static bool PartiePerdue(bool[] tasAllumettes)
    {
        if (tasAllumettes == null || tasAllumettes.Length == 0) return true;
        return NombreAllumettesRestantes(tasAllumettes) == 0;
    }

    static bool FinPartie(bool[] tasAllumettes)
    {
        return PartieGagnee(tasAllumettes) || PartiePerdue(tasAllumettes);
    }

    static void Exo1()
    {
        bool[] allumettes = CreerTasAllumettes(12);
        AfficherTasAllumettes(allumettes);

        if (allumettes != null && allumettes.Length > 10)
        {
            allumettes[3] = false;
            allumettes[6] = false;
            allumettes[10] = false;
        }

        AfficherTasAllumettes(allumettes);
    }

    static void Exo2()
    {
        bool[] allumettes = CreerTasAllumettes(8);
        AfficherTasAllumettes(allumettes);

        Console.WriteLine(PositionValide(allumettes, 0));
        Console.WriteLine(PositionValide(allumettes, 7));
        Console.WriteLine(PositionValide(allumettes, 8));

        Console.WriteLine(RetirerUneAllumette(allumettes, 2));
        Console.WriteLine(RetirerUneAllumette(allumettes, 2));

        Console.WriteLine(NombreAllumettesRestantes(allumettes));
        AfficherTasAllumettes(allumettes);
    }

    static void Exo3()
    {
        bool[] allumettes = CreerTasAllumettes(8);
        AfficherTasAllumettes(allumettes);

        int noJoueur = 0;

        while (!FinPartie(allumettes))
        {
            noJoueur = (noJoueur % 2) + 1;

            Console.Write("C'est au tour du joueur ");
            Console.WriteLine(noJoueur);

            int restantes = NombreAllumettesRestantes(allumettes);
            int max = restantes < 3 ? restantes : 3;

            int nb = DemanderNombreAllumettesARetirer(max);

            for (int k = 1; k <= nb; k++)
            {
                bool ok = false;
                while (!ok)
                {
                    Console.Write("Saisir la position où prendre l'allumette " + k + " : ");
                    int pos = Convert.ToInt32(Console.ReadLine());
                    ok = RetirerUneAllumette(allumettes, pos - 1);
                }
                AfficherTasAllumettes(allumettes);
            }

            Console.WriteLine();
        }

        Console.Write("Le joueur ");
        Console.Write(noJoueur);
        if (PartieGagnee(allumettes))
            Console.WriteLine(" a gagné !");
        else
            Console.WriteLine(" a perdu :-(");
    }

    static void Main(string[] args)
    {
        Exo3();
        Console.ReadKey();
    }
}
