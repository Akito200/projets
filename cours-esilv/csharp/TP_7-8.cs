using System;
class Program
{
    static void AfficherTableau(int[] tableau)
    {
        if (tableau == null)
        {
            Console.WriteLine("erreur");
            return;
        }
        for (int i = 0; i < tableau.Length; i++)
        {
            Console.Write(tableau[i] + " ");
        }
        Console.WriteLine();
    }
    static void Exo1(int[,] matrice)
    {
        if (matrice == null)
        {
            Console.Write("votre matrice est null");
            return;
        }
        int lignes = matrice.GetLength(0);
        int colonnes = matrice.GetLength(1);
        if (matrice.GetLength(0) == 0 && matrice.GetLength(1) == 0)
        {
            Console.Write("votre matrice est vide");
        }
        for (int i = 0; i < matrice.GetLength(0); i++)
        {
            for (int j = 0; j < matrice.GetLength(1); j++)
            {
                Console.Write(matrice[i, j].ToString("D2"));
                if (j < matrice.GetLength(1) - 1)
                {
                    Console.Write(" ");
                }
            }
            Console.WriteLine();
        }
    }
    static int[,] Exo2(int r, int b)
    {
        int[,] matrice = new int[r, b];
        int valeur = 2;
        for (int i = 0; i < matrice.GetLength(0); i++)
        {
            for (int j = 0; j < matrice.GetLength(1); j++)
            {
                matrice[i, j] = valeur;
                valeur += 2;
            }
        }
        return matrice;
    }
    static int[] Exo3(int[,] matrice, int n)
    {
        if (matrice == null)
        {
            return null;
        }
        if (matrice.GetLength(0) == 0 || matrice.GetLength(1) == 0)
        {
            return null;
        }
        int[] colonne = new int[matrice.GetLength(0)];
        for (int i = 0; i < matrice.GetLength(0); i++)
        {
            colonne[i] = matrice[i, n];
        }
        return colonne;
    }
    static void Exo4(int[,] matrice)
    {
        if (matrice == null)
        {
            Console.WriteLine("erreur");
            return;
        }
        if (matrice.GetLength(0) == 0 || matrice.GetLength(1) == 0)
        {
            Console.WriteLine("erreur");
            return;
        }
        int[] diagonale1 = new int[matrice.GetLength(0)];
        int n = 0;
        for (int i = 0; i < matrice.GetLength(0); i++)
        {
            diagonale1[i] = matrice[i, n];
            n = n + 1;
        }
        AfficherTableau(diagonale1);
    }
    static void Exoo4(int[,] matrice)
    {
        if (matrice == null)
        {
            Console.WriteLine("erreur");
            return;
        }
        if (matrice.GetLength(0) == 0 || matrice.GetLength(1) == 0)
        {
            Console.WriteLine("erreur");
            return;
        }
        int[] diagonale1 = new int[matrice.GetLength(0)];
        int n = matrice.GetLength(1) - 1;
        for (int i = 0; i < matrice.GetLength(0); i++)
        {
            diagonale1[i] = matrice[i, n];
            n = n - 1;
        }
        AfficherTableau(diagonale1);
    }
    static int[,] Exo5(int n, int y)
    {
        if (n <= 1 || y <= 1)
        {
            return null;
        }
        int[,] matrice = new int[n, y];
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < y; j++)
            {
                matrice[i, j] = (i + 1) * (j + 1);
            }
        }
        return matrice;
    }
    static int[] Extraireligne(int[,] matrice, int n)
    {
        if (matrice == null)
        {
            return null;
        }
        if (matrice.GetLength(0) == 0 || matrice.GetLength(1) == 0)
        {
            return null;
        }
        if (n < 0 || n >= matrice.GetLength(0))
        {
            return null;
        }
        int[] ligne = new int[matrice.GetLength(1)];
        for (int i = 0; i < matrice.GetLength(1); i++)
        {
            ligne[i] = matrice[n, i];
        }
        return ligne;
    }
    static void Affichermatrice2(int[,] matrice)
    {
        if (matrice == null)
        {
            Console.WriteLine("erreur");
            return;
        }
        for (int i = 0; i < matrice.GetLength(0); i++)
        {
            Console.Write("-----");
        }
        Console.WriteLine();
        for (int i = 0; i < matrice.GetLength(0); i++)
        {
            for (int j = 0; j < matrice.GetLength(1); j++)
            {
                if (j == matrice.GetLength(1) - 1)
                {
                    Console.Write("|" + matrice[i, j].ToString("D2") + "|");
                    if (j < matrice.GetLength(1) - 1)
                    {
                        Console.Write(" ");
                    }
                }
                else
                {
                    Console.Write("|" + matrice[i, j].ToString("D2"));
                    if (j < matrice.GetLength(1) - 1)
                    {
                        Console.Write(" ");
                    }
                }
            }
            Console.WriteLine();
        }
        for (int i = 0; i < matrice.GetLength(0); i++)
        {
            Console.Write("-----");
        }
    }
    static void Main()
    {
        int[,] multiplication = Exo5(9, 10);
        Affichermatrice2(multiplication);

    }
}