using System;
using System.Threading;

class Program
{
    static int[,] InitialiserDamier(int lignes, int colonnes)
    {
        int[,] damier = new int[lignes, colonnes];
        Random rnd = new Random();

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                damier[i, j] = rnd.Next(2);
            }
        }

        return damier;
    }

    static void AfficherDamier(int[,] damier)
    {
        int lignes = damier.GetLength(0);
        int colonnes = damier.GetLength(1);

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                if (damier[i, j] == 1)
                    Console.Write("* ");
                else
                    Console.Write("- ");
            }
            Console.WriteLine();
        }
        Console.WriteLine();
    }

    static int CompterVoisinsVivants(int[,] damier, int x, int y)
    {
        int lignes = damier.GetLength(0);
        int colonnes = damier.GetLength(1);
        int count = 0;

        for (int i = x - 1; i <= x + 1; i++)
        {
            for (int j = y - 1; j <= y + 1; j++)
            {
                if (i == x && j == y) continue;

                if (i >= 0 && i < lignes && j >= 0 && j < colonnes)
                {
                    if (damier[i, j] == 1) count++;
                }
            }
        }

        return count;
    }

    static int[,] GenerationSuivante(int[,] damier)
    {
        int lignes = damier.GetLength(0);
        int colonnes = damier.GetLength(1);
        int[,] nouveau = new int[lignes, colonnes];

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                int voisins = CompterVoisinsVivants(damier, i, j);

                if (damier[i, j] == 1)
                {
                    if (voisins == 2 || voisins == 3)
                        nouveau[i, j] = 1;
                    else
                        nouveau[i, j] = 0;
                }
                else
                {
                    if (voisins == 3)
                        nouveau[i, j] = 1;
                    else
                        nouveau[i, j] = 0;
                }
            }
        }

        return nouveau;
    }

    static void Copier(int[,] source, int[,] cible)
    {
        int lignes = source.GetLength(0);
        int colonnes = source.GetLength(1);

        for (int i = 0; i < lignes; i++)
        {
            for (int j = 0; j < colonnes; j++)
            {
                cible[i, j] = source[i, j];
            }
        }
    }

    static void Main()
    {
        int lignes = 10;
        int colonnes = 10;

        Console.WriteLine("Nombre de cycles :");
        int cycles = Convert.ToInt32(Console.ReadLine());

        int[,] damier = InitialiserDamier(lignes, colonnes);

        for (int c = 0; c < cycles; c++)
        {
            Console.Clear();
            AfficherDamier(damier);

            int[,] nouveau = GenerationSuivante(damier);
            Copier(nouveau, damier);

            Thread.Sleep(1000);
        }

        Console.ReadKey();
    }
}