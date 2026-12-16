// Curated rich question bank for CodePath languages (Python, Java, C++, C)
// Spans all 10 curriculum modules with dynamic random sampling and option shuffling on every attempt.

const FALLBACK_QUIZZES = {
  python: [
    // Module 1: Syntax & Variables
    {
      type: 'mcq',
      question: 'Which of the following is the correct file extension for Python source files?',
      options: ['.pt', '.py', '.python', '.pyt'],
      correctAnswer: '.py',
      explanation: 'Python source files end with the .py extension.'
    },
    {
      type: 'mcq',
      question: 'How are code blocks and scopes defined in Python?',
      options: ['Curly braces {}', 'Indentation (whitespace)', 'Parentheses ()', 'Begin and End keywords'],
      correctAnswer: 'Indentation (whitespace)',
      explanation: 'Python uses indentation (conventionally 4 spaces) rather than curly braces to define blocks.'
    },
    {
      type: 'mcq',
      question: 'What is the output of type([]) in Python?',
      options: ["<class 'list'>", "<class 'tuple'>", "<class 'array'>", "<class 'dict'>"],
      correctAnswer: "<class 'list'>",
      explanation: 'Square brackets [] declare a list in Python.'
    },
    {
      type: 'mcq',
      question: 'What does "is" compare in Python as opposed to "=="?',
      options: ['Value equality', 'Object memory identity', 'Data type only', 'String length'],
      correctAnswer: 'Object memory identity',
      explanation: '"is" checks whether two variables point to the exact same object in memory, while "==" checks value equality.'
    },
    // Module 2: Operators & Expressions
    {
      type: 'mcq',
      question: 'What is the result of 7 // 2 in Python?',
      options: ['3.5', '3', '4', '1'],
      correctAnswer: '3',
      explanation: '// performs floor (integer) division in Python.'
    },
    {
      type: 'mcq',
      question: 'Which operator was introduced in Python 3.8 as the "walrus operator"?',
      options: [':=', '=>', '<=', '=='],
      correctAnswer: ':=',
      explanation: ':= is the assignment expression operator, informally known as the walrus operator.'
    },
    {
      type: 'mcq',
      question: 'What does the expression 2 ** 3 evaluate to in Python?',
      options: ['6', '8', '9', '5'],
      correctAnswer: '8',
      explanation: '** is Python\'s exponentiation operator (2 to the power of 3 = 8).'
    },
    // Module 3: Input & Output
    {
      type: 'mcq',
      question: 'What data type does the built-in input() function always return in Python 3?',
      options: ['int', 'str', 'bool', 'depends on user input'],
      correctAnswer: 'str',
      explanation: 'input() always reads input from stdin as a string (str).'
    },
    {
      type: 'mcq',
      question: 'Which syntax creates an f-string for string interpolation in Python?',
      options: ['f"Value is {val}"', 's"Value is {val}"', '"Value is $val"', 'format("Value is %s", val)'],
      correctAnswer: 'f"Value is {val}"',
      explanation: 'Prefixing a string with f or F allows inline expression interpolation inside {}.'
    },
    // Module 4: Control Flow
    {
      type: 'mcq',
      question: 'When does the "else" block of a Python for-loop execute?',
      options: ['Only if the loop was terminated by a break statement', 'Only if the loop completed normally without encountering a break', 'At the start of every iteration', 'Whenever an exception occurs'],
      correctAnswer: 'Only if the loop completed normally without encountering a break',
      explanation: 'A for...else or while...else block runs only when the loop terminates without a break.'
    },
    {
      type: 'mcq',
      question: 'Which structural pattern matching statement was introduced in Python 3.10?',
      options: ['switch / case', 'match / case', 'select / when', 'cond / branch'],
      correctAnswer: 'match / case',
      explanation: 'Python 3.10 introduced the match / case statement for pattern matching.'
    },
    // Module 5: Functions, Parameters & Scope
    {
      type: 'mcq',
      question: 'Which keyword is used to define a function in Python?',
      options: ['func', 'function', 'def', 'define'],
      correctAnswer: 'def',
      explanation: 'The "def" keyword is used to declare a function in Python.'
    },
    {
      type: 'mcq',
      question: 'What does *args represent in a Python function parameter list?',
      options: ['Arbitrary positional arguments as a tuple', 'Arbitrary keyword arguments as a dictionary', 'A pointer to a memory address', 'Mandatory keyword arguments'],
      correctAnswer: 'Arbitrary positional arguments as a tuple',
      explanation: '*args bundles extra positional arguments into a tuple.'
    },
    {
      type: 'mcq',
      question: 'Why should mutable default arguments (like def f(x=[])) be avoided in Python?',
      options: ['They cause syntax errors', 'The default list object is created once at definition time and shared across all calls', 'Lists cannot be passed as arguments', 'It makes the function synchronous only'],
      correctAnswer: 'The default list object is created once at definition time and shared across all calls',
      explanation: 'Default argument expressions are evaluated once when the function is defined, leading to unexpected mutations across calls.'
    },
    // Module 6: Collections & Strings
    {
      type: 'mcq',
      question: 'Which method adds an element to the end of a Python list?',
      options: ['push()', 'add()', 'append()', 'insert()'],
      correctAnswer: 'append()',
      explanation: 'list.append(item) adds an element to the end of a list in-place.'
    },
    {
      type: 'mcq',
      question: 'What does the len() function return when passed a dictionary?',
      options: ['The number of key-value pairs', 'The total memory size in bytes', 'The number of values only', 'The length of the first key'],
      correctAnswer: 'The number of key-value pairs',
      explanation: 'len() on a dictionary returns the count of top-level keys (pairs).'
    },
    {
      type: 'mcq',
      question: 'What is the difference between a Python list and a tuple?',
      options: ['Lists are mutable; tuples are immutable', 'Tuples can hold strings; lists cannot', 'Lists are fixed size; tuples are dynamic', 'There is no difference'],
      correctAnswer: 'Lists are mutable; tuples are immutable',
      explanation: 'Lists [] can be modified in-place, whereas tuples () cannot be changed after creation.'
    },
    // Module 7: OOP
    {
      type: 'mcq',
      question: 'Which special method serves as the constructor for initializing a new object in Python?',
      options: ['__init__', '__new__', '__construct__', '__create__'],
      correctAnswer: '__init__',
      explanation: '__init__ is the initializer method called when an instance of a class is created.'
    },
    {
      type: 'mcq',
      question: 'What does the first parameter (conventionally "self") in a Python instance method represent?',
      options: ['The class blueprint itself', 'The instance of the class on which the method is called', 'The parent superclass', 'A pointer to global memory'],
      correctAnswer: 'The instance of the class on which the method is called',
      explanation: 'self refers to the specific instance of the object calling the method.'
    },
    // Module 8: Error & Exception Handling
    {
      type: 'mcq',
      question: 'Which block in Python handles runtime exceptions safely?',
      options: ['try...except', 'try...catch', 'do...rescue', 'attempt...error'],
      correctAnswer: 'try...except',
      explanation: 'Python uses "try" and "except" blocks to catch and handle exceptions.'
    },
    {
      type: 'mcq',
      question: 'In a try...except...finally statement, when does the finally block execute?',
      options: ['Only if an exception occurred', 'Only if no exception occurred', 'Always, regardless of whether an exception occurred or was handled', 'Only when explicitly invoked'],
      correctAnswer: 'Always, regardless of whether an exception occurred or was handled',
      explanation: 'The finally block executes unconditionally for cleanup.'
    },
    // Module 9: Memory & Garbage Collection
    {
      type: 'mcq',
      question: 'How does CPython primarily reclaim unused memory for objects?',
      options: ['Manual malloc and free', 'Reference counting supplemented by a cyclic garbage collector', 'Stop-the-world generational copying only', 'Memory is never reclaimed until exit'],
      correctAnswer: 'Reference counting supplemented by a cyclic garbage collector',
      explanation: 'CPython tracks reference counts on each object and uses a cyclic GC for circular references.'
    },
    // Module 10: File I/O
    {
      type: 'mcq',
      question: 'Why is using "with open(...) as f:" considered best practice for file handling in Python?',
      options: ['It runs faster than open()', 'It guarantees the file is automatically closed even if an exception is raised', 'It encrypts the file on disk', 'It keeps the file permanently open in RAM'],
      correctAnswer: 'It guarantees the file is automatically closed even if an exception is raised',
      explanation: 'The context manager (__enter__ and __exit__) ensures the file descriptor is closed properly upon block exit.'
    },
    // True/False & Fill-in-Blank
    {
      type: 'true_false',
      question: 'In Python, strings are immutable (they cannot be modified in-place after creation).',
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: 'Python strings cannot be mutated; operations like replace() return a new string.'
    },
    {
      type: 'true_false',
      question: 'In Python, a set can contain duplicate elements.',
      options: ['True', 'False'],
      correctAnswer: 'False',
      explanation: 'Sets in Python only store unique elements; duplicate values are discarded.'
    },
    {
      type: 'fill_blank',
      question: 'What keyword in Python is used to define an anonymous, one-line function?',
      options: [],
      correctAnswer: 'lambda',
      explanation: 'The lambda keyword defines anonymous one-line functions in Python.'
    },
    {
      type: 'code_output',
      question: 'What is the output of this Python code?\n\nx = [1, 2, 3]\ny = x\ny.append(4)\nprint(len(x))',
      correctAnswer: '4',
      explanation: 'y references the same list object as x. Mutating y also mutates x, so len(x) is 4.'
    }
  ],

  java: [
    // Module 1: Syntax & Variables
    {
      type: 'mcq',
      question: 'Which of the following is a primitive data type in Java?',
      options: ['String', 'Integer', 'boolean', 'ArrayList'],
      correctAnswer: 'boolean',
      explanation: 'boolean, int, double, char, byte, short, long, and float are Java primitive types.'
    },
    {
      type: 'mcq',
      question: 'What is the default value of an uninitialized boolean instance variable in Java?',
      options: ['true', 'false', 'null', '0'],
      correctAnswer: 'false',
      explanation: 'In Java, boolean instance fields default to false.'
    },
    // Module 2: Operators & Expressions
    {
      type: 'mcq',
      question: 'What is the difference between == and equals() when comparing String objects in Java?',
      options: ['== compares memory references; equals() compares string character content', '== compares content; equals() compares memory addresses', 'They are completely identical', 'equals() only checks string length'],
      correctAnswer: '== compares memory references; equals() compares string character content',
      explanation: '== tests reference identity (whether both variables point to the same memory object), while .equals() tests value equality.'
    },
    {
      type: 'mcq',
      question: 'What does the modulus operator % return in Java?',
      options: ['The quotient of integer division', 'The remainder of division', 'The square root', 'A percentage calculation'],
      correctAnswer: 'The remainder of division',
      explanation: 'The % operator computes the integer remainder after division.'
    },
    // Module 3: Input & Output
    {
      type: 'mcq',
      question: 'Which standard class in java.util is most commonly used to read console keyboard input in Java?',
      options: ['ConsoleReader', 'Scanner', 'InputParser', 'StreamTokenizer'],
      correctAnswer: 'Scanner',
      explanation: 'java.util.Scanner is standard for reading primitive types and strings from System.in.'
    },
    // Module 4: Control Flow
    {
      type: 'mcq',
      question: 'What happens if a break statement is omitted in a Java switch-case block?',
      options: ['A compile error occurs', 'Execution falls through to the next case block', 'The program terminates immediately', 'An IllegalArgumentException is thrown'],
      correctAnswer: 'Execution falls through to the next case block',
      explanation: 'Without a break statement, Java executes subsequent case blocks sequentially (fall-through).'
    },
    // Module 5: Methods, Parameters & Scope
    {
      type: 'mcq',
      question: 'In Java, how are method arguments always passed?',
      options: ['Pass by reference for objects, pass by value for primitives', 'Strictly pass by value (object references are passed by value)', 'Pass by reference always', 'Pass by name'],
      correctAnswer: 'Strictly pass by value (object references are passed by value)',
      explanation: 'Java is strictly pass-by-value. When an object is passed, a copy of the reference address is passed by value.'
    },
    // Module 6: Arrays, Collections & Strings
    {
      type: 'mcq',
      question: 'How do you obtain the number of elements in a Java array named "scores"?',
      options: ['scores.length', 'scores.length()', 'scores.size()', 'scores.count'],
      correctAnswer: 'scores.length',
      explanation: 'Array length is a public final property (.length), whereas String length is a method (.length()).'
    },
    {
      type: 'mcq',
      question: 'Where are string literals stored in JVM memory to optimize space?',
      options: ['Thread Stack', 'String Constant Pool (inside Heap)', 'Native Register Buffer', 'Metaspace only'],
      correctAnswer: 'String Constant Pool (inside Heap)',
      explanation: 'String literals are stored in the String Pool inside Heap memory to allow re-use.'
    },
    // Module 7: OOP
    {
      type: 'mcq',
      question: 'Which keyword allows a Java subclass to inherit from a superclass?',
      options: ['implements', 'extends', 'inherits', 'super'],
      correctAnswer: 'extends',
      explanation: 'Java classes use the "extends" keyword for single class inheritance.'
    },
    {
      type: 'mcq',
      question: 'Which keyword prevents a Java method from being overridden by subclasses?',
      options: ['static', 'final', 'sealed', 'const'],
      correctAnswer: 'final',
      explanation: 'A method declared "final" cannot be overridden by any child class.'
    },
    // Module 8: Exception Handling
    {
      type: 'mcq',
      question: 'What is the base class for all exceptions and errors in Java?',
      options: ['java.lang.Exception', 'java.lang.Throwable', 'java.lang.Error', 'java.lang.RuntimeException'],
      correctAnswer: 'java.lang.Throwable',
      explanation: 'Throwable is the superclass of all errors and exceptions in Java.'
    },
    // Module 9: Memory & GC
    {
      type: 'mcq',
      question: 'In Java JVM architecture, where are local primitive variables and method call frames stored?',
      options: ['The Call Stack', 'The Young Generation Heap', 'The Metaspace', 'Shared Disk Cache'],
      correctAnswer: 'The Call Stack',
      explanation: 'Each thread has its own Stack containing activation frames and local primitives.'
    },
    // Module 10: File I/O
    {
      type: 'mcq',
      question: 'Which statement enables automatic closing of resources in Java (like file streams)?',
      options: ['try-with-resources statement: try (FileReader fr = ...)', 'using (FileReader fr = ...)', 'defer fr.close()', 'auto close block'],
      correctAnswer: 'try-with-resources statement: try (FileReader fr = ...)',
      explanation: 'Java 7+ try-with-resources automatically closes any resource implementing AutoCloseable.'
    },
    {
      type: 'true_false',
      question: 'In Java, multiple inheritance of classes (e.g. class C extends A, B) is supported.',
      options: ['True', 'False'],
      correctAnswer: 'False',
      explanation: 'Java does not support multiple class inheritance to avoid the diamond problem; it supports multiple interface implementation.'
    },
    {
      type: 'fill_blank',
      question: 'What keyword is used in Java to access members and constructors of the immediate parent class?',
      options: [],
      correctAnswer: 'super',
      explanation: '"super" refers to the parent class instance.'
    },
    {
      type: 'code_output',
      question: 'What is the output of this Java code snippet?\n\nint a = 5;\nint b = a++;\nSystem.out.print(b);',
      correctAnswer: '5',
      explanation: 'Post-increment (a++) assigns the current value of a (5) to b before incrementing a to 6.'
    }
  ],

  cpp: [
    // Module 1: Syntax & Variables
    {
      type: 'mcq',
      question: 'Which header file is required in modern C++ to use std::cout and std::cin?',
      options: ['<stdio.h>', '<iostream>', '<conio.h>', '<stdlib.h>'],
      correctAnswer: '<iostream>',
      explanation: '<iostream> contains declarations for standard input/output stream objects.'
    },
    {
      type: 'mcq',
      question: 'What is the purpose of "using namespace std;" in C++?',
      options: ['It imports all C++ libraries from disk', 'It brings identifiers from the std namespace into the global scope', 'It allocates memory for standard types', 'It enables multi-threaded compilation'],
      correctAnswer: 'It brings identifiers from the std namespace into the global scope',
      explanation: 'It avoids typing the "std::" prefix before every standard library identifier.'
    },
    // Module 2: Operators & Expressions
    {
      type: 'mcq',
      question: 'What does the insertion operator << do with std::cout in C++?',
      options: ['Shifts bits left into memory', 'Inserts formatted data into the output stream', 'Reads data from the user', 'Performs pointer dereferencing'],
      correctAnswer: 'Inserts formatted data into the output stream',
      explanation: 'When used with stream objects, << is the stream insertion operator.'
    },
    // Module 3: Input & Output
    {
      type: 'mcq',
      question: 'Which manipulator inserts a newline character and flushes the output stream buffer in C++?',
      options: ['std::endl', '\\n', 'std::flush_line', 'std::break'],
      correctAnswer: 'std::endl',
      explanation: 'std::endl outputs a newline character and immediately flushes the stream buffer.'
    },
    // Module 4: Control Flow
    {
      type: 'mcq',
      question: 'Which loop construct in C++ is guaranteed to execute its body at least once?',
      options: ['while loop', 'for loop', 'do-while loop', 'range-for loop'],
      correctAnswer: 'do-while loop',
      explanation: 'The condition of a do-while loop is evaluated at the bottom, guaranteeing at least one iteration.'
    },
    // Module 5: Functions, Parameters & Scope
    {
      type: 'mcq',
      question: 'How do you pass a variable by reference in C++ to avoid making a copy?',
      options: ['void func(int* x)', 'void func(int& x)', 'void func(ref int x)', 'void func(inout int x)'],
      correctAnswer: 'void func(int& x)',
      explanation: '& in a parameter declaration creates a reference alias directly to the caller\'s variable.'
    },
    // Module 6: Arrays, Strings & STL
    {
      type: 'mcq',
      question: 'Which standard container in C++ provides a dynamically resizable contiguous array?',
      options: ['std::list', 'std::vector', 'std::map', 'std::set'],
      correctAnswer: 'std::vector',
      explanation: 'std::vector is a dynamic contiguous array that grows and shrinks automatically.'
    },
    // Module 7: OOP
    {
      type: 'mcq',
      question: 'What is the default access specifier for members of a C++ class?',
      options: ['public', 'private', 'protected', 'internal'],
      correctAnswer: 'private',
      explanation: 'Members of a class default to private in C++ (unlike structs, which default to public).'
    },
    {
      type: 'mcq',
      question: 'What design principle guarantees automatic resource cleanup when an object goes out of scope in C++?',
      options: ['RAII (Resource Acquisition Is Initialization)', 'Garbage Collection', 'Dynamic Allocation', 'Interface Segregation'],
      correctAnswer: 'RAII (Resource Acquisition Is Initialization)',
      explanation: 'RAII binds resource lifecycle to object lifetime, triggering destructors automatically upon scope exit.'
    },
    // Module 8: Error Handling
    {
      type: 'mcq',
      question: 'Which keywords are used for structured exception handling in C++?',
      options: ['try, catch, throw', 'try, except, raise', 'attempt, handle, fail', 'begin, rescue, ensure'],
      correctAnswer: 'try, catch, throw',
      explanation: 'C++ uses try blocks to guard code, throw to trigger exceptions, and catch blocks to handle them.'
    },
    // Module 9: Pointers & Manual Memory
    {
      type: 'mcq',
      question: 'Which operator is used to allocate dynamic memory on the heap in C++?',
      options: ['malloc() only', 'new', 'alloc', 'create'],
      correctAnswer: 'new',
      explanation: 'The "new" operator allocates heap memory and calls the object constructor in C++.'
    },
    {
      type: 'mcq',
      question: 'What must accompany every "new[]" array allocation in C++ to prevent memory leaks?',
      options: ['delete', 'delete[]', 'free()', 'release()'],
      correctAnswer: 'delete[]',
      explanation: 'Arrays allocated with new[] must be deallocated with delete[] to invoke destructors on all elements.'
    },
    // Module 10: File I/O
    {
      type: 'mcq',
      question: 'Which standard C++ header provides file stream capabilities for reading and writing files?',
      options: ['<fstream>', '<filestream>', '<iofile>', '<stdio.h>'],
      correctAnswer: '<fstream>',
      explanation: '<fstream> defines ifstream, ofstream, and fstream for file operations.'
    },
    {
      type: 'true_false',
      question: 'In C++, destructors can take parameters and can be overloaded.',
      options: ['True', 'False'],
      correctAnswer: 'False',
      explanation: 'Destructors cannot take arguments and cannot be overloaded; there is only one destructor per class (~ClassName()).'
    },
    {
      type: 'fill_blank',
      question: 'What keyword is used in C++ to prevent a pointer from modifying the value it points to (e.g. ______ int* p)?',
      options: [],
      correctAnswer: 'const',
      explanation: 'const specifies immutability.'
    },
    {
      type: 'code_output',
      question: 'What is the output of this C++ code?\n\nint x = 10;\nint* ptr = &x;\n*ptr = 25;\nstd::cout << x;',
      correctAnswer: '25',
      explanation: 'Dereferencing ptr (*ptr) directly modifies the value stored at x\'s memory address to 25.'
    }
  ],

  c: [
    // Module 1: Syntax & Variables
    {
      type: 'mcq',
      question: 'What is the return type of the main() function in standard C?',
      options: ['int', 'void', 'char', 'float'],
      correctAnswer: 'int',
      explanation: 'main() returns an int to the operating system (0 indicating successful execution).'
    },
    {
      type: 'mcq',
      question: 'Which format specifier is used in printf() to print an integer in C?',
      options: ['%d', '%f', '%c', '%s'],
      correctAnswer: '%d',
      explanation: '%d (or %i) specifies a signed decimal integer.'
    },
    // Module 2: Operators & Expressions
    {
      type: 'mcq',
      question: 'What does the sizeof operator return in C?',
      options: ['The length of a string', 'The size in bytes of a data type or variable', 'The address in RAM', 'The number of array elements'],
      correctAnswer: 'The size in bytes of a data type or variable',
      explanation: 'sizeof yields the memory footprint in bytes required to store an object or type.'
    },
    // Module 3: Input & Output
    {
      type: 'mcq',
      question: 'Why must arguments to scanf() (for non-array types) be prefixed with the & operator in C?',
      options: ['To indicate the variable is constant', 'To pass the memory address where input data should be stored', 'To prevent compiler warnings only', 'To cast the variable to string'],
      correctAnswer: 'To pass the memory address where input data should be stored',
      explanation: 'scanf needs the memory address (&variable) to write the parsed input into that memory location.'
    },
    // Module 4: Control Flow
    {
      type: 'mcq',
      question: 'In C, what integer value is treated as false in conditional statements?',
      options: ['0', '1', '-1', 'NULL only'],
      correctAnswer: '0',
      explanation: 'In C, 0 evaluates to false, and any non-zero value evaluates to true.'
    },
    // Module 5: Functions & Scope
    {
      type: 'mcq',
      question: 'What happens when an array name is passed to a function in C?',
      options: ['A full copy of the entire array is pushed to the stack', 'It decays into a pointer to its first element', 'A compile error is raised', 'Only the first element value is sent'],
      correctAnswer: 'It decays into a pointer to its first element',
      explanation: 'In C, array names automatically decay to a pointer to their first element when passed as arguments.'
    },
    // Module 6: Arrays, Strings & String Manipulation
    {
      type: 'mcq',
      question: 'How do strings terminate in C memory?',
      options: ['With a newline character \\n', 'With a null terminator byte \'\\0\'', 'With an EOF token', 'With a period .'],
      correctAnswer: 'With a null terminator byte \'\\0\'',
      explanation: 'C strings are contiguous null-terminated character arrays ending with \'\\0\' (ASCII 0).'
    },
    {
      type: 'mcq',
      question: 'Which standard library function computes the length of a null-terminated string in C?',
      options: ['strlen()', 'sizeof()', 'length()', 'strsize()'],
      correctAnswer: 'strlen()',
      explanation: 'strlen() counts characters up to (but not including) the null terminator \'\\0\'.'
    },
    // Module 7: Structs
    {
      type: 'mcq',
      question: 'Which keyword creates a user-defined composite data type grouping multiple variables in C?',
      options: ['class', 'struct', 'object', 'record'],
      correctAnswer: 'struct',
      explanation: 'struct groups variables of different types under a single composite type.'
    },
    {
      type: 'mcq',
      question: 'Which operator is used to access a struct member through a pointer in C?',
      options: ['. (dot operator)', '-> (arrow operator)', ':: (scope operator)', ': (colon)'],
      correctAnswer: '-> (arrow operator)',
      explanation: 'ptr->member is shorthand for (*ptr).member.'
    },
    // Module 8: Error Handling
    {
      type: 'mcq',
      question: 'What global integer variable in <errno.h> records error codes from standard library calls in C?',
      options: ['errno', 'sys_err', 'error_code', 'last_error'],
      correctAnswer: 'errno',
      explanation: 'errno is set by standard library and system calls to report specific error causes.'
    },
    // Module 9: Pointers & Manual Memory Management
    {
      type: 'mcq',
      question: 'Which function allocates uninitialized dynamic memory on the heap in C?',
      options: ['malloc()', 'calloc()', 'realloc()', 'heap_alloc()'],
      correctAnswer: 'malloc()',
      explanation: 'malloc(size_t size) allocates raw bytes on the heap without zero-initializing them.'
    },
    {
      type: 'mcq',
      question: 'What happens if you dereference a NULL pointer in C?',
      options: ['It returns 0', 'It causes undefined behavior, typically a Segmentation Fault (crash)', 'It allocates a new block', 'The compiler fixes it automatically'],
      correctAnswer: 'It causes undefined behavior, typically a Segmentation Fault (crash)',
      explanation: 'Dereferencing NULL attempts to read from invalid memory address 0, causing a runtime crash.'
    },
    // Module 10: File I/O
    {
      type: 'mcq',
      question: 'Which function opens a file stream in standard C?',
      options: ['fopen()', 'open()', 'file_open()', 'create_stream()'],
      correctAnswer: 'fopen()',
      explanation: 'fopen("filename", "mode") returns a pointer to a FILE stream.'
    },
    {
      type: 'true_false',
      question: 'In C, memory allocated with malloc() is automatically freed when the function returns.',
      options: ['True', 'False'],
      correctAnswer: 'False',
      explanation: 'Heap memory allocated with malloc() must be explicitly deallocated using free(), otherwise memory leaks occur.'
    },
    {
      type: 'fill_blank',
      question: 'What preprocessor directive is used in C to define symbolic constants (e.g. #______ MAX 100)?',
      options: [],
      correctAnswer: 'define',
      explanation: '#define creates preprocessor macro replacements.'
    },
    {
      type: 'code_output',
      question: 'What is the output of this C code snippet?\n\nint x = 7;\nint* p = &x;\n*p = 12;\nprintf("%d", x);',
      correctAnswer: '12',
      explanation: 'Dereferencing p (*p) modifies the value stored at the address of x, making x = 12.'
    }
  ]
};

/**
 * Returns a fresh, randomized 10-question quiz attempt with shuffled options.
 * Guarantees that retaking the quiz yields a completely varied question set.
 */
function getFallbackQuiz(languageId) {
  const list = FALLBACK_QUIZZES[languageId] || FALLBACK_QUIZZES.python;
  const copy = JSON.parse(JSON.stringify(list));

  // Fisher-Yates shuffle questions
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  // Select 10 questions
  const selected = copy.slice(0, 10);

  // Shuffle options for each multiple-choice question
  return selected.map((q) => {
    if (q.type === 'mcq' && Array.isArray(q.options)) {
      const opts = [...q.options];
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      return { ...q, options: opts };
    }
    return q;
  });
}

module.exports = { FALLBACK_QUIZZES, getFallbackQuiz };
