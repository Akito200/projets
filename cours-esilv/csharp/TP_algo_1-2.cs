class Program
{
    static void Exo1()
    {
        int[] tab = new int[6] { 5, 8, 3, 2, 6, 4 };
        int i = 0;
        while (i < tab.Length)
        {
            Console.Write(tab[i] + " ");
            i++;
        }
        Console.WriteLine();
        for (int j = 0; j < tab.Length; j++)
        {
            Console.Write(tab[j] + " ");
        }
        Console.WriteLine();
        foreach (int x in tab)
        {
            Console.Write(x + "");
        }
    }
    static void Exo2()
    {
        int[] tab = new int[] { 5, 8, 3, 2, 6, 4 };
        for (int k = 0; k < tab.Length; k++)
        {
            Console.Write(tab[k]);
            if (k < tab.Length - 1)
            {
                Console.Write(";");
            }
        }

    }
    static void Exo3()
    {
        int[] tab = { 5, 8, 3, 2, 6, 4 };
        for (int i = tab.Length - 1; i >= 0; i--)
        {
            Console.Write(tab[i] + " ");
        }
    }
    static void Exo4()
    {
        int[] tab = { 5, 8, 3, 2, 6, 4 };
        for (int i = 0; i < tab.Length; i++)
        {
            if (i % 2 == 0)
            {
                Console.Write(tab[i] + " ");
            }
        }
    }
    static void Exo5()
    {
        int[] tab = { 5, 8, 3, 2, 6, 4 };
        for (int i = 0; i < tab.Length; i++)
        {
            if (tab[i] % 2 == 0)
            {
                Console.Write(tab[i] + " ");
            }
        }

    }
    static void Exo6()
    {
        Console.WriteLine("Entrez la taille du tableau");
        int n = Convert.ToInt32(Console.ReadLine());
        int[] tab = new int[n];
        for (int i = 0; i < n; i++)
        {
            tab[i] = n - i;
        }
        for (int i = 0; i < n; i++)
        {
            Console.Write(tab[i] + " ");
        }
    }
    static void Exo7()
    {
        Console.WriteLine("Entrez la taille");
        int n = Convert.ToInt32(Console.ReadLine());
        int[] tab = new int[n];
        for (int i = 0; i < n; i++)
        {
            tab[i] = 2 * (i + 1);
        }
        for (int i = 0; i < n; i++)
        {
            Console.Write(tab[i] + " ");
        }
    }
    static void Exo8()
    {
        Console.WriteLine("Entrez votre taille");
        int n = Convert.ToInt32(Console.ReadLine());
        int[] tab = new int[n];
        int k = 1;
        for (int i = 0; i < n; i++)
        {
            tab[i] = 2 * k;
            k = 2 * k;
        }
        for (int i = 0; i < n; i++)
        {
            Console.Write(tab[i] + " ");
        }
    }
    static void Exo9()
    {
        int n;
        do
        {
            Console.WriteLine("Entrez votre valeur entre 2 et 5");
            n = Convert.ToInt32(Console.ReadLine());
        }
        while (n > 2 || n < 5);
        double[] tab = new double[n];
        for (int i = 0; i < n; i++)
        {
            Console.WriteLine("Entrez votre valeur" + (i + 1));
            tab[i] = Convert.ToDouble(Console.ReadLine());
        }
        double somme = 0;
        for (int i = 0; i < n; i++)
        {
            somme += tab[i];
        }
        double moyenne = somme / n;
        Console.WriteLine("La moyenne est donc : " + moyenne);
        for (int i = 0; i < n; i++)
        {
            Console.Write(tab[i] + " ");
        }
    }
    static void Main()
    {
        Exo9();
        Console.ReadKey();
    }
}