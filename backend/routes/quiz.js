import express from 'express';
import Quiz from '../models/Quiz.js';
import Response from '../models/Response.js';
import auth from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// @route   POST /api/quizzes
// @desc    Create a new quiz
// @access  Private
router.post('/', auth, async (req, res) => {
  const { title, description, timer, questions } = req.body;

  try {
    if (!questions || questions.length === 0) {
      return res.status(400).json({ message: 'A quiz must have at least one question.' });
    }

    const newQuiz = new Quiz({
      title,
      description,
      timer: timer ? Number(timer) : null,
      creator: req.user._id,
      questions,
    });

    const savedQuiz = await newQuiz.save();
    res.status(201).json(savedQuiz);
  } catch (error) {
    console.error('Quiz creation error:', error);
    res.status(500).json({ message: 'Server error while creating quiz', error: error.message });
  }
});

// @route   GET /api/quizzes
// @desc    Get all quizzes (without answers)
// @access  Public
router.get('/', async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .populate('creator', 'username')
      .select('-questions.correctAnswer') // Exclude answers in general queries
      .sort({ createdAt: -1 });

    res.json(quizzes);
  } catch (error) {
    console.error('Fetch quizzes error:', error);
    res.status(500).json({ message: 'Server error while fetching quizzes', error: error.message });
  }
});

// @route   GET /api/quizzes/my-quizzes
// @desc    Get all quizzes created by the logged-in user
// @access  Private
router.get('/my-quizzes', auth, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ creator: req.user._id })
      .select('-questions.correctAnswer')
      .sort({ createdAt: -1 });
    res.json(quizzes);
  } catch (error) {
    console.error('Fetch my quizzes error:', error);
    res.status(500).json({ message: 'Server error while fetching your quizzes' });
  }
});

// @route   GET /api/quizzes/history
// @desc    Get logged-in user's quiz taking history
// @access  Private
router.get('/history', auth, async (req, res) => {
  try {
    const history = await Response.find({ user: req.user._id })
      .populate({
        path: 'quiz',
        select: 'title description creator',
        populate: {
          path: 'creator',
          select: 'username',
        },
      })
      .sort({ completedAt: -1 });

    res.json(history);
  } catch (error) {
    console.error('Fetch history error:', error);
    res.status(500).json({ message: 'Server error while fetching quiz history' });
  }
});

