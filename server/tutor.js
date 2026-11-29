import { GoogleGenAI } from "@google/genai";

const lessons = [
  {
    subject: "Biology",
    title: "Photosynthesis",
    keywords: ["photosynthesis", "photo synthesis", "प्रकाश संश्लेषण", "కిరణజన్య సంయోగక్రియ"],
    explanation: "Photosynthesis is how green plants make their own food. Leaves take in carbon dioxide from the air and water from the soil. Using energy from sunlight, the plant changes these into sugar (glucose) and releases oxygen.",
    example: "Think of a leaf as a tiny solar-powered kitchen: sunlight is the energy, water and carbon dioxide are ingredients, and glucose is the food it makes.",
    keyPoints: ["Chlorophyll, the green pigment in leaves, captures light energy.", "The plant stores some of the glucose for growth and releases oxygen into the air.", "In words: carbon dioxide + water + light energy → glucose + oxygen."],
    practice: "What are the two raw materials a plant takes in for photosynthesis?",
    check: "Carbon dioxide and water.",
    translations: {
      "te-IN": {
        explanation: "కిరణజన్య సంయోగక్రియ అంటే పచ్చని మొక్కలు తమ ఆహారాన్ని తామే తయారు చేసుకునే ప్రక్రియ. ఆకులు గాలి నుంచి కార్బన్ డయాక్సైడ్‌ను, నేల నుంచి నీటిని తీసుకుంటాయి. సూర్యకాంతి శక్తిని ఉపయోగించి వీటిని గ్లూకోజ్‌గా మారుస్తాయి; ఆక్సిజన్‌ను విడుదల చేస్తాయి.",
        example: "ఆకును సూర్యశక్తితో పనిచేసే చిన్న వంటగదిగా ఊహించండి: సూర్యకాంతి శక్తి, నీరు మరియు కార్బన్ డయాక్సైడ్ పదార్థాలు, గ్లూకోజ్ తయారైన ఆహారం.",
        keyPoints: ["ఆకుల్లోని క్లోరోఫిల్ సూర్యకాంతి శక్తిని గ్రహిస్తుంది.", "మొక్క గ్లూకోజ్‌లో కొంత భాగాన్ని పెరుగుదలకు నిల్వ చేసుకుంటుంది; ఆక్సిజన్‌ను గాలిలోకి విడుదల చేస్తుంది.", "సూత్రం: కార్బన్ డయాక్సైడ్ + నీరు + కాంతి శక్తి → గ్లూకోజ్ + ఆక్సిజన్."],
        practice: "కిరణజన్య సంయోగక్రియకు మొక్క తీసుకునే రెండు ముడి పదార్థాలు ఏమిటి?",
        check: "కార్బన్ డయాక్సైడ్ మరియు నీరు."
      },
      "hi-IN": {
        explanation: "प्रकाश संश्लेषण वह प्रक्रिया है जिसमें हरे पौधे अपना भोजन स्वयं बनाते हैं। पत्तियाँ हवा से कार्बन डाइऑक्साइड और मिट्टी से पानी लेती हैं। सूर्य के प्रकाश की ऊर्जा से पौधा इन्हें ग्लूकोज़ में बदलता है और ऑक्सीजन छोड़ता है।",
        example: "पत्ती को सूर्य की ऊर्जा से चलने वाली छोटी रसोई समझें: प्रकाश ऊर्जा है, पानी और कार्बन डाइऑक्साइड सामग्री हैं, और ग्लूकोज़ बना हुआ भोजन है।",
        keyPoints: ["पत्तियों का हरा वर्णक क्लोरोफिल प्रकाश ऊर्जा को पकड़ता है।", "पौधा ग्लूकोज़ का कुछ भाग विकास के लिए जमा करता है और ऑक्सीजन हवा में छोड़ता है।", "शब्दों में: कार्बन डाइऑक्साइड + पानी + प्रकाश ऊर्जा → ग्लूकोज़ + ऑक्सीजन।"],
        practice: "प्रकाश संश्लेषण के लिए पौधा कौन-से दो कच्चे पदार्थ लेता है?",
        check: "कार्बन डाइऑक्साइड और पानी।"
      }
    }
  },
  {
    subject: "Biology",
    title: "Cells: the basic unit of life",
    keywords: ["cell", "cells", "cell membrane", "nucleus", "కణం", "कोशिका"],
    explanation: "A cell is the smallest unit that can carry out the basic activities of life. Many tiny chemical reactions happen inside it. The cell membrane controls what enters and leaves; in many cells, the nucleus stores DNA and helps direct the cell's work.",
    example: "A human cheek cell has a membrane, cytoplasm, and a nucleus. A plant cell also has a stiff cell wall and chloroplasts that help it photosynthesize.",
    keyPoints: ["All living things are made of one or more cells.", "Different cell parts have different jobs, like rooms in a workshop.", "Plant and animal cells share many parts, but are not identical."],
    practice: "Which cell part controls what enters and leaves the cell?",
    check: "The cell membrane."
  },
  {
    subject: "Physics",
    title: "Speed, velocity, and acceleration",
    keywords: ["speed", "velocity", "acceleration", "motion", "వేగం", "गति"],
    explanation: "Speed tells how much distance is covered per unit of time. Velocity is speed in a particular direction. Acceleration describes how quickly velocity changes; speeding up, slowing down, or turning can all be acceleration.",
    example: "If a cyclist travels 100 metres in 20 seconds, average speed = distance ÷ time = 100 ÷ 20 = 5 m/s. If they travel east, the velocity is 5 m/s east.",
    keyPoints: ["Speed = distance ÷ time.", "Velocity includes direction; speed does not.", "Acceleration = change in velocity ÷ time."],
    practice: "A runner covers 60 m in 12 s. What is the runner's average speed?",
    check: "60 ÷ 12 = 5 m/s."
  },
  {
    subject: "Physics",
    title: "Newton's laws of motion",
    keywords: ["newton", "newton's laws", "laws of motion", "force", "inertia"],
    explanation: "Newton's first law says an object keeps resting or moving at constant velocity unless a net force acts on it. The second law relates net force, mass, and acceleration: F = ma. The third law says forces come in equal and opposite pairs acting on different objects.",
    example: "An empty shopping cart accelerates more than a full cart when you push both with the same force because the empty cart has less mass.",
    keyPoints: ["A net force changes motion; balanced forces do not change velocity.", "For constant mass, greater force means greater acceleration.", "Action–reaction forces act on two different objects, so they do not cancel each other on one object."],
    practice: "What net force accelerates a 2 kg object at 3 m/s²?",
    check: "F = ma = 2 × 3 = 6 N."
  },
  {
    subject: "Physics",
    title: "Electric current and Ohm's law",
    keywords: ["electricity", "electric current", "ohm", "ohm's law", "voltage", "resistance"],
    explanation: "Electric current is the flow of electric charge. Voltage is the energy difference that pushes charge around a circuit, while resistance makes that flow harder. For many simple components, Ohm's law connects them: V = IR.",
    example: "A 6 V battery across a 3 Ω resistor produces a current I = V ÷ R = 6 ÷ 3 = 2 A.",
    keyPoints: ["Current is measured in amperes (A), voltage in volts (V), and resistance in ohms (Ω).", "Rearrange V = IR to find the quantity you need.", "Ohm's law applies to ohmic components when their physical conditions stay constant."],
    practice: "A 12 V supply is connected to a 4 Ω resistor. What current flows?",
    check: "I = V ÷ R = 12 ÷ 4 = 3 A."
  },
  {
    subject: "Chemistry",
    title: "Atoms, elements, and compounds",
    keywords: ["atom", "atoms", "element", "elements", "compound", "molecule", "పరమాణువు", "परमाणु"],
    explanation: "An atom is a tiny unit of matter. It has a nucleus containing protons and neutrons, with electrons around it. An element contains one kind of atom; a compound contains atoms of different elements chemically joined in a fixed ratio.",
    example: "Water (H₂O) is a compound: each molecule has two hydrogen atoms joined to one oxygen atom. Oxygen gas (O₂) is an element because it contains only oxygen atoms.",
    keyPoints: ["The number of protons identifies an element.", "A chemical formula shows which atoms and how many are present.", "A compound's properties can differ from the properties of its elements."],
    practice: "Is carbon dioxide (CO₂) an element or a compound, and why?",
    check: "A compound, because it contains carbon and oxygen atoms chemically joined."
  },
  {
    subject: "Chemistry",
    title: "Balancing chemical equations",
    keywords: ["chemical reaction", "chemical equation", "balance", "balance equation", "balancing equations", "reactants", "products", "సమీకరణం", "रासायनिक समीकरण"],
    explanation: "A chemical equation represents reactants changing into products. It must be balanced because atoms are rearranged, not created or destroyed. Change coefficients in front of formulas; never change the small subscripts inside a formula.",
    example: "For hydrogen reacting with oxygen, start with H₂ + O₂ → H₂O. Put 2 before H₂O to balance oxygen, then 2 before H₂: 2H₂ + O₂ → 2H₂O.",
    keyPoints: ["Count each kind of atom on both sides.", "Use the smallest whole-number coefficients when possible.", "Changing a subscript would describe a different substance."],
    practice: "Balance: N₂ + H₂ → NH₃.",
    check: "N₂ + 3H₂ → 2NH₃."
  },
  {
    subject: "Mathematics",
    title: "Solving a linear equation",
    keywords: ["linear equation", "solve", "solve equation", "solving equations", "equation", "algebra", "రేఖీయ సమీకరణం", "रैखिक समीकरण"],
    explanation: "An equation says two expressions have the same value. To find the unknown, do the same operation to both sides until the variable is alone. Undo addition or subtraction first, then undo multiplication or division.",
    example: "Solve 2x + 3 = 11. Subtract 3 from both sides: 2x = 8. Divide both sides by 2: x = 4. Check: 2(4) + 3 = 11.",
    keyPoints: ["Keep both sides balanced by doing the same operation to each.", "Use inverse operations to isolate the variable.", "Substitute your result back into the original equation to check it."],
    practice: "Solve 3x − 5 = 10.",
    check: "Add 5 to get 3x = 15, then divide by 3: x = 5."
  },
  {
    subject: "Mathematics",
    title: "Fractions and equivalent fractions",
    keywords: ["fraction", "fractions", "numerator", "denominator", "add fractions"],
    explanation: "A fraction represents part of a whole. The numerator is the number of parts you have; the denominator tells how many equal parts make the whole. To add fractions, first express them with a common denominator.",
    example: "1/2 + 1/4 = 2/4 + 1/4 = 3/4. The value of one-half did not change when both its numerator and denominator were multiplied by 2.",
    keyPoints: ["Multiply or divide the numerator and denominator by the same non-zero number to make an equivalent fraction.", "For addition and subtraction, use a common denominator.", "Simplify the final fraction when possible."],
    practice: "Add 1/3 + 1/6.",
    check: "1/3 = 2/6, so 2/6 + 1/6 = 3/6 = 1/2."
  },
  {
    subject: "Mathematics",
    title: "The Pythagorean theorem",
    keywords: ["pythagorean", "pythagoras", "right triangle", "hypotenuse"],
    explanation: "For a right-angled triangle, the square of the longest side (the hypotenuse) equals the sum of the squares of the other two sides: a² + b² = c².",
    example: "If the shorter sides are 3 cm and 4 cm, then c² = 3² + 4² = 9 + 16 = 25, so the hypotenuse is 5 cm.",
    keyPoints: ["Use this theorem only for right-angled triangles.", "The hypotenuse is opposite the right angle and is the longest side.", "Take the positive square root for a side length."],
    practice: "A right triangle has shorter sides 5 cm and 12 cm. Find its hypotenuse.",
    check: "c = √(5² + 12²) = √169 = 13 cm."
  },
  {
    subject: "Java",
    title: "Java classes and objects",
    keywords: ["java", "java class", "java object", "object oriented java"],
    explanation: "Java is a strongly typed, object-oriented programming language. A class describes a kind of object: it defines data (fields) and actions (methods). An object is one instance created from that class.",
    example: "A `Student` class could have a `name` field and a `study()` method. `new Student()` creates one Student object; different objects can store different names.",
    keyPoints: ["Declare a variable with a type, such as `int score = 90;`.", "A constructor initializes a new object.", "The `main` method is a common starting point for a Java application."],
    practice: "In a `Car` class, name one possible field and one possible method.",
    check: "For example, `color` could be a field and `drive()` could be a method."
  },
  {
    subject: "JavaScript",
    title: "JavaScript variables and functions",
    keywords: ["javascript", "js", "javascript variable", "javascript function", "జావాస్క్రిప్ట్"],
    explanation: "JavaScript is used in browsers and servers to build interactive applications. Variables hold values: use `const` when you will not reassign the variable and `let` when you will. A function packages reusable steps and can accept inputs.",
    example: "`const double = (number) => number * 2;` defines a function. Calling `double(4)` returns `8`.",
    keyPoints: ["JavaScript is case-sensitive: `score` and `Score` are different names.", "`const` prevents reassignment of the variable; it does not deeply freeze an object.", "A function can return a result for the caller to use."],
    practice: "What does `const square = n => n * n; square(5)` return?",
    check: "It returns 25."
  },
  {
    subject: "Python",
    title: "Python variables, types, and functions",
    keywords: ["python", "python variable", "python function", "python basics", "పైథాన్", "पाइथन"],
    explanation: "Python is a readable, general-purpose programming language. A variable name refers to a value, and Python determines the value's type at runtime. A function, defined with `def`, gives a reusable name to a set of instructions.",
    example: "`def double(number): return number * 2` defines a function. `double(4)` evaluates to `8`.",
    keyPoints: ["Indentation marks code blocks in Python.", "`=` assigns a value; `==` compares two values.", "Use clear names and small functions to make code easier to understand."],
    practice: "What does `def add_one(n): return n + 1` give when called as `add_one(6)`?",
    check: "It returns 7.",
    translations: {
      "te-IN": {
        explanation: "పైథాన్ సులభంగా చదవగలిగే సాధారణ ప్రయోజన ప్రోగ్రామింగ్ భాష. వేరియబుల్ ఒక విలువను సూచిస్తుంది. `def` ఉపయోగించి నిర్వచించే ఫంక్షన్, సూచనలకు తిరిగి ఉపయోగించగల పేరు ఇస్తుంది.",
        example: "`def double(number): return number * 2` ఒక ఫంక్షన్‌ను నిర్వచిస్తుంది. `double(4)` ఫలితం `8`.",
        keyPoints: ["పైథాన్‌లో కోడ్ బ్లాక్‌లను ఇండెంటేషన్ సూచిస్తుంది.", "`=` విలువను కేటాయిస్తుంది; `==` రెండు విలువలను పోలుస్తుంది.", "స్పష్టమైన పేర్లు, చిన్న ఫంక్షన్లు కోడ్‌ను సులభంగా అర్థం చేసుకునేలా చేస్తాయి."],
        practice: "`def add_one(n): return n + 1` ను `add_one(6)` గా పిలిస్తే ఫలితం ఏమిటి?",
        check: "ఫలితం 7."
      },
      "hi-IN": {
        explanation: "पाइथन पढ़ने में आसान, सामान्य उपयोग की प्रोग्रामिंग भाषा है। एक वेरिएबल किसी मान को दर्शाता है। `def` से बनाया गया फ़ंक्शन निर्देशों को दोबारा उपयोग करने योग्य नाम देता है।",
        example: "`def double(number): return number * 2` एक फ़ंक्शन बनाता है। `double(4)` का परिणाम `8` है।",
        keyPoints: ["पाइथन में इंडेंटेशन कोड के ब्लॉक दिखाता है।", "`=` मान देता है; `==` दो मानों की तुलना करता है।", "स्पष्ट नाम और छोटे फ़ंक्शन कोड समझना आसान बनाते हैं।"],
        practice: "`def add_one(n): return n + 1` को `add_one(6)` कहने पर क्या परिणाम मिलेगा?",
        check: "परिणाम 7 है।"
      }
    }
  },
  {
    subject: "C programming",
    title: "C variables, arrays, and loops",
    keywords: ["c programming", "programming in c", "c language", "c array", "c loop"],
    explanation: "C is a compiled programming language that gives the programmer direct control over how data is represented. Variables have declared types, such as `int` for whole numbers. An array stores a fixed number of same-type elements next to one another in memory.",
    example: "`int marks[3] = {80, 75, 90};` creates three integers. `marks[0]` is 80 because C array indexes start at 0. A `for` loop can visit each index.",
    keyPoints: ["Declare a variable before using it, for example `int count = 0;`.", "C arrays use zero-based indexes and do not check bounds automatically.", "Use `printf` from `<stdio.h>` to print and `scanf` carefully to read input."],
    practice: "What value is stored at `values[1]` in `int values[3] = {4, 7, 9};`?",
    check: "7, the second value (index 1)."
  },
  {
    subject: "Data Structures and Algorithms",
    title: "Binary search and time complexity",
    keywords: ["data structures", "algorithm", "algorithms", "dsa", "binary search", "time complexity", "big o"],
    explanation: "A data structure organizes data; an algorithm is a set of steps for working with it. Binary search finds a target in a sorted list by repeatedly checking the middle and discarding the half that cannot contain the target. Its time grows logarithmically, written O(log n).",
    example: "In sorted [2, 4, 7, 9, 12], search for 9. Check 7 (the middle), keep the right half [9, 12], then check 9. A linear scan might check every item; binary search needs the list sorted first.",
    keyPoints: ["Binary search requires sorted data.", "Each comparison halves the remaining search range.", "Big O describes how resource use grows with input size, not exact seconds."],
    practice: "Can binary search be safely used on an unsorted list without first changing it?",
    check: "No. The sorted order is what lets it discard half the search range."
  },
  {
    subject: "Database Management Systems",
    title: "Tables, keys, and SQL",
    keywords: ["dbms", "database management system", "database", "sql", "primary key", "foreign key"],
    explanation: "A database management system (DBMS) stores and manages data. In a relational database, a table has rows (records) and columns (attributes). A primary key uniquely identifies a row; a foreign key links a row to a related table.",
    example: "A `Students` table might have `student_id` as its primary key. An `Enrollments` table can store `student_id` as a foreign key. `SELECT name FROM Students;` reads the names.",
    keyPoints: ["A primary key must uniquely identify each record.", "A foreign key helps maintain relationships between tables.", "SQL commands include `SELECT` to read, `INSERT` to add, `UPDATE` to change, and `DELETE` to remove rows."],
    practice: "Why should `student_id` be a primary key rather than a student's name?",
    check: "Names may repeat or change; a primary key should identify each row uniquely and consistently."
  },
  {
    subject: "Computer Organization",
    title: "How the CPU executes instructions",
    keywords: ["computer organization", "computer architecture", "cpu", "processor", "instruction cycle", "fetch decode execute"],
    explanation: "The CPU runs program instructions using a repeated fetch–decode–execute cycle. It fetches an instruction from memory, decodes what it means, and executes the operation. Registers hold small pieces of data the CPU needs quickly.",
    example: "For an instruction that adds two values, the CPU fetches the instruction, identifies it as an addition, reads the values, adds them in the arithmetic logic unit, and stores the result.",
    keyPoints: ["The control unit coordinates instruction steps.", "The arithmetic logic unit (ALU) performs arithmetic and logical operations.", "Registers are small and fast; main memory holds more data but is slower."],
    practice: "What are the three stages in the basic instruction cycle?",
    check: "Fetch, decode, and execute."
  },
  {
    subject: "Operating Systems",
    title: "Processes and threads",
    keywords: ["operating system", "operating systems", "os", "process", "processes", "thread", "threads"],
    explanation: "An operating system manages hardware and provides services to programs. A process is a running program with its own address space and resources. A thread is a path of execution inside a process; threads in one process share its memory.",
    example: "A web browser may use separate processes for isolation and several threads within a process to handle work concurrently. Sharing memory can be efficient, but threads need coordination when accessing shared data.",
    keyPoints: ["The OS schedules processes and threads to use the CPU.", "Processes are more isolated from one another than threads in the same process.", "Concurrent code must handle shared data carefully to avoid race conditions."],
    practice: "What resource do threads in the same process commonly share?",
    check: "They share the process's address space (memory)."
  }
];

