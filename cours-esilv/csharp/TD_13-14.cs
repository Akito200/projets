using System.IO;
using System.Security.Cryptography.X509Certificates;
using TD5;
class Program

{
    static void EnregistrerEtudiants()
    {
        Console.WriteLine("entrez le nombre d'etudiants");
        int n = int.Parse(Console.ReadLine());

        using (StreamWriter sw = new StreamWriter("etudiants.txt"))
        {
            for (int i = 0; i < n; i++)
            {
                Console.WriteLine("entrez le nom de l'eleve num " + i);
                string nom = Console.ReadLine();
                Console.WriteLine("entrez la moyenne de l'eleve " + i);
                double moyenne = double.Parse(Console.ReadLine());

                sw.WriteLine(nom + " " + moyenne);
            }

           
        }
    }

    static bool Palindrome(string mot)
    {
        string inverse = "";
        for (int i = mot.Length - 1; i>=0; i--)
        {
            inverse += mot[i];
        }
        if (inverse == mot)
            return true;
        else
            return false;

    }
    static void CompteurMots()
    {
        using(StreamReader sr = new StreamReader("mots.txt"))
        {
            int cm = 0;
            int cp = 0;
            double moyenne = 0;
            int total = 0;
            string ligne;
            while ((ligne = sr.ReadLine()) != null)
            {
                cm++;
                if (Palindrome(ligne) == true)
                    cp++;

                total += ligne.Length;


            }
            moyenne = (double)total / cm;
            Console.WriteLine(cm + " \n"  +  cp + " \n"  + moyenne);
        }
    }

    static int RepetitionsMots(string fichier, string mot)
    {
        using(StreamReader sr = new StreamReader(fichier))
        {
            string ligne;
            int compteur = 0;
            while((ligne = sr.ReadLine()) != null)
            {
                if (mot == ligne)
                    compteur++;
            }
            return compteur;
        }
    }

    static bool VerifNumSeries(int numCompte, int numControle)
    {
        if (numCompte % 97 == numControle && numCompte % 97 != 0)
            return true;
        else
            return false;
    }


    static void Main()
    {
        Console.WriteLine(RepetitionsMots("mots.txt", "radar"));   // doit afficher 1
        Console.WriteLine(RepetitionsMots("mots.txt", "chat"));    // doit afficher 0
    }

    public class Banque
    {
        private string Nom_de_Banque;
        private List<BankAccount> comptes;

        public Banque(string Nom_de_Banque, string fichier)
        {
            this.Nom_de_Banque = Nom_de_Banque;
            comptes = new List<BankAccount>();
            ReadFile(fichier);
        }

        public void ReadFile(string filename)
        {
            using (StreamReader sr = new StreamReader(filename))
            {

            }
        }
    }

}