// Helper function to return all 14 interactive mock quizzes
const getMockQuizzes = (creatorId) => [
  {
    title: 'JavaScript Fundamentals',
    description: 'Test your foundational JavaScript knowledge. Topics include block scoping, types, basic array operations, and core JS functions.',
    timer: 5,
    creator: creatorId,
    questions: [
      {
        questionText: 'Which keyword declares a block-scoped local variable in JavaScript?',
        options: ['var', 'let', 'const', 'declare'],
        correctAnswer: 1
      },
      {
        questionText: 'What value does the expression "typeof null" return in JavaScript?',
        options: ["'null'", "'undefined'", "'object'", "'string'"],
        correctAnswer: 2
      },
      {
        questionText: 'Which array method adds one or more elements to the end of an array and returns the new length?',
        options: ['pop()', 'push()', 'shift()', 'unshift()'],
        correctAnswer: 1
      },
      {
        questionText: 'What is the evaluation of the expression (1 + "1") in JavaScript?',
        options: ['2', '"11"', 'NaN', 'TypeError'],
        correctAnswer: 1
      },
      {
        questionText: 'Which array method creates a new array containing all elements that pass a test function?',
        options: ['map()', 'filter()', 'reduce()', 'forEach()'],
        correctAnswer: 1
      }
    ]
  },
  {
    title: 'Web Design & CSS Layouts',
    description: 'A challenge covering HTML5 semantic markup, CSS Flexbox alignments, responsive units, and core frontend design patterns.',
    timer: 3,
    creator: creatorId,
    questions: [
      {
        questionText: 'Which CSS property controls the alignment of flex items along the main axis of a container?',
        options: ['align-items', 'justify-content', 'align-content', 'flex-direction'],
        correctAnswer: 1
      },
      {
        questionText: 'Which HTML5 element is most appropriate for enclosing tangential content like sidebars or widgets?',
        options: ['<section>', '<article>', '<aside>', '<nav>'],
        correctAnswer: 2
      },
      {
        questionText: 'What does CSS stand for?',
        options: ['Creative Style Sheets', 'Cascading Style Sheets', 'Computer Style Sheets', 'Colorful Style Sheets'],
        correctAnswer: 1
      },
      {
        questionText: 'Which CSS length unit is relative to the font-size of the root HTML element?',
        options: ['em', 'rem', 'px', 'vh'],
        correctAnswer: 1
      }
    ]
  },
  {
    title: 'World Geography Trivia',
    description: 'Test your geographic literacy about capital cities, international rivers, borders, and global geography landmarks.',
    timer: 4,
    creator: creatorId,
    questions: [
      {
        questionText: 'What is the capital city of Australia?',
        options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'],
        correctAnswer: 2
      },
      {
        questionText: 'Which river is generally recognized as the longest in the world?',
        options: ['Amazon River', 'Nile River', 'Yangtze River', 'Mississippi River'],
        correctAnswer: 1
      },
      {
        questionText: 'Which country spans across two distinct continents (Europe and Asia)?',
        options: ['Egypt', 'Turkey', 'Panama', 'Spain'],
        correctAnswer: 1
      },
      {
        questionText: 'What is the smallest independent country in the world by land area?',
        options: ['Monaco', 'San Marino', 'Vatican City', 'Liechtenstein'],
        correctAnswer: 2
      }
    ]
  },
  {
    title: 'Science & Chemistry Quiz',
    description: 'A general science challenge focusing on chemical symbols, solar system trivia, and atmospheric chemistry.',
    timer: null,
    creator: creatorId,
    questions: [
      {
        questionText: 'What is the chemical symbol for the element Gold?',
        options: ['Ag', 'Au', 'Fe', 'Gd'],
        correctAnswer: 1
      },
      {
        questionText: 'Which planet in our solar system is widely known as the Red Planet?',
        options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
        correctAnswer: 1
      },
      {
        questionText: 'What is the primary gas found in Earth\'s atmosphere by volume?',
        options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'],
        correctAnswer: 2
      }
    ]
  },
  {
    title: 'Python Programming',
    description: 'Test your Python programming capabilities. Topics include syntax, data types, lists, and basic operations.',
    timer: 5,
    creator: creatorId,
    questions: [
      {
        questionText: 'What is the correct file extension for Python files?',
        options: ['.pyt', '.py', '.python', '.pyw'],
        correctAnswer: 1
      },
      {
        questionText: 'Which of the following is used to define a block of code in Python?',
        options: ['Curly braces', 'Parentheses', 'Indentation', 'Semicolons'],
        correctAnswer: 2
      },
      {
        questionText: 'How do you start a comment in Python?',
        options: ['//', '/*', '#', '<!--'],
        correctAnswer: 2
      },
      {
        questionText: 'Which function is used to get the length of a list in Python?',
        options: ['size()', 'count()', 'len()', 'length()'],
        correctAnswer: 2
      }
    ]
  },
  {
    title: 'World History',
    description: 'Challenge your understanding of critical events, civilizations, and historical figures in world history.',
    timer: 4,
    creator: creatorId,
    questions: [
      {
        questionText: 'Who was the first President of the United States?',
        options: ['Thomas Jefferson', 'Benjamin Franklin', 'George Washington', 'John Adams'],
        correctAnswer: 2
      },
      {
        questionText: 'In which year did World War II end?',
        options: ['1918', '1945', '1939', '1950'],
        correctAnswer: 1
      },
      {
        questionText: 'Which ancient civilization built the pyramids in Giza?',
        options: ['The Romans', 'The Greeks', 'The Egyptians', 'The Mayans'],
        correctAnswer: 2
      },
      {
        questionText: 'Who was the famous queen of ancient Egypt who aligned with Julius Caesar?',
        options: ['Nefertiti', 'Cleopatra', 'Hatshepsut', 'Sobekneferu'],
        correctAnswer: 1
      }
    ]
  },
  {
    title: 'Space & Astronomy',
    description: 'Explore the universe, planets, stars, and galaxies with this space exploration trivia deck.',
    timer: 3,
    creator: creatorId,
    questions: [
      {
        questionText: 'Which is the largest planet in our solar system?',
        options: ['Saturn', 'Uranus', 'Jupiter', 'Neptune'],
        correctAnswer: 2
      },
      {
        questionText: 'What is the name of our galaxy?',
        options: ['Andromeda', 'The Milky Way', 'Triangulum', 'Sombrero'],
        correctAnswer: 1
      },
      {
        questionText: 'How long does it take for light from the Sun to reach Earth?',
        options: ['About 8 seconds', 'About 8 minutes', 'About 8 hours', 'About 8 days'],
        correctAnswer: 1
      },
      {
        questionText: 'Which planet is closest to the Sun?',
        options: ['Venus', 'Mercury', 'Earth', 'Mars'],
        correctAnswer: 1
      }
    ]
  },
  {
    title: 'Basic Mathematics',
    description: 'A mental math and arithmetic quiz testing algebra, square roots, multiplications, and Pi.',
    timer: 5,
    creator: creatorId,
    questions: [
      {
        questionText: 'What is the value of Pi (to two decimal places)?',
        options: ['3.12', '3.16', '3.14', '3.18'],
        correctAnswer: 2
      },
      {
        questionText: 'What is the square root of 144?',
        options: ['10', '12', '14', '16'],
        correctAnswer: 1
      },
      {
        questionText: 'What is 7 multiplied by 8?',
        options: ['49', '54', '56', '62'],
        correctAnswer: 2
      },
      {
        questionText: 'Solve for x: 2x + 5 = 15.',
        options: ['x = 3', 'x = 5', 'x = 10', 'x = 4'],
        correctAnswer: 1
      }
    ]
  },
  {
    title: 'Classic Literature',
    description: 'Test your literary knowledge on classic playwrights, gothic horror, and iconic English novels.',
    timer: 4,
    creator: creatorId,
    questions: [
      {
        questionText: 'Who wrote the play "Romeo and Juliet"?',
        options: ['Geoffrey Chaucer', 'William Shakespeare', 'Charles Dickens', 'Jane Austen'],
        correctAnswer: 1
      },
      {
        questionText: 'What is the title of the famous novel by Mary Shelley featuring a monster?',
        options: ['Dracula', 'The Mummy', 'Frankenstein', 'Dr. Jekyll and Mr. Hyde'],
        correctAnswer: 2
      },
      {
        questionText: 'Who is the author of "Moby-Dick"?',
        options: ['Herman Melville', 'Nathaniel Hawthorne', 'Mark Twain', 'Edgar Allan Poe'],
        correctAnswer: 0
      },
      {
        questionText: 'Which classic novel features the characters Elizabeth Bennet and Mr. Darcy?',
        options: ['Wuthering Heights', 'Jane Eyre', 'Pride and Prejudice', 'Sense and Sensibility'],
        correctAnswer: 2
      }
    ]
  },
  {
    title: 'Pop Culture Trivia',
    description: 'Show off your expertise on legendary pop icons, television series, and comic book heroes.',
    timer: 3,
    creator: creatorId,
    questions: [
      {
        questionText: 'Which singer is known as the "Queen of Pop"?',
        options: ['Britney Spears', 'Whitney Houston', 'Madonna', 'Lady Gaga'],
        correctAnswer: 2
      },
      {
        questionText: 'What is the name of the fictional continent in the TV series "Game of Thrones"?',
        options: ['Essos', 'Westeros', 'Middle-earth', 'Narnia'],
        correctAnswer: 1
      },
      {
        questionText: 'Who was the lead singer of the British rock band Queen?',
        options: ['David Bowie', 'Elton John', 'Freddie Mercury', 'Mick Jagger'],
        correctAnswer: 2
      },
      {
        questionText: 'Which superhero is also known as Bruce Wayne?',
        options: ['Superman', 'Spider-Man', 'Iron Man', 'Batman'],
        correctAnswer: 3
      }
    ]
  },
  {
    title: 'Movies & Cinema',
    description: 'Test your knowledge on award-winning directors, Oscar history, and record-breaking movies.',
    timer: 4,
    creator: creatorId,
    questions: [
      {
        questionText: 'Who directed the movie "Inception"?',
        options: ['Steven Spielberg', 'James Cameron', 'Christopher Nolan', 'Martin Scorsese'],
        correctAnswer: 2
      },
      {
        questionText: 'Which movie won the first-ever Academy Award for Best Picture?',
        options: ['Sunrise', 'Metropolis', 'Wings', 'The Jazz Singer'],
        correctAnswer: 2
      },
      {
        questionText: 'What is the name of the fictional kingdom where Elsa and Anna live in "Frozen"?',
        options: ['Corona', 'Arendelle', 'DunBroch', 'Agrabah'],
        correctAnswer: 1
      },
      {
        questionText: 'Who played the character Jack Dawson in the movie "Titanic"?',
        options: ['Brad Pitt', 'Johnny Depp', 'Leonardo DiCaprio', 'Tom Cruise'],
        correctAnswer: 2
      }
    ]
  },
  {
    title: 'Culinary Arts & Cooking',
    description: 'Showcase your gastronomic knowledge of herbs, ingredients, pasta shapes, and cooking methods.',
    timer: 3,
    creator: creatorId,
    questions: [
      {
        questionText: 'What is the main ingredient of traditional guacamole?',
        options: ['Tomato', 'Avocado', 'Onion', 'Mango'],
        correctAnswer: 1
      },
      {
        questionText: 'Which herb is typically used to make traditional green pesto?',
        options: ['Parsley', 'Basil', 'Cilantro', 'Mint'],
        correctAnswer: 1
      },
      {
        questionText: 'What is the culinary term for cooking food in liquid just below the boiling point?',
        options: ['Simmering', 'Boiling', 'Poaching', 'Steaming'],
        correctAnswer: 2
      },
      {
        questionText: 'What type of pasta has a name that translates to "little tongues"?',
        options: ['Spaghetti', 'Fettuccine', 'Linguine', 'Penne'],
        correctAnswer: 2
      }
    ]
  },
  {
    title: 'Sports Trivia',
    description: 'Test your knowledge on the rules, records, and logos of international sports matches.',
    timer: 3,
    creator: creatorId,
    questions: [
      {
        questionText: 'How many players are on the field for one team in a standard soccer match?',
        options: ['9', '10', '11', '12'],
        correctAnswer: 2
      },
      {
        questionText: 'Which country has won the most FIFA World Cups?',
        options: ['Germany', 'Italy', 'Brazil', 'Argentina'],
        correctAnswer: 2
      },
      {
        questionText: 'In tennis, what term is used to describe a score of zero?',
        options: ['Nil', 'Love', 'Blank', 'Zero'],
        correctAnswer: 1
      },
      {
        questionText: 'How many rings are there in the Olympic logo?',
        options: ['4', '5', '6', '7'],
        correctAnswer: 1
      }
    ]
  },
  {
    title: 'Art History',
    description: 'Challenge your knowledge on world-famous oil paintings, modern art movements, and renaissance sculptors.',
    timer: 4,
    creator: creatorId,
    questions: [
      {
        questionText: 'Who painted the famous "Mona Lisa"?',
        options: ['Michelangelo', 'Leonardo da Vinci', 'Raphael', 'Sandro Botticelli'],
        correctAnswer: 1
      },
      {
        questionText: 'Which Dutch artist painted "The Starry Night"?',
        options: ['Vincent van Gogh', 'Rembrandt', 'Johannes Vermeer', 'Piet Mondrian'],
        correctAnswer: 0
      },
      {
        questionText: 'What art movement is Salvador Dalí associated with?',
        options: ['Cubism', 'Surrealism', 'Impressionism', 'Expressionism'],
        correctAnswer: 1
      },
      {
        questionText: 'Who sculpted the famous statue of "David"?',
        options: ['Donatello', 'Michelangelo', 'Gian Lorenzo Bernini', 'Auguste Rodin'],
        correctAnswer: 1
      }
    ]
  }
];