const headings = {
  "en-IN": { explanation: "Simple explanation", example: "Example", keyPoints: "Key points", practice: "Try it", check: "Check your thinking" },
  "te-IN": { explanation: "సులభమైన వివరణ", example: "ఉదాహరణ", keyPoints: "ముఖ్యాంశాలు", practice: "మీరు ప్రయత్నించండి", check: "సమాధానం" },
  "hi-IN": { explanation: "सरल व्याख्या", example: "उदाहरण", keyPoints: "मुख्य बातें", practice: "अब आप कोशिश करें", check: "उत्तर" },
  "ta-IN": { explanation: "எளிய விளக்கம்", example: "எடுத்துக்காட்டு", keyPoints: "முக்கிய குறிப்புகள்", practice: "நீங்கள் முயற்சி செய்யுங்கள்", check: "விடை" }
};

const localizedNotices = {
  "en-IN": "This topic's detailed lesson is currently available in English.",
  "te-IN": "ఈ అంశానికి సంబంధించిన పూర్తి పాఠం ప్రస్తుతం ఆంగ్లంలో உள்ளது.",
  "hi-IN": "इस विषय का पूरा पाठ अभी अंग्रेज़ी में उपलब्ध है।",
  "ta-IN": "இந்தத் தலைப்பின் முழுப் பாடம் தற்போது ஆங்கிலத்தில் உள்ளது."
};

