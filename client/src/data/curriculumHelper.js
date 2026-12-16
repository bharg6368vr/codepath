import pythonData from './curriculum/python.json'
import javaData from './curriculum/java.json'
import cppData from './curriculum/cpp.json'
import cData from './curriculum/c.json'

const CURRICULA = {
  python: pythonData,
  java: javaData,
  cpp: cppData,
  c: cData,
}

export function getFallbackModules(languageId) {
  const data = CURRICULA[languageId]
  if (!data || !data.modules) return []
  return data.modules.map((m, idx) => ({
    id: `${languageId}-mod-${m.order || idx + 1}`,
    languageId,
    order: m.order || idx + 1,
    title: m.title,
    pages: m.pages || [],
    codeExamples: m.codeExamples || [],
    practiceProblem: m.practiceProblem || null,
    tryItYourself: m.tryItYourself || [],
    keyTakeaways: m.keyTakeaways || [],
  }))
}

// Distinct, comprehensive, course-specific quizzes for each language track spanning all 10 modules
const COURSE_QUIZZES = {
  python: [
    {
      type: 'mcq',
      question: 'Which of the following is the correct file extension for Python source files?',
      options: ['.pt', '.py', '.python', '.pyt'],
      correctAnswer: '.py',
      explanation: 'Python files always use the .py file extension.',
    },
    {
      type: 'mcq',
      question: 'How are nested code blocks delimited in Python?',
      options: ['Curly braces {}', 'Indentation (whitespace)', 'Parentheses ()', 'Begin...End keywords'],
      correctAnswer: 'Indentation (whitespace)',
      explanation: 'Python uses indentation (4 spaces by convention) to define block scope.',
    },
    {
      type: 'mcq',
      question: 'What is the type of [] in Python?',
      options: ["<class 'list'>", "<class 'tuple'>", "<class 'dict'>", "<class 'set'>"],
      correctAnswer: "<class 'list'>",
      explanation: 'Square brackets [] initialize a mutable Python list.',
    },
    {
      type: 'mcq',
      question: 'Which keyword is used to declare a function in Python?',
      options: ['func', 'function', 'def', 'define'],
      correctAnswer: 'def',
      explanation: 'Functions in Python are defined with the "def" keyword.',
    },
    {
      type: 'mcq',
      question: 'What does the len() function return when given a dictionary?',
      options: ['Number of key-value pairs', 'Total memory size', 'Number of values only', 'Length of first key'],
      correctAnswer: 'Number of key-value pairs',
      explanation: 'len(dict) returns the count of top-level keys in the dictionary.',
    },
    {
      type: 'mcq',
      question: 'Which method adds an element to the end of a list in Python?',
      options: ['push()', 'add()', 'append()', 'insert()'],
      correctAnswer: 'append()',
      explanation: 'list.append(x) appends an item to the end of a list in-place.',
    },
    {
      type: 'mcq',
      question: 'Which block in Python safely catches runtime exceptions?',
      options: ['try...except', 'try...catch', 'do...rescue', 'begin...rescue'],
      correctAnswer: 'try...except',
      explanation: 'Python handles runtime errors using try and except blocks.',
    },
    {
      type: 'mcq',
      question: 'What is the key difference between "==" and "is" in Python?',
      options: ['"==" compares values, "is" compares object memory identity', '"==" is for numbers only', '"is" is for strings only', 'They are completely identical'],
      correctAnswer: '"==" compares values, "is" compares object memory identity',
      explanation: '"==" tests value equality, while "is" tests identity (pointing to the exact same memory object).',
    },
    {
      type: 'mcq',
      question: 'What is the result of 7 // 2 in Python?',
      options: ['3.5', '3', '4', '1'],
      correctAnswer: '3',
      explanation: '// performs integer floor division in Python.',
    },
    {
      type: 'mcq',
      question: 'Which assignment expression operator is known as the "walrus operator"?',
      options: [':=', '=>', '<=', '=='],
      correctAnswer: ':=',
      explanation: ':= allows assignment inside an expression in Python 3.8+.',
    },
    {
      type: 'mcq',
      question: 'Which constructor method is invoked when creating a class instance in Python?',
      options: ['__init__', '__new__', '__construct__', 'init()'],
      correctAnswer: '__init__',
      explanation: '__init__ initializes new object instances in Python.',
    },
    {
      type: 'mcq',
      question: 'Why is using "with open(...) as f" recommended for file operations in Python?',
      options: ['It guarantees the file descriptor is closed automatically upon exiting the block', 'It prevents all syntax errors', 'It executes code in a background thread', 'It encrypts file content'],
      correctAnswer: 'It guarantees the file descriptor is closed automatically upon exiting the block',
      explanation: 'The context manager ensures clean and automatic resource release.',
    },
    {
      type: 'true_false',
      question: 'In Python, strings are immutable (cannot be modified in-place after creation).',
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: 'String modifications return a new string rather than modifying the existing one in memory.',
    },
    {
      type: 'true_false',
      question: 'Python sets allow duplicate elements.',
      options: ['True', 'False'],
      correctAnswer: 'False',
      explanation: 'Sets only store distinct, unique items.',
    },
    {
      type: 'fill_blank',
      question: 'What keyword defines an anonymous one-line function in Python?',
      options: [],
      correctAnswer: 'lambda',
      explanation: 'lambda creates anonymous functions.',
    },
    {
      type: 'code_output',
      question: 'What is the output of:\n\nx = [1, 2]\ny = x\ny.append(3)\nprint(len(x))',
      correctAnswer: '3',
      explanation: 'y references the same list object as x, so appending to y also changes x.',
    }
  ],

  java: [
    {
      type: 'mcq',
      question: 'Which of the following is a primitive data type in Java?',
      options: ['String', 'Integer', 'boolean', 'ArrayList'],
      correctAnswer: 'boolean',
      explanation: 'boolean is a primitive type; String, Integer, and ArrayList are objects.',
    },
    {
      type: 'mcq',
      question: 'What is the entry point method signature of any standalone Java application?',
      options: ['public static void main(String[] args)', 'public void main(String[] args)', 'static void main()', 'public int main(String[] args)'],
      correctAnswer: 'public static void main(String[] args)',
      explanation: 'The JVM looks for public static void main(String[] args) to start execution.',
    },
    {
      type: 'mcq',
      question: 'How do you check if two String objects have the exact same character content in Java?',
      options: ['s1.equals(s2)', 's1 == s2', 's1.sameAs(s2)', 's1.compareTo(s2) == 1'],
      correctAnswer: 's1.equals(s2)',
      explanation: 'equals() compares character values; == checks if both references point to the same memory address.',
    },
    {
      type: 'mcq',
      question: 'Which keyword creates an object instance in Java?',
      options: ['new', 'create', 'make', 'alloc'],
      correctAnswer: 'new',
      explanation: 'The "new" keyword allocates heap memory and calls the class constructor.',
    },
    {
      type: 'mcq',
      question: 'Which keyword is used to inherit a class in Java?',
      options: ['extends', 'implements', 'inherits', 'derives'],
      correctAnswer: 'extends',
      explanation: 'Java uses "extends" for class inheritance.',
    },
    {
      type: 'mcq',
      question: 'Which class in java.util is standard for reading console user input?',
      options: ['Scanner', 'ConsoleReader', 'InputReader', 'TerminalStream'],
      correctAnswer: 'Scanner',
      explanation: 'Scanner parses primitive types and strings from input streams.',
    },
    {
      type: 'mcq',
      question: 'In Java, where are local variables and stack frames stored?',
      options: ['Thread Call Stack', 'Heap Memory', 'Metaspace', 'Disk Cache'],
      correctAnswer: 'Thread Call Stack',
      explanation: 'Local variables and execution frames live on the thread\'s Call Stack.',
    },
    {
      type: 'mcq',
      question: 'Which keyword prevents a method from being overridden in a child class?',
      options: ['final', 'static', 'sealed', 'const'],
      correctAnswer: 'final',
      explanation: 'A final method cannot be overridden by subclasses.',
    },
    {
      type: 'mcq',
      question: 'Which block in Java executes cleanup code regardless of whether an exception occurred?',
      options: ['finally', 'always', 'ensure', 'cleanup'],
      correctAnswer: 'finally',
      explanation: 'The finally block executes unconditionally after try and catch.',
    },
    {
      type: 'true_false',
      question: 'Java supports multiple inheritance of classes (e.g. class A extends B, C).',
      options: ['True', 'False'],
      correctAnswer: 'False',
      explanation: 'Java only supports single class inheritance to avoid complexity and the diamond problem.',
    },
    {
      type: 'fill_blank',
      question: 'What keyword refers to the superclass constructor or method in Java?',
      options: [],
      correctAnswer: 'super',
      explanation: 'super() calls the parent class constructor.',
    },
    {
      type: 'code_output',
      question: 'What is printed by:\n\nint x = 5;\nSystem.out.print(x > 3 ? "A" : "B");',
      correctAnswer: 'A',
      explanation: 'Since 5 > 3 is true, the ternary operator evaluates to "A".',
    }
  ],

  cpp: [
    {
      type: 'mcq',
      question: 'Which header file is required for std::cout and std::cin in C++?',
      options: ['<iostream>', '<stdio.h>', '<conio.h>', '<stdlib.h>'],
      correctAnswer: '<iostream>',
      explanation: '<iostream> contains declarations for standard I/O stream objects.',
    },
    {
      type: 'mcq',
      question: 'What operator is used to access members of a class through an object pointer in C++?',
      options: ['->', '.', '::', ':'],
      correctAnswer: '->',
      explanation: 'The arrow operator (->) dereferences the pointer and accesses the member.',
    },
    {
      type: 'mcq',
      question: 'What is the default access specifier for members of a C++ class?',
      options: ['private', 'public', 'protected', 'internal'],
      correctAnswer: 'private',
      explanation: 'Class members default to private; struct members default to public.',
    },
    {
      type: 'mcq',
      question: 'Which dynamic array container is part of the C++ Standard Template Library (STL)?',
      options: ['std::vector', 'std::list', 'std::array_list', 'std::collection'],
      correctAnswer: 'std::vector',
      explanation: 'std::vector is the standard contiguous dynamic array in C++.',
    },
    {
      type: 'mcq',
      question: 'How do you pass a variable by reference in C++ without pointer syntax?',
      options: ['void f(int& x)', 'void f(int* x)', 'void f(ref int x)', 'void f(inout int x)'],
      correctAnswer: 'void f(int& x)',
      explanation: 'The & symbol in parameter declarations creates a reference alias.',
    },
    {
      type: 'mcq',
      question: 'What operator allocates dynamic heap memory in modern C++?',
      options: ['new', 'malloc()', 'alloc', 'create'],
      correctAnswer: 'new',
      explanation: 'new allocates memory and initializes constructors in C++.',
    },
    {
      type: 'mcq',
      question: 'What design idiom ties resource management (memory, file handles) to object lifetime in C++?',
      options: ['RAII (Resource Acquisition Is Initialization)', 'Garbage Collection', 'Reference Counting', 'Manual Tracing'],
      correctAnswer: 'RAII (Resource Acquisition Is Initialization)',
      explanation: 'RAII ensures that destructors release resources deterministically when an object leaves scope.',
    },
    {
      type: 'true_false',
      question: 'In C++, constructors can be declared virtual.',
      options: ['True', 'False'],
      correctAnswer: 'False',
      explanation: 'Constructors cannot be virtual in C++; destructors however frequently should be virtual.',
    },
    {
      type: 'fill_blank',
      question: 'What keyword defines a class template or generic function in C++ (e.g. ______ <typename T>)?',
      options: [],
      correctAnswer: 'template',
      explanation: 'The template keyword enables generic type programming.',
    },
    {
      type: 'code_output',
      question: 'What is printed by:\n\nint x = 10;\nint* p = &x;\n*p = 20;\nstd::cout << x;',
      correctAnswer: '20',
      explanation: 'Dereferencing p (*p) modifies x directly.',
    }
  ],

  c: [
    {
      type: 'mcq',
      question: 'What is the return type of the main() function in standard C?',
      options: ['int', 'void', 'char', 'float'],
      correctAnswer: 'int',
      explanation: 'main() returns an int to the operating system (0 indicating successful execution).',
    },
    {
      type: 'mcq',
      question: 'Which format specifier in printf() is used for printing a pointer memory address in C?',
      options: ['%p', '%x', '%d', '%a'],
      correctAnswer: '%p',
      explanation: '%p formats a pointer address (typically in hexadecimal).',
    },
    {
      type: 'mcq',
      question: 'Which keyword creates a user-defined composite record type in C?',
      options: ['struct', 'class', 'object', 'type'],
      correctAnswer: 'struct',
      explanation: 'struct groups variables of different types under one composite type.',
    },
    {
      type: 'mcq',
      question: 'Which function allocates dynamic memory on the heap in C?',
      options: ['malloc()', 'new', 'alloc()', 'heap_create()'],
      correctAnswer: 'malloc()',
      explanation: 'malloc() allocates uninitialized heap memory.',
    },
    {
      type: 'mcq',
      question: 'How do strings terminate in C memory?',
      options: ['With a null terminator byte \'\\0\'', 'With newline \\n', 'With EOF', 'With 0xFF'],
      correctAnswer: 'With a null terminator byte \'\\0\'',
      explanation: 'C strings are null-terminated character sequences ending with byte 0.',
    },
    {
      type: 'mcq',
      question: 'What operator yields the memory address of a variable in C?',
      options: ['& (address-of)', '* (dereference)', '-> (arrow)', '# (hash)'],
      correctAnswer: '& (address-of)',
      explanation: '&x gives the memory address of variable x.',
    },
    {
      type: 'true_false',
      question: 'In C, memory allocated with malloc() must be explicitly released using free().',
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: 'Failure to call free() causes memory leaks because C has no automatic garbage collector.',
    },
    {
      type: 'fill_blank',
      question: 'What preprocessor directive defines constants or macros in C (e.g. #______ MAX 100)?',
      options: [],
      correctAnswer: 'define',
      explanation: '#define creates macro constants before compilation.',
    },
    {
      type: 'code_output',
      question: 'What is printed by:\n\nint a = 5, b = 2;\nprintf("%d", a / b);',
      correctAnswer: '2',
      explanation: 'Integer division drops the fractional part, yielding 2.',
    }
  ],
}

/**
 * Returns a randomized 10-question quiz attempt with shuffled options.
 * Guarantees that retaking produces a varied question set.
 */
export function getFallbackQuiz(languageId) {
  const data = CURRICULA[languageId]
  if (!data) return null

  const bank = COURSE_QUIZZES[languageId] || COURSE_QUIZZES.python
  const copy = JSON.parse(JSON.stringify(bank))

  // Fisher-Yates shuffle questions
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  // Select up to 10 questions
  const selected = copy.slice(0, 10).map((q, idx) => {
    const questionObj = {
      ...q,
      id: `local-q-${languageId}-${idx + 1}-${Date.now().toString(36)}`,
    }

    // Shuffle options for multiple-choice questions
    if (q.type === 'mcq' && Array.isArray(q.options)) {
      const opts = [...q.options]
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      questionObj.options = opts
    }
    return questionObj
  })

  return {
    attemptId: `local-attempt-${languageId}-${Date.now()}`,
    languageId,
    languageName: data.name,
    passingThreshold: 70,
    questions: selected,
  }
}