// @route   POST /api/quizzes/seed
// @desc    Seed mock quizzes in the database
// @access  Public
router.post('/seed', async (req, res) => {
  try {
    // 1. Check or create seed user
    let creator = await User.findOne({ username: 'QuizMaster' });
    if (!creator) {
      creator = new User({
        username: 'QuizMaster',
        email: 'quizmaster@example.com',
        password: 'password123'
      });
      await creator.save();
    }

    // 2. Clear previous quizzes created by seed user to allow safe re-seeding
    await Quiz.deleteMany({ creator: creator._id });

    // 3. Define quizzes
    const mockQuizzes = getMockQuizzes(creator._id);

    const seeded = await Quiz.insertMany(mockQuizzes);
    res.status(201).json({ message: 'Database successfully seeded with mock quizzes!', count: seeded.length });
  } catch (error) {
    console.error('Seeding error:', error);
    res.status(500).json({ message: 'Server error while seeding database', error: error.message });
  }
});

// Also support GET for easy manual trigger via browser
router.get('/seed', async (req, res) => {
  try {
    let creator = await User.findOne({ username: 'QuizMaster' });
    if (!creator) {
      creator = new User({
        username: 'QuizMaster',
        email: 'quizmaster@example.com',
        password: 'password123'
      });
      await creator.save();
    }
    await Quiz.deleteMany({ creator: creator._id });
    
    const mockQuizzes = getMockQuizzes(creator._id);

    const seeded = await Quiz.insertMany(mockQuizzes);
    res.send('<h1>Database successfully seeded!</h1><p>Created ' + seeded.length + ' mock quizzes.</p><p><a href="/">Go to Home</a></p>');
  } catch (error) {
    console.error('Seeding error:', error);
    res.status(500).send('<h1>Server error while seeding database</h1><p>' + error.message + '</p>');
  }
});