const supportedSubjects = [...new Set(lessons.map((lesson) => lesson.subject))];

function normalize(value) {
  return value.toLocaleLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

function findLesson(question) {
  const query = ` ${normalize(question)} `;
  const ranked = lessons.map((lesson) => {
    const matches = lesson.keywords
      .map(normalize)
      .filter((keyword) => query.includes(` ${keyword} `));
    const score = matches.reduce((total, keyword) => total + keyword.split(" ").length * 3 + Math.min(keyword.length, 20) / 20, 0);
    return { lesson, score };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score);
  return ranked[0]?.lesson;
}

function formatLesson(lesson, language) {
  const translation = lesson.translations?.[language];
  const content = translation || lesson;
  const labels = headings[language] || headings["en-IN"];
  const lines = [
    `${labels.explanation}\n${content.explanation}`,
    `${labels.example}\n${content.example}`,
    `${labels.keyPoints}\n${content.keyPoints.map((point) => `• ${point}`).join("\n")}`,
    `${labels.practice}\n${content.practice}`,
    `${labels.check}\n${content.check}`
  ];
  if (!translation && language !== "en-IN") lines.unshift(localizedNotices[language] || localizedNotices["en-IN"]);
  return lines.join("\n\n");
}

export function answerOfflineQuestion(question, language = "en-IN") {
  const lesson = findLesson(question);
  if (!lesson) {
    const labels = headings[language] || headings["en-IN"];
    const notice = language === "te-IN"
      ? "ఈ అంశం ఇంకా ఆఫ్‌లైన్ పాఠ్యాలయంలో లేదు. సాధారణ సమాధానం ఊహించి చెప్పను."
      : language === "hi-IN"
        ? "यह विषय अभी ऑफ़लाइन पाठ-संग्रह में नहीं है। मैं अनुमान लगाकर सामान्य उत्तर नहीं दूँगा।"
        : "That topic is not in the offline lesson library yet. I won't guess with a generic answer.";
    return {
      title: language === "te-IN" ? "ఈ అంశం ఇంకా అందుబాటులో లేదు" : language === "hi-IN" ? "यह विषय अभी उपलब्ध नहीं है" : "That topic isn't in my offline library yet",
      answer: `${notice}\n\n${labels.keyPoints}: ${supportedSubjects.join(", ")}.\n\nTry asking about a specific concept from one of these subjects.`,
      tip: "Offline knowledge base · no AI-generated answer was used.",
      mode: "offline-kb"
    };
  }
  return {
    title: `${lesson.subject}: ${lesson.title}`,
    answer: formatLesson(lesson, language),
    tip: "Offline knowledge base · structured lesson with an example and practice question.",
    mode: "offline-kb"
  };
}

const defaultGeminiModel = "gemini-3.5-flash-lite";
const languageNames = {
  "en-IN": "English",
  "te-IN": "Telugu",
  "hi-IN": "Hindi",
  "ta-IN": "Tamil"
};

function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured.");
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 25000,
      retryOptions: { attempts: 1 }
    }
  });
}

