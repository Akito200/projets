using System;
using System.Diagnostics;

class Program
{
    static void Main(string[] args)
    {
        int[] tab = { 1, 2, 3, 5, 4 };
        int[] tab2 = { 5, 2, 3, 8, 1, 4 };

        Console.WriteLine("Out : " + String.Join(" ", BubbleSort(tab)));
        Console.WriteLine("Out : " + String.Join(" ", BubbleSort(tab2)));

        int size = 50000;
        Random rnd = new Random(1337);
        Stopwatch stopwatch = new Stopwatch();
        int[] tabBenchmark = new int[size];
        for (int i = 0; i < size; i++)
        {
            tabBenchmark[i] = rnd.Next(100000);
        }

        stopwatch.Restart();
        HeapSort(tabBenchmark);
        stopwatch.Stop();

        Console.WriteLine(stopwatch.Elapsed);

        if (isSorted(tabBenchmark) == false)
        {
            Console.WriteLine("Erreur dans votre tri de tableau");
        }
    }

    static bool isSorted(int[] tab)
    {
        if (tab == null) return false;
        for (int i = 0; i < tab.Length - 1; i++)
        {
            if (tab[i] > tab[i + 1]) return false;
        }
        return true;
    }

    static void Swap(int[] tab, int i, int j)
    {
        int temp = tab[i];
        tab[i] = tab[j];
        tab[j] = temp;
    }

    static int[] PermutationSort(int[] tab)
    {
        int n = tab.Length;
        for (int i = 0; i <= n - 2; i++)
        {
            for (int j = i + 1; j <= n - 1; j++)
            {
                if (tab[i] > tab[j]) Swap(tab, i, j);
            }
        }
        return tab;
    }

    static int[] BubbleSort(int[] tab)
    {
        int n = tab.Length;
        for (int i = 0; i < n - 1; i++)
        {
            for (int j = 0; j < n - i - 1; j++)
            {
                if (tab[j] > tab[j + 1]) Swap(tab, j, j + 1);
            }
        }
        return tab;
    }

    static void Decaler(int[] tab, int indexAncien, int indexNouveau)
    {
        int valeur = tab[indexAncien];
        for (int i = indexAncien; i > indexNouveau; i--)
        {
            tab[i] = tab[i - 1];
        }
        tab[indexNouveau] = valeur;
    }

    static int[] InsertionSort(int[] tab)
    {
        for (int i = 1; i < tab.Length; i++)
        {
            int j = 0;
            while (j < i && tab[j] < tab[i])
            {
                j++;
            }
            if (j < i)
            {
                Decaler(tab, i, j);
            }
        }
        return tab;
    }

    static int findIndexMin(int[] tab, int start)
    {
        int minIdx = start;
        for (int i = start + 1; i < tab.Length; i++)
        {
            if (tab[i] < tab[minIdx]) minIdx = i;
        }
        return minIdx;
    }

    static int[] SelectionSort(int[] tab)
    {
        for (int i = 0; i < tab.Length - 1; i++)
        {
            int minIdx = findIndexMin(tab, i);
            Swap(tab, i, minIdx);
        }
        return tab;
    }

    static int Gauche(int i) => 2 * i + 1;
    static int Droite(int i) => 2 * i + 2;

    static int[] SiftDown(int[] tab, int i, int fin)
    {
        int max = i;
        int g = Gauche(i);
        int d = Droite(i);

        if (g < fin && tab[g] > tab[max]) max = g;
        if (d < fin && tab[d] > tab[max]) max = d;

        if (max != i)
        {
            Swap(tab, i, max);
            SiftDown(tab, max, fin);
        }
        return tab;
    }

    static int[] TabToHeap(int[] tab, int fin)
    {
        for (int i = (fin / 2) - 1; i >= 0; i--)
        {
            SiftDown(tab, i, fin);
        }
        return tab;
    }

    static int[] HeapSort(int[] tab)
    {
        TabToHeap(tab, tab.Length);
        for (int i = tab.Length - 1; i > 0; i--)
        {
            Swap(tab, 0, i);
            SiftDown(tab, 0, i);
        }
        return tab;
    }
}