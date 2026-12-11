using System;

class Program
{
    struct Point
    {
        public double x;
        public double y;
    }

    static void AfficherMatrice(int[,] matrice)
    {
        if (matrice == null)
        {
            Console.WriteLine("(matrice null)");
            return;
        }

        int lignes = matrice.GetLength(0);
        int colonnes = matrice.GetLength(1);

        if (lignes == 0 || colonnes == 0)
        {
            Console.WriteLine("(matrice vide)");
            return;
        }

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                Console.Write(matrice[i, j]);
                if (j < colonnes - 1) Console.Write(" ");
            }
            Console.WriteLine();
        }
    }

    static void AfficherTableau(int[] tab)
    {
        if (tab == null)
        {
            Console.WriteLine("null");
            return;
        }

        for (int i = 0; i < tab.Length; i++)
        {
            Console.Write(tab[i]);
            if (i < tab.Length - 1) Console.Write(" ; ");
        }
        Console.WriteLine();
    }

    static void AfficherTableauDouble(double[] tab)
    {
        if (tab == null)
        {
            Console.WriteLine("null");
            return;
        }

        for (int i = 0; i < tab.Length; i++)
        {
            Console.Write(tab[i]);
            if (i < tab.Length - 1) Console.Write(" ; ");
        }
        Console.WriteLine();
    }

    static void AfficherMatricePoints(Point[,] matrice)
    {
        if (matrice == null)
        {
            Console.WriteLine("(matrice null)");
            return;
        }

        int lignes = matrice.GetLength(0);
        int colonnes = matrice.GetLength(1);

        if (lignes == 0 || colonnes == 0)
        {
            Console.WriteLine("(matrice vide)");
            return;
        }

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                Console.Write("(" + matrice[i, j].x + "," + matrice[i, j].y + ")");
                if (j < colonnes - 1) Console.Write(" ");
            }
            Console.WriteLine();
        }
    }

    static int[] PositionMinimum(int[,] matrice)
    {
        if (matrice == null) return null;

        int lignes = matrice.GetLength(0);
        int colonnes = matrice.GetLength(1);

        if (lignes == 0 || colonnes == 0) return null;

        int min = matrice[0, 0];
        int li = 0;
        int co = 0;

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                if (matrice[i, j] < min)
                {
                    min = matrice[i, j];
                    li = i;
                    co = j;
                }
            }
        }

        return new int[] { li, co };
    }

    static bool AjouterValeur(int[,] matrice, int valeur)
    {
        if (matrice == null) return false;

        int lignes = matrice.GetLength(0);
        int colonnes = matrice.GetLength(1);

        if (lignes == 0 || colonnes == 0) return false;

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                matrice[i, j] += valeur;
            }
        }

        return true;
    }

    static int[,] AdditionnerMatrices(int[,] matrice1, int[,] matrice2)
    {
        if (matrice1 == null || matrice2 == null) return null;

        int l1 = matrice1.GetLength(0);
        int c1 = matrice1.GetLength(1);
        int l2 = matrice2.GetLength(0);
        int c2 = matrice2.GetLength(1);

        if (l1 != l2 || c1 != c2) return null;

        int[,] res = new int[l1, c1];

        for (int i = 0; i < l1; i++)
        {
            for (int j = 0; j < c1; j++)
            {
                res[i, j] = matrice1[i, j] + matrice2[i, j];
            }
        }

        return res;
    }

    static double[] calcul_moyenne_matiere(int[,] tableau2D)
    {
        if (tableau2D == null) return null;

        int lignes = tableau2D.GetLength(0);
        int colonnes = tableau2D.GetLength(1);

        if (lignes == 0 || colonnes == 0) return null;

        double[] moyennes = new double[lignes];

        for (int i = 0; i < lignes; i++)
        {
            double somme = 0;
            for (int j = 0; j < colonnes; j++)
            {
                somme += tableau2D[i, j];
            }
            moyennes[i] = somme / colonnes;
        }

        return moyennes;
    }

    static int[,] MatriceTransposee(int[,] matrice)
    {
        if (matrice == null) return null;

        int lignes = matrice.GetLength(0);
        int colonnes = matrice.GetLength(1);

        int[,] transposee = new int[colonnes, lignes];

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                transposee[j, i] = matrice[i, j];
            }
        }

        return transposee;
    }

    static int[,] ProduitMatriciel(int[,] m1, int[,] m2)
    {
        if (m1 == null || m2 == null) return null;

        int l1 = m1.GetLength(0);
        int c1 = m1.GetLength(1);
        int l2 = m2.GetLength(0);
        int c2 = m2.GetLength(1);

        if (c1 != l2) return null;

        int[,] res = new int[l1, c2];

        for (int i = 0; i < l1; i++)
        {
            for (int j = 0; j < c2; j++)
            {
                int somme = 0;
                for (int k = 0; k < c1; k++)
                {
                    somme += m1[i, k] * m2[k, j];
                }
                res[i, j] = somme;
            }
        }

        return res;
    }

    static int[] TabTriangleDroitMatrice(int[,] matrice)
    {
        if (matrice == null || matrice.GetLength(0) == 0 || matrice.GetLength(1) == 0 ||
            matrice.GetLength(0) != matrice.GetLength(1) || matrice.GetLength(0) % 2 == 0)
        {
            Console.WriteLine("Erreur: matrice null ou non carrée ou ayant un nombre de lignes pair");
            return new int[0];
        }

        int n = matrice.GetLength(0);
        int[] tab = new int[2 * n - 2];
        int p = 0;

        for (int i = 0; i < n; i++)
        {
            tab[p] = matrice[i, n - 1];
            p++;
        }

        for (int i = n - 2; i >= n / 2; i--)
        {
            tab[p] = matrice[i, i];
            p++;
        }

        for (int i = n / 2 - 1; i >= 1; i--)
        {
            tab[p] = matrice[i, n - 1 - i];
            p++;
        }

        return tab;
    }

    static int LireEntierPositif()
    {
        int n;
        do
        {
            n = Convert.ToInt32(Console.ReadLine());
        } while (n <= 0);
        return n;
    }

    static Point[,] MatricePoints()
    {
        Console.WriteLine("Entrez m :");
        int m = LireEntierPositif();
        Console.WriteLine("Entrez n :");
        int n = LireEntierPositif();

        Point[,] mat = new Point[m, n];

        for (int i = 0; i < m; i++)
        {
            for (int j = 0; j < n; j++)
            {
                Console.WriteLine("Point [" + i + "," + j + "] x :");
                mat[i, j].x = Convert.ToDouble(Console.ReadLine());
                Console.WriteLine("Point [" + i + "," + j + "] y :");
                mat[i, j].y = Convert.ToDouble(Console.ReadLine());
            }
        }

        return mat;
    }

    static double Distance(Point a, Point b)
    {
        double dx = a.x - b.x;
        double dy = a.y - b.y;
        return Math.Sqrt(dx * dx + dy * dy);
    }

    static void DistanceMinDistanceMax(Point[,] matrice, ref double min, ref double max)
    {
        if (matrice == null || matrice.GetLength(0) == 0 || matrice.GetLength(1) == 0)
        {
            min = 0;
            max = 0;
            return;
        }

        int lignes = matrice.GetLength(0);
        int colonnes = matrice.GetLength(1);
        int total = lignes * colonnes;

        if (total < 2)
        {
            min = 0;
            max = 0;
            return;
        }

        Point[] tab = new Point[total];
        int p = 0;

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                tab[p] = matrice[i, j];
                p++;
            }
        }

        min = Distance(tab[0], tab[1]);
        max = min;

        for (int i = 0; i < total; i++)
        {
            for (int j = i + 1; j < total; j++)
            {
                double d = Distance(tab[i], tab[j]);
                if (d < min) min = d;
                if (d > max) max = d;
            }
        }
    }

    static void Exo1()
    {
        int[,] m = { { 5, 4, 7 }, { 3, 1, 8 } };
        AfficherMatrice(m);
        int[] pos = PositionMinimum(m);
        if (pos != null) Console.WriteLine(pos[0] + " ; " + pos[1]);
    }

    static void Exo2()
    {
        int[,] m = { { 1, 2 }, { 3, 4 } };
        AfficherMatrice(m);
        Console.WriteLine(AjouterValeur(m, 10));
        AfficherMatrice(m);
    }

    static void Exo3()
    {
        int[,] a = { { 1, 2 }, { 3, 4 } };
        int[,] b = { { 5, 6 }, { 7, 8 } };
        int[,] c = AdditionnerMatrices(a, b);
        AfficherMatrice(c);
    }

    static void Exo4()
    {
        int[,] notes = { { 10, 12, 8 }, { 14, 16, 12 }, { 9, 11, 13 } };
        double[] moy = calcul_moyenne_matiere(notes);
        AfficherTableauDouble(moy);
    }

    static void Exo5()
    {
        int[,] m = { { 1, 2, 3 }, { 4, 5, 6 } };
        int[,] t = MatriceTransposee(m);
        AfficherMatrice(t);
    }

    static void Exo6()
    {
        int[,] m1 = { { 1, 2, 3 }, { 4, 5, 6 } };
        int[,] m2 = { { 7, 8 }, { 9, 10 }, { 11, 12 } };
        int[,] p = ProduitMatriciel(m1, m2);
        AfficherMatrice(p);
    }

    static void Exo7()
    {
        int[,] m =
        {
            { 0, 0, 0, 0, 0 },
            { 1, 1, 1, 1, 1 },
            { 2, 2, 7, 2, 2 },
            { 1, 2, 3, 4, 5 },
            { 6, 7, 8, 9, 0 }
        };
        int[] tab = TabTriangleDroitMatrice(m);
        AfficherTableau(tab);
    }

    static void Exo8()
    {
        Point[,] mat = MatricePoints();
        AfficherMatricePoints(mat);

        double min = 0;
        double max = 0;
        DistanceMinDistanceMax(mat, ref min, ref max);

        Console.WriteLine("min = " + min);
        Console.WriteLine("max = " + max);
    }

    static void Main()
    {
        Exo8();
        Console.ReadKey();
    }
}