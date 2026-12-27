
import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";


const seedData = [
  {
    name: "Quantitative Aptitude",
    slug: "quantitative-aptitude",
    description: "Practice mathematical and numerical problem-solving.",
    icon: "calculator",
    order: 1,
    topics: [
      {
        title: "Number System",
        slug: "number-system",
        description: "Understand numbers and their properties.",
        questions: [
          {
            question: "What is the smallest prime number?",
            options: [
              { text: "0" },
              { text: "1" },
              { text: "2" },
              { text: "3" },
            ],
            correctAnswer: 2,
            explanation: "2 is the smallest prime number because it has exactly two factors: 1 and 2.",
            difficulty: "easy",
          },
          {
            question: "Which of the following numbers is divisible by 9?",
            options: [
              { text: "124" },
              { text: "234" },
              { text: "346" },
              { text: "451" },
            ],
            correctAnswer: 1,
            explanation: "The sum of the digits of 234 is 2 + 3 + 4 = 9, so it is divisible by 9.",
            difficulty: "easy",
          },
        ],
      },
      {
        title: "Percentage",
        slug: "percentage",
        description: "Learn percentage calculations and applications.",
        questions: [
          {
            question: "What is 20% of 250?",
            options: [
              { text: "25" },
              { text: "40" },
              { text: "50" },
              { text: "60" },
            ],
            correctAnswer: 2,
            explanation: "20% of 250 = (20 / 100) × 250 = 50.",
            difficulty: "easy",
          },
        ],
      },
    ],
  },
  {
    name: "Logical Reasoning",
    slug: "logical-reasoning",
    description: "Improve analytical thinking and logical problem-solving.",
    icon: "brain",
    order: 2,
    topics: [
      {
        title: "Number Series",
        slug: "number-series",
        description: "Identify patterns and missing numbers.",
        questions: [
          {
            question: "Find the next number: 2, 4, 8, 16, ?",
            options: [
              { text: "20" },
              { text: "24" },
              { text: "30" },
              { text: "32" },
            ],
            correctAnswer: 3,
            explanation: "Each number is multiplied by 2. Therefore, 16 × 2 = 32.",
            difficulty: "easy",
          },
        ],
      },
      {
        title: "Analogy",
        slug: "analogy",
        description: "Understand relationships between pairs of words.",
        questions: [
          {
            question: "Book is to Reading as Fork is to:",
            options: [
              { text: "Writing" },
              { text: "Drawing" },
              { text: "Eating" },
              { text: "Speaking" },
            ],
            correctAnswer: 2,
            explanation: "A book is used for reading, just as a fork is used for eating.",
            difficulty: "easy",
          },
        ],
      },
    ],
  },
  {
    name: "Verbal Ability",
    slug: "verbal-ability",
    description: "Strengthen English grammar and vocabulary.",
    icon: "book-open",
    order: 3,
    topics: [
      {
        title: "Synonyms",
        slug: "synonyms",
        description: "Practice words with similar meanings.",
        questions: [
          {
            question: "Choose the synonym of 'Rapid'.",
            options: [
              { text: "Slow" },
              { text: "Quick" },
              { text: "Weak" },
              { text: "Quiet" },
            ],
            correctAnswer: 1,
            explanation: "Rapid means happening quickly. Quick is a synonym.",
            difficulty: "easy",
          },
        ],
      },
      {
        title: "Antonyms",
        slug: "antonyms",
        description: "Practice words with opposite meanings.",
        questions: [
          {
            question: "Choose the antonym of 'Ancient'.",
            options: [
              { text: "Old" },
              { text: "Historic" },
              { text: "Modern" },
              { text: "Traditional" },
            ],
            correctAnswer: 2,
            explanation: "Ancient refers to something very old, while modern means belonging to the present.",
            difficulty: "easy",
          },
        ],
      },
    ],
  },
  {
    name: "Programming Fundamentals",
    slug: "programming-fundamentals",
    description: "Build a strong foundation in programming concepts.",
    icon: "code",
    order: 4,
    topics: [
      {
        title: "Data Structures",
        slug: "data-structures",
        description: "Explore common data structures and their uses.",
        questions: [
          {
            question: "Which data structure follows the LIFO principle?",
            options: [
              { text: "Queue" },
              { text: "Stack" },
              { text: "Linked List" },
              { text: "Tree" },
            ],
            correctAnswer: 1,
            explanation: "A stack follows Last In, First Out (LIFO). The most recently added item is removed first.",
            difficulty: "easy",
          },
        ],
      },
      {
        title: "Object-Oriented Programming",
        slug: "object-oriented-programming",
        description: "Learn the core principles of object-oriented programming.",
        questions: [
          {
            question: "Which OOP concept allows a class to acquire properties of another class?",
            options: [
              { text: "Encapsulation" },
              { text: "Abstraction" },
              { text: "Inheritance" },
              { text: "Polymorphism" },
            ],
            correctAnswer: 2,
            explanation: "Inheritance allows a class to reuse and extend the properties and methods of another class.",
            difficulty: "easy",
          },
        ],
      },
    ],
  },
];


