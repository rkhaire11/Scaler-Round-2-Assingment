import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { v4 as uuidv4 } from "uuid";

const connectionString = process.env.DATABASE_URL!;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log("Start seeding...");

    // Seed Questions
    const questions = [
        {
            content: "What is the capital of France?",
            difficulty: 1.0,
            options: ["Paris", "London", "Berlin", "Madrid"],
            correctAnswer: "Paris",
            tags: ["geography", "easy"],
        },
        {
            content: "Which planet is known as the Red Planet?",
            difficulty: 2.0,
            options: ["Earth", "Mars", "Jupiter", "Venus"],
            correctAnswer: "Mars",
            tags: ["science", "astronomy"],
        },
        {
            content: "What is 12 * 12?",
            difficulty: 3.0,
            options: ["124", "144", "169", "100"],
            correctAnswer: "144",
            tags: ["math"],
        },
        {
            content: "Who wrote 'Hamlet'?",
            difficulty: 4.0,
            options: ["Charles Dickens", "William Shakespeare", "Jane Austen", "Mark Twain"],
            correctAnswer: "William Shakespeare",
            tags: ["literature"],
        },
        {
            content: "What is the chemical symbol for Gold?",
            difficulty: 5.0,
            options: ["Ag", "Au", "Fe", "Cu"],
            correctAnswer: "Au",
            tags: ["science", "chemistry"],
        },
        {
            content: "What is the approximate value of PI?",
            difficulty: 5.0,
            options: ["3.14", "2.17", "1.41", "3.00"],
            correctAnswer: "3.14",
            tags: ["math"],
        },
        {
            content: "Which programming language is used for React?",
            difficulty: 6.0,
            options: ["Python", "Java", "JavaScript", "C++"],
            correctAnswer: "JavaScript",
            tags: ["tech"],
        },
        {
            content: "What is the largest ocean on Earth?",
            difficulty: 2.5,
            options: ["Atlantic", "Indian", "Arctic", "Pacific"],
            correctAnswer: "Pacific",
            tags: ["geography"],
        },
        {
            content: "In which year did World War II end?",
            difficulty: 7.0,
            options: ["1945", "1939", "1918", "1950"],
            correctAnswer: "1945",
            tags: ["history"],
        },
        {
            content: "What is the speed of light (approx)?",
            difficulty: 8.0,
            options: ["300,000 km/s", "150,000 km/s", "1,000 km/s", "Unknown"],
            correctAnswer: "300,000 km/s",
            tags: ["physics"],
        },
        {
            content: "What is the derivative of x^2?",
            difficulty: 9.0,
            options: ["x", "2x", "x^2", "2"],
            correctAnswer: "2x",
            tags: ["math", "calculus"],
        },
        {
            content: "What is 2^10?",
            difficulty: 6.5,
            options: ["1000", "1024", "512", "2048"],
            correctAnswer: "1024",
            tags: ["math", "cs"],
        },
        // New Questions
        {
            content: "What is the boiling point of water at sea level?",
            difficulty: 1.0,
            options: ["90°C", "100°C", "110°C", "120°C"],
            correctAnswer: "100°C",
            tags: ["science"],
        },
        {
            content: "Who painted the Mona Lisa?",
            difficulty: 2.0,
            options: ["Van Gogh", "Picasso", "Da Vinci", "Rembrandt"],
            correctAnswer: "Da Vinci",
            tags: ["art", "history"],
        },
        {
            content: "Which element has atomic number 1?",
            difficulty: 2.5,
            options: ["Helium", "Hydrogen", "Lithium", "Oxygen"],
            correctAnswer: "Hydrogen",
            tags: ["science", "chemistry"],
        },
        {
            content: "What implies 'const' in JavaScript?",
            difficulty: 3.0,
            options: ["Constant value", "Block scope", "Global scope", "Hoisting"],
            correctAnswer: "Constant value",
            tags: ["tech", "javascript"],
        },
        {
            content: "What is the capital of Japan?",
            difficulty: 1.5,
            options: ["Seoul", "Beijing", "Tokyo", "Bangkok"],
            correctAnswer: "Tokyo",
            tags: ["geography"],
        },
        {
            content: "Who discovered Penicillin?",
            difficulty: 5.5,
            options: ["Marie Curie", "Alexander Fleming", "Louis Pasteur", "Isaac Newton"],
            correctAnswer: "Alexander Fleming",
            tags: ["science", "history"],
        },
        {
            content: "What is the complexity of Binary Search?",
            difficulty: 6.0,
            options: ["O(n)", "O(log n)", "O(n^2)", "O(1)"],
            correctAnswer: "O(log n)",
            tags: ["cs", "algorithms"],
        },
        {
            content: "Which planet has the most moons?",
            difficulty: 4.5,
            options: ["Jupiter", "Saturn", "Uranus", "Neptune"],
            correctAnswer: "Saturn",
            tags: ["astronomy"],
        },
        {
            content: "Who is known as the father of computers?",
            difficulty: 3.5,
            options: ["Alan Turing", "Charles Babbage", "Bill Gates", "Steve Jobs"],
            correctAnswer: "Charles Babbage",
            tags: ["history", "tech"],
        },
        {
            content: "What year did the Titanic sink?",
            difficulty: 4.0,
            options: ["1912", "1905", "1920", "1898"],
            correctAnswer: "1912",
            tags: ["history"],
        },
        {
            content: "What is the powerhouse of the cell?",
            difficulty: 2.0,
            options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi"],
            correctAnswer: "Mitochondria",
            tags: ["biology"],
        },
        {
            content: "Which country won the 2018 FIFA World Cup?",
            difficulty: 5.0,
            options: ["Brazil", "Germany", "France", "Argentina"],
            correctAnswer: "France",
            tags: ["sports"],
        },
        {
            content: "What does HTML stand for?",
            difficulty: 1.5,
            options: ["Hyper Text Markup Language", "High Tech Multi Language", "Hyperlink Text Management", "Home Tool Markup Language"],
            correctAnswer: "Hyper Text Markup Language",
            tags: ["tech"],
        },
        {
            content: "Solve: 5! (5 factorial)",
            difficulty: 4.0,
            options: ["120", "60", "24", "720"],
            correctAnswer: "120",
            tags: ["math"],
        },
        {
            content: "Which gas do plants absorb?",
            difficulty: 2.5,
            options: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Methane"],
            correctAnswer: "Carbon Dioxide",
            tags: ["biology"],
        },
        {
            content: "Who wrote '1984'?",
            difficulty: 6.5,
            options: ["George Orwell", "Aldous Huxley", "Ray Bradbury", "J.K. Rowling"],
            correctAnswer: "George Orwell",
            tags: ["literature"],
        },
        {
            content: "What is the distance to the Moon?",
            difficulty: 7.5,
            options: ["384,400 km", "1,000,000 km", "150,000 km", "50,000 km"],
            correctAnswer: "384,400 km",
            tags: ["astronomy"],
        },
        {
            content: "What is the smallest prime number?",
            difficulty: 3.0,
            options: ["0", "1", "2", "3"],
            correctAnswer: "2",
            tags: ["math"],
        },
        {
            content: "Which framework is developed by Google?",
            difficulty: 5.5,
            options: ["React", "Vue", "Angular", "Svelte"],
            correctAnswer: "Angular",
            tags: ["tech"],
        },
        {
            content: "What is the hardest natural substance?",
            difficulty: 3.5,
            options: ["Gold", "Iron", "Diamond", "Platinum"],
            correctAnswer: "Diamond",
            tags: ["science"],
        }
    ];

    for (const q of questions) {
        await prisma.question.create({
            data: {
                id: uuidv4(),
                ...q,
            },
        });
    }

    console.log("Seeding finished.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