// @route   GET /api/quizzes/:id
// @desc    Get specific quiz by ID (without answers, for quiz taking)
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('creator', 'username');

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Explicitly map questions to strip correct answers
    const sanitizedQuestions = quiz.questions.map((q) => ({
      _id: q._id,
      questionText: q.questionText,
      options: q.options,
    }));

    res.json({
      _id: quiz._id,
      title: quiz.title,
      description: quiz.description,
      timer: quiz.timer,
      creator: quiz.creator,
      questions: sanitizedQuestions,
    });
  } catch (error) {
    console.error('Fetch quiz by ID error:', error);
    res.status(500).json({ message: 'Server error while fetching quiz' });
  }
});

// @route   POST /api/quizzes/:id/submit
// @desc    Submit answers for a quiz, calculate score, save and return results
// @access  Private
router.post('/:id/submit', auth, async (req, res) => {
  const { answers } = req.body; // Array of selected option indices (0-indexed)

  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Answers must be a valid array' });
    }

    const totalQuestions = quiz.questions.length;
    let score = 0;

    // Check answers and format results to send back to client
    const results = quiz.questions.map((question, index) => {
      const userAnswer = answers[index] !== undefined && answers[index] !== null ? answers[index] : -1;
      const isCorrect = userAnswer === question.correctAnswer;
      if (isCorrect) {
        score++;
      }

      return {
        questionText: question.questionText,
        options: question.options,
        correctAnswer: question.correctAnswer,
        userAnswer,
        isCorrect,
      };
    });

    const percentage = Math.round((score / totalQuestions) * 100);

    // Save response
    const newResponse = new Response({
      user: req.user._id,
      quiz: quiz._id,
      answers,
      score,
      totalQuestions,
      percentage,
    });

    await newResponse.save();

    res.status(200).json({
      responseId: newResponse._id,
      score,
      totalQuestions,
      percentage,
      results,
    });
  } catch (error) {
    console.error('Quiz submission error:', error);
    res.status(500).json({ message: 'Server error during submission', error: error.message });
  }
});

// @route   DELETE /api/quizzes/:id
// @desc    Delete a quiz
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Check if user is the creator
    if (quiz.creator.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'User not authorized to delete this quiz' });
    }

    await Quiz.findByIdAndDelete(req.params.id);
    // Also delete any responses associated with this quiz
    await Response.deleteMany({ quiz: req.params.id });

    res.json({ message: 'Quiz and associated responses successfully deleted' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ message: 'Server error while deleting quiz' });
  }
});

export default router;