async function seedDatabase() {
  try {
    // Load variables from .env.local
    loadEnvConfig(process.cwd());

    // Import models and database connection after loading environment variables
    const { connectDB } = await import("../src/lib/mongodb");
    const { default: Category } = await import("../src/models/Category");
    const { default: Topic } = await import("../src/models/Topic");
    const { default: Question } = await import("../src/models/Question");
const { default: Test } = await import("../src/models/Test");
    await connectDB();



    console.log("Starting PrepWise database seeding...");

    let categoryCount = 0;
    let topicCount = 0;
    let questionCount = 0;
let testCount = 0;
    for (const categoryData of seedData) {
      const { topics, ...categoryFields } = categoryData;

      const category = await Category.findOneAndUpdate(
        { slug: categoryFields.slug },
        { $set: categoryFields },
        {
  upsert: true,
  returnDocument: "after",
  runValidators: true,
}
      );

      categoryCount++;

      for (const topicData of topics) {
        const { questions, ...topicFields } = topicData;

        const topic = await Topic.findOneAndUpdate(
          {
            category: category._id,
            slug: topicFields.slug,
          },
          {
            $set: {
              ...topicFields,
              category: category._id,
            },
          },
          {
  upsert: true,
  returnDocument: "after",
  runValidators: true,
}
        );

        topicCount++;

        for (const questionData of questions) {
          await Question.findOneAndUpdate(
            {
              topic: topic._id,
              question: questionData.question,
            },
            {
              $set: {
                ...questionData,
                topic: topic._id,
                isActive: true,
              },
            },
            {
  upsert: true,
  returnDocument: "after",
  runValidators: true,
}
          );

          questionCount++;
        }
      }
    }

// Mock test configurations
const testData = [
  {
    title: "Quantitative Aptitude Practice",
    slug: "quantitative-aptitude-practice",
    description:
      "Test your mathematical and numerical problem-solving skills.",
    categorySlug: "quantitative-aptitude",
    durationMinutes: 15,
    passingPercentage: 40,
  },
  {
    title: "Logical Reasoning Practice",
    slug: "logical-reasoning-practice",
    description:
      "Challenge your analytical thinking and logical reasoning skills.",
    categorySlug: "logical-reasoning",
    durationMinutes: 10,
    passingPercentage: 40,
  },
  {
    title: "Verbal Ability Practice",
    slug: "verbal-ability-practice",
    description:
      "Evaluate your vocabulary and English language skills.",
    categorySlug: "verbal-ability",
    durationMinutes: 10,
    passingPercentage: 40,
  },
  {
    title: "Programming Fundamentals Practice",
    slug: "programming-fundamentals-practice",
    description:
      "Test your understanding of programming and OOP concepts.",
    categorySlug: "programming-fundamentals",
    durationMinutes: 10,
    passingPercentage: 40,
  },
];

// Create mock tests using existing database questions
for (const testDataItem of testData) {
  // Find the category
  const category = await Category.findOne({
    slug: testDataItem.categorySlug,
    isActive: true,
  });

  if (!category) {
    throw new Error(
      `Category not found: ${testDataItem.categorySlug}`
    );
  }

  // Find all active topics belonging to this category
  const topics = await Topic.find({
    category: category._id,
    isActive: true,
  }).select("_id");

  const topicIds = topics.map((topic) => topic._id);

  // Find all active questions belonging to these topics
  const questions = await Question.find({
    topic: { $in: topicIds },
    isActive: true,
  }).select("_id");

  const questionIds = questions.map(
    (question) => question._id
  );

  if (questionIds.length === 0) {
    throw new Error(
      `No questions found for ${testDataItem.title}`
    );
  }

  // Create or update the mock test
  await Test.findOneAndUpdate(
    { slug: testDataItem.slug },
    {
      $set: {
        title: testDataItem.title,
        slug: testDataItem.slug,
        description: testDataItem.description,
        category: category._id,
        questions: questionIds,
        durationMinutes: testDataItem.durationMinutes,
        passingPercentage: testDataItem.passingPercentage,
        isActive: true,
      },
    },
    {
      upsert: true,
      returnDocument: "after",
      runValidators: true,
    }
  );

  testCount++;
}

    console.log("Database seeding completed!");
    console.log(`Categories processed: ${categoryCount}`);
    console.log(`Topics processed: ${topicCount}`);
    console.log(`Questions processed: ${questionCount}`);
    console.log(`Tests processed: ${testCount}`);
  } catch (error) {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void seedDatabase();