function getGeminiModel() {
  return process.env.GEMINI_MODEL?.trim() || defaultGeminiModel;
}

export async function answerWithGemini(question, language, client = createGeminiClient()) {
  const model = getGeminiModel();
  const languageName = languageNames[language] || languageNames["en-IN"];
  const request = {
    model,
    contents: question,
    config: {
      systemInstruction: [
        "You are a patient educational tutor. Answer the student's actual question accurately, clearly, and at a beginner-friendly level.",
        `Use ${languageName} for the answer unless the student clearly wrote the question in Telugu or Hindi, in which case answer in that language.`,
        "Use concise headings for Simple explanation, Step-by-step, Example, Key points, and Follow-up question.",
        "Show the working for calculations and a small relevant example for concepts or code. Preserve code identifiers and syntax.",
        "Do not invent facts. If uncertain, say what is uncertain and ask one helpful follow-up question when needed."
      ].join(" "),
      temperature: 0.35,
      maxOutputTokens: 900
    }
  };
  let response;
  for (let attempt = 0; ; attempt++) {
    try {
      response = await client.models.generateContent(request);
      break;
    } catch (error) {
      if (attempt > 0 || ![503, 504].includes(getGeminiHttpStatus(error))) throw error;
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  const text = response.text?.trim();
  if (!text) throw new Error("Gemini returned an empty response.");
  return {
    title: "Gemini tutor answer",
    answer: text,
    tip: `Answered with Gemini (${model}).`,
    mode: "gemini"
  };
}

export function describeGeminiError(error) {
  const status = getGeminiHttpStatus(error);
  const message = getSafeGeminiErrorMessage(error);
  const details = `${message} ${error?.code || ""} ${error?.error?.status || ""}`;
  if (status === 429 || /RESOURCE_EXHAUSTED|quota|rate.?limit/i.test(message)) {
    return "Gemini's rate limit or free quota was reached.";
  }
  if (status === 401 || /API_KEY_INVALID|invalid API key|API key is invalid/i.test(details)) {
    return "Gemini rejected the API key. Check GEMINI_API_KEY.";
  }
  if (status === 403) {
    return "Gemini denied access for this API key. Check its API permissions.";
  }
  if (status === 404 || /MODEL_NOT_FOUND|model.{0,80}(not found|unsupported|not available)|not supported for generateContent/i.test(details)) {
    return "The configured Gemini model was not found. Check GEMINI_MODEL.";
  }
  if (/timeout|timed out|abort/i.test(message)) {
    return "Gemini did not respond before the request timed out.";
  }
  if (/ENOTFOUND|EAI_AGAIN|ECONNRESET|ECONNREFUSED|ETIMEDOUT|network error|fetch failed|socket hang up/i.test(details)) {
    return "A network error prevented the Gemini request from completing.";
  }
  if (/GEMINI_API_KEY is not configured/i.test(message)) {
    return "Gemini is not configured.";
  }
  if (status === 503) {
    return "Gemini is temporarily overloaded. Please try again later.";
  }
  return "Gemini is temporarily unavailable.";
}

function getSafeGeminiErrorMessage(error) {
  let message = typeof error?.message === "string" ? error.message : "Unknown Gemini error";
  try {
    const parsed = JSON.parse(message);
    if (typeof parsed?.error?.message === "string") message = parsed.error.message;
  } catch {
    // SDK network errors are plain messages rather than JSON response bodies.
  }
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (apiKey) message = message.split(apiKey).join("[REDACTED]");
  return message
    .replace(/([?&]key=)[^&\s"'`]+/gi, "$1[REDACTED]")
    .slice(0, 400);
}

function getGeminiHttpStatus(error) {
  const candidates = [error?.status, error?.statusCode, error?.response?.status];
  for (const candidate of candidates) {
    const status = Number(candidate);
    if (Number.isInteger(status) && status >= 100 && status <= 599) return status;
  }
  try {
    const parsed = JSON.parse(error?.message);
    const status = Number(parsed?.error?.code);
    if (Number.isInteger(status) && status >= 100 && status <= 599) return status;
  } catch {
    return null;
  }
  return null;
}

export async function answerStudentQuestion(question, language, geminiAnswerer = answerWithGemini) {
  if (!process.env.GEMINI_API_KEY?.trim()) return answerOfflineQuestion(question, language);
  try {
    return await geminiAnswerer(question, language);
  } catch (error) {
    const notice = describeGeminiError(error);
    const status = getGeminiHttpStatus(error);
    const statusLabel = status === null ? "HTTP status unavailable" : `HTTP ${status}`;
    console.warn(
      `Gemini request using model=${getGeminiModel()} failed (${statusLabel}); using offline tutor:`,
      getSafeGeminiErrorMessage(error)
    );
    const offlineAnswer = answerOfflineQuestion(question, language);
    return {
      ...offlineAnswer,
      tip: `${notice} Showing the offline tutor response. ${offlineAnswer.tip}`,
      mode: "offline-fallback"
    };
  }
}
